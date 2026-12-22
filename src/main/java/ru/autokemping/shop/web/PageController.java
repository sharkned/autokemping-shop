package ru.autokemping.shop.web;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import ru.autokemping.shop.service.delivery.DeliveryRegistry;
import ru.autokemping.shop.service.payment.PaymentRegistry;

@Controller
public class PageController {

    private final DeliveryRegistry delivery;
    private final PaymentRegistry payments;

    public PageController(DeliveryRegistry delivery, PaymentRegistry payments) {
        this.delivery = delivery;
        this.payments = payments;
    }

    @GetMapping("/delivery")
    public String delivery(Model model) {
        model.addAttribute("deliveryOptions", delivery.all());
        model.addAttribute("paymentOptions", payments.all());
        return "delivery";
    }

    @GetMapping("/contacts")
    public String contacts() {
        return "contacts";
    }
}
