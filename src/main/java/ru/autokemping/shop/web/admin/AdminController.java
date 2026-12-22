package ru.autokemping.shop.web.admin;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import ru.autokemping.shop.domain.OrderStatus;
import ru.autokemping.shop.domain.QuoteStatus;
import ru.autokemping.shop.repository.CustomerOrderRepository;
import ru.autokemping.shop.repository.QuoteRequestRepository;
import ru.autokemping.shop.service.CatalogService;

@Controller
@RequestMapping("/admin")
public class AdminController {

    private final CatalogService catalog;
    private final CustomerOrderRepository orders;
    private final QuoteRequestRepository quotes;

    public AdminController(CatalogService catalog, CustomerOrderRepository orders,
                           QuoteRequestRepository quotes) {
        this.catalog = catalog;
        this.orders = orders;
        this.quotes = quotes;
    }

    @GetMapping
    public String dashboard(Model model) {
        model.addAttribute("productCount", catalog.totalCount());
        model.addAttribute("categoryCount", catalog.categories().size());
        model.addAttribute("orderCount", orders.count());
        model.addAttribute("newOrders", orders.countByStatus(OrderStatus.NEW));
        model.addAttribute("newQuotes", quotes.countByStatus(QuoteStatus.NEW));
        model.addAttribute("revenue", orders.sumRevenue());
        model.addAttribute("recentOrders", orders.findTop6ByOrderByCreatedAtDesc());
        model.addAttribute("recentQuotes", quotes.findTop5ByOrderByCreatedAtDesc());
        return "admin/dashboard";
    }
}
