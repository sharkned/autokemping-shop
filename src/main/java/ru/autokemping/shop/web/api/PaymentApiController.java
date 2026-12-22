package ru.autokemping.shop.web.api;

import org.springframework.web.bind.annotation.*;
import ru.autokemping.shop.domain.CustomerOrder;
import ru.autokemping.shop.exception.BusinessException;
import ru.autokemping.shop.service.OrderService;
import ru.autokemping.shop.service.payment.PaymentProvider;
import ru.autokemping.shop.service.payment.PaymentRegistry;
import ru.autokemping.shop.service.payment.PaymentSession;
import ru.autokemping.shop.web.api.ApiModels.PaymentMethod;
import ru.autokemping.shop.web.api.ApiModels.PaymentStart;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentApiController {

    private final PaymentRegistry payments;
    private final OrderService orders;

    public PaymentApiController(PaymentRegistry payments, OrderService orders) {
        this.payments = payments;
        this.orders = orders;
    }

    @GetMapping({"", "/methods"})
    public List<PaymentMethod> methods() {
        return payments.all().stream()
                .map(p -> new PaymentMethod(p.id(), p.title(), p.description(), p.enabled()))
                .toList();
    }

    /** Инициирует оплату заказа выбранным при оформлении способом (этап 1 — только manual). */
    @PostMapping("/{orderNumber}/start")
    public PaymentStart start(@PathVariable String orderNumber) {
        CustomerOrder order = orders.byNumber(orderNumber);
        PaymentProvider provider = payments.byId(order.getPaymentProvider()).orElseGet(payments::defaultProvider);
        if (!provider.enabled()) {
            throw new BusinessException("Способ оплаты «" + provider.title() + "» временно недоступен");
        }
        PaymentSession session = provider.start(order);
        return new PaymentStart(order.getOrderNumber(), session.providerId(), session.online(),
                session.redirectUrl(), session.message());
    }
}
