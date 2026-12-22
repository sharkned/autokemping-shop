package ru.autokemping.shop.web;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import ru.autokemping.shop.domain.CustomerOrder;
import ru.autokemping.shop.service.OrderService;

@Controller
public class OrderController {

    private final OrderService orders;

    public OrderController(OrderService orders) {
        this.orders = orders;
    }

    @GetMapping("/order/{number}")
    public String order(@PathVariable String number, Model model) {
        CustomerOrder order = orders.byNumber(number);
        model.addAttribute("order", order);
        return "order-success";
    }
}
