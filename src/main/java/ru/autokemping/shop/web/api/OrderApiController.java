package ru.autokemping.shop.web.api;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import ru.autokemping.shop.domain.CustomerOrder;
import ru.autokemping.shop.service.Cart;
import ru.autokemping.shop.service.CartService;
import ru.autokemping.shop.service.OrderService;
import ru.autokemping.shop.service.payment.PaymentProvider;
import ru.autokemping.shop.service.payment.PaymentRegistry;
import ru.autokemping.shop.service.payment.PaymentSession;
import ru.autokemping.shop.web.api.ApiModels.OrderCreated;
import ru.autokemping.shop.web.api.ApiModels.OrderDetails;
import ru.autokemping.shop.web.dto.CheckoutForm;

@RestController
@RequestMapping("/api/orders")
public class OrderApiController {

    private final OrderService orders;
    private final Cart cart;
    private final CartService cartService;
    private final PaymentRegistry payments;

    public OrderApiController(OrderService orders, Cart cart, CartService cartService,
                              PaymentRegistry payments) {
        this.orders = orders;
        this.cart = cart;
        this.cartService = cartService;
        this.payments = payments;
    }

    @PostMapping
    public OrderCreated create(@Valid @RequestBody CheckoutForm form) {
        CustomerOrder order = orders.placeOrder(form, cart);
        cartService.clear(cart);
        PaymentProvider provider = payments.byId(order.getPaymentProvider()).orElse(payments.defaultProvider());
        PaymentSession session = provider.start(order);
        return new OrderCreated(order.getOrderNumber(), order.getStatus().name(),
                order.getPaymentStatus().name(), order.getTotalText(),
                order.getDeliveryTitle(), session.message());
    }

    @GetMapping("/{number}")
    public OrderDetails details(@PathVariable String number) {
        return OrderDetails.of(orders.byNumber(number));
    }
}
