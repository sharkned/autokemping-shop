package ru.autokemping.shop.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import ru.autokemping.shop.config.AppProperties;
import ru.autokemping.shop.domain.*;
import ru.autokemping.shop.exception.BusinessException;
import ru.autokemping.shop.exception.NotFoundException;
import ru.autokemping.shop.repository.CustomerOrderRepository;
import ru.autokemping.shop.repository.ProductRepository;
import ru.autokemping.shop.service.delivery.DeliveryProvider;
import ru.autokemping.shop.service.delivery.DeliveryQuote;
import ru.autokemping.shop.service.delivery.DeliveryRegistry;
import ru.autokemping.shop.service.delivery.DeliveryRequest;
import ru.autokemping.shop.service.payment.PaymentProvider;
import ru.autokemping.shop.service.payment.PaymentRegistry;
import ru.autokemping.shop.web.dto.CheckoutForm;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class OrderService {

    private final CustomerOrderRepository orders;
    private final ProductRepository products;
    private final CartService cartService;
    private final DeliveryRegistry delivery;
    private final PaymentRegistry payments;
    private final NotificationService notifications;
    private final AppProperties properties;

    public OrderService(CustomerOrderRepository orders, ProductRepository products, CartService cartService,
                        DeliveryRegistry delivery, PaymentRegistry payments,
                        NotificationService notifications, AppProperties properties) {
        this.orders = orders;
        this.products = products;
        this.cartService = cartService;
        this.delivery = delivery;
        this.payments = payments;
        this.notifications = notifications;
        this.properties = properties;
    }

    @Transactional
    public CustomerOrder placeOrder(CheckoutForm form, Cart cart) {
        CartView view = cartService.view(cart);
        if (view.isEmpty()) {
            throw new BusinessException("Корзина пуста — добавьте товары перед оформлением.");
        }

        String providerId = form.getDeliveryProvider() == null ? "pickup" : form.getDeliveryProvider();
        DeliveryProvider provider = delivery.byId(providerId).orElse(delivery.defaultProvider());
        String city = form.getCity() == null ? "" : form.getCity().trim();
        String address = form.getAddress() == null ? "" : form.getAddress().trim();
        if (provider.requiresAddress() && city.isBlank()) {
            throw new BusinessException("Укажите город для доставки.");
        }
        if ("courier".equals(provider.id()) && address.isBlank()) {
            throw new BusinessException("Укажите адрес курьерской доставки.");
        }

        List<OrderItem> items = new ArrayList<>();
        BigDecimal itemsTotal = BigDecimal.ZERO;
        int weightKg = 0;

        for (CartLine line : view.getLines()) {
            Product product = products.findByIdForUpdate(line.getProductId())
                    .orElseThrow(() -> new BusinessException("Товар «" + line.getName() + "» больше не доступен."));
            if (!product.isActive()) {
                throw new BusinessException("Товар «" + product.getName() + "» снят с продажи.");
            }
            if (product.getStock() < line.getQuantity()) {
                throw new BusinessException("«" + product.getName() + "»: в наличии "
                        + product.getStock() + " шт. Уменьшите количество в корзине.");
            }
            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setProductName(product.getName());
            item.setProductSlug(product.getSlug());
            item.setPrice(product.getPrice());
            item.setQuantity(line.getQuantity());
            items.add(item);
            itemsTotal = itemsTotal.add(item.getLineTotal());
            weightKg += line.getQuantity();
        }

        DeliveryQuote quote = provider.quote(new DeliveryRequest(
                city.isBlank() ? properties.getContacts().getCity() : city,
                itemsTotal, Math.max(1, weightKg)));
        if (!quote.available()) {
            throw new BusinessException(quote.message());
        }

        PaymentProvider payment = payments.byId(form.getPaymentProvider())
                .filter(PaymentProvider::enabled)
                .orElseGet(payments::defaultProvider);

        CustomerOrder order = new CustomerOrder();
        order.setOrderNumber(nextOrderNumber());
        order.setCustomerName(form.getCustomerName().trim());
        order.setPhone(form.getPhone().trim());
        order.setEmail(blankToNull(form.getEmail()));
        order.setCity(blankToNull(city));
        order.setAddress(blankToNull(address));
        order.setDeliveryMethod(methodFor(provider.id()));
        order.setDeliveryProvider(quote.providerId());
        order.setDeliveryTitle(quote.providerTitle());
        order.setDeliveryEta(quote.eta());
        order.setDeliveryCost(quote.price() == null ? BigDecimal.ZERO : quote.price());
        order.setComment(blankToNull(form.getComment()));
        order.setPaymentProvider(payment.id());
        order.setPaymentStatus(PaymentStatus.PENDING);
        order.setStatus(OrderStatus.NEW);
        order.setItemsTotal(itemsTotal);
        order.setTotal(itemsTotal.add(order.getDeliveryCost()));
        items.forEach(order::addItem);

        for (CartLine line : view.getLines()) {
            Product product = products.findByIdForUpdate(line.getProductId()).orElseThrow();
            product.setStock(product.getStock() - line.getQuantity());
        }

        CustomerOrder saved = orders.save(order);
        notifyAfterCommit(saved);
        return saved;
    }

    @Transactional(readOnly = true)
    public CustomerOrder byNumber(String number) {
        return orders.findByOrderNumber(number)
                .orElseThrow(() -> new NotFoundException("Заказ " + number + " не найден"));
    }

    @Transactional(readOnly = true)
    public CustomerOrder byId(Long id) {
        return orders.findWithItems(id)
                .orElseThrow(() -> new NotFoundException("Заказ не найден"));
    }

    /**
     * Страница заказов для админки. Сначала выбираем страницу без коллекций (пагинация в SQL),
     * затем одним запросом подгружаем позиции — так шаблон может читать order.items и order.unitsCount
     * без LazyInitializationException.
     */
    @Transactional(readOnly = true)
    public org.springframework.data.domain.Page<CustomerOrder> adminPage(OrderStatus status,
                                                                        org.springframework.data.domain.Pageable pageable) {
        org.springframework.data.domain.Page<CustomerOrder> page = status == null
                ? orders.findAllByOrderByCreatedAtDesc(pageable)
                : orders.findByStatusOrderByCreatedAtDesc(status, pageable);
        List<Long> ids = page.getContent().stream().map(CustomerOrder::getId).toList();
        if (!ids.isEmpty()) {
            orders.findAllWithItemsByIdIn(ids);
        }
        return page;
    }

    @Transactional
    public void updateStatus(Long id, OrderStatus status) {
        CustomerOrder order = orders.findById(id)
                .orElseThrow(() -> new NotFoundException("Заказ не найден"));
        order.setStatus(status);
        if (status == OrderStatus.PAID) {
            order.setPaymentStatus(PaymentStatus.PAID);
        }
        if (status == OrderStatus.CANCELLED) {
            order.setPaymentStatus(PaymentStatus.CANCELLED);
        }
        orders.save(order);
    }

    private void notifyAfterCommit(CustomerOrder order) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    notifications.notifyNewOrder(order);
                }
            });
        } else {
            notifications.notifyNewOrder(order);
        }
    }

    private DeliveryMethod methodFor(String providerId) {
        return switch (providerId) {
            case "pickup" -> DeliveryMethod.PICKUP;
            case "courier" -> DeliveryMethod.COURIER;
            default -> DeliveryMethod.TRANSPORT;
        };
    }

    private String nextOrderNumber() {
        String date = LocalDate.now().format(DateTimeFormatter.ofPattern("yyMMdd"));
        for (int i = 0; i < 20; i++) {
            String suffix = Long.toString(ThreadLocalRandom.current().nextLong(36L * 36 * 36 * 36), 36)
                    .toUpperCase(Locale.ROOT);
            String number = "AK-" + date + "-" + "0000".substring(Math.min(4, suffix.length())) + suffix;
            if (orders.findByOrderNumber(number).isEmpty()) {
                return number;
            }
        }
        throw new BusinessException("Не удалось сформировать номер заказа, попробуйте ещё раз.");
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
