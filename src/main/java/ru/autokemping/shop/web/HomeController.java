package ru.autokemping.shop.web;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import ru.autokemping.shop.service.CatalogService;
import ru.autokemping.shop.service.delivery.DeliveryRegistry;

@Controller
public class HomeController {

    private final CatalogService catalog;
    private final DeliveryRegistry delivery;

    public HomeController(CatalogService catalog, DeliveryRegistry delivery) {
        this.catalog = catalog;
        this.delivery = delivery;
    }

    @GetMapping("/")
    public String home(Model model) {
        model.addAttribute("featured", catalog.featured());
        model.addAttribute("categories", catalog.categories());
        model.addAttribute("productCount", catalog.activeCount());
        model.addAttribute("categoryCount", catalog.categories().size());
        model.addAttribute("deliveryProviders", delivery.all());
        return "home";
    }
}
