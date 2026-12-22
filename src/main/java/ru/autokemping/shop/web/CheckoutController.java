package ru.autokemping.shop.web;

import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import ru.autokemping.shop.domain.CustomerOrder;
import ru.autokemping.shop.exception.BusinessException;
import ru.autokemping.shop.service.Cart;
import ru.autokemping.shop.service.CartService;
import ru.autokemping.shop.service.CartView;
import ru.autokemping.shop.service.OrderService;
import ru.autokemping.shop.service.delivery.DeliveryRegistry;
import ru.autokemping.shop.service.payment.PaymentRegistry;
import ru.autokemping.shop.web.dto.CheckoutForm;

@Controller
public class CheckoutController {

    private final Cart cart;
    private final CartService cartService;
    private final OrderService orders;
    private final DeliveryRegistry delivery;
    private final PaymentRegistry payments;
    private final ru.autokemping.shop.config.AppProperties properties;

    public CheckoutController(Cart cart, CartService cartService, OrderService orders,
                              DeliveryRegistry delivery, PaymentRegistry payments,
                              ru.autokemping.shop.config.AppProperties properties) {
        this.cart = cart;
        this.cartService = cartService;
        this.orders = orders;
        this.delivery = delivery;
        this.payments = payments;
        this.properties = properties;
    }

    @GetMapping("/checkout")
    public String checkout(Model model) {
        CartView view = cartService.view(cart);
        if (view.isEmpty()) {
            return "redirect:/cart";
        }
        populate(model, view);
        if (!model.containsAttribute("form")) {
            CheckoutForm form = new CheckoutForm();
            form.setCity(properties.getContacts().getCity());
            model.addAttribute("form", form);
        }
        return "checkout";
    }

    @PostMapping("/checkout")
    public String placeOrder(@Valid @ModelAttribute("form") CheckoutForm form,
                             BindingResult binding, Model model,
                             RedirectAttributes redirect) {
        CartView view = cartService.view(cart);
        if (view.isEmpty()) {
            return "redirect:/cart";
        }
        if (!binding.hasErrors()) {
            try {
                CustomerOrder order = orders.placeOrder(form, cart);
                cartService.clear(cart);
                redirect.addFlashAttribute("orderPlaced", true);
                return "redirect:/order/" + order.getOrderNumber();
            } catch (BusinessException e) {
                binding.reject("order", e.getMessage());
            }
        }
        populate(model, view);
        return "checkout";
    }

    private void populate(Model model, CartView view) {
        model.addAttribute("cartView", view);
        model.addAttribute("deliveryOptions", delivery.all());
        model.addAttribute("paymentOptions", payments.all());
    }
}
