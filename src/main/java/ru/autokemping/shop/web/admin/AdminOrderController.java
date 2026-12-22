package ru.autokemping.shop.web.admin;

import org.springframework.data.domain.Page;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import ru.autokemping.shop.domain.CustomerOrder;
import ru.autokemping.shop.domain.OrderStatus;
import ru.autokemping.shop.service.OrderService;

@Controller
@RequestMapping("/admin/orders")
public class AdminOrderController {

    private final OrderService orders;

    public AdminOrderController(OrderService orders) {
        this.orders = orders;
    }

    @GetMapping
    public String list(@RequestParam(required = false) OrderStatus status,
                       @RequestParam(defaultValue = "0") int page,
                       Model model) {
        Page<CustomerOrder> result = orders.adminPage(status, org.springframework.data.domain.PageRequest.of(page, 15));
        model.addAttribute("result", result);
        model.addAttribute("orders", result.getContent());
        model.addAttribute("status", status);
        model.addAttribute("statuses", OrderStatus.values());
        return "admin/orders";
    }

    @GetMapping("/{id}")
    public String detail(@PathVariable Long id, Model model) {
        model.addAttribute("order", orders.byId(id));
        model.addAttribute("statuses", OrderStatus.values());
        return "admin/order";
    }

    @PostMapping("/{id}/status")
    public String updateStatus(@PathVariable Long id, @RequestParam OrderStatus status,
                               RedirectAttributes redirect) {
        orders.updateStatus(id, status);
        redirect.addFlashAttribute("adminMessage", "Статус заказа обновлён: " + status.getLabel());
        return "redirect:/admin/orders/" + id;
    }
}
