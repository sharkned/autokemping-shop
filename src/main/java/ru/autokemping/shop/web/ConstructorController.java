package ru.autokemping.shop.web;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import ru.autokemping.shop.domain.Product;
import ru.autokemping.shop.exception.NotFoundException;
import ru.autokemping.shop.service.CatalogService;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * 3D-конфигуратор: страница и товары из каталога для вариантов комплекта.
 * Если товар переименовали или скрыли в админке — вариант просто не показывается,
 * а цены и наличие всегда берутся из базы.
 */
@Controller
public class ConstructorController {

    private final CatalogService catalog;

    public ConstructorController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/constructor")
    public String constructor(Model model) {
        Map<String, Product> products = new LinkedHashMap<>();
        products.put("skycamp", find("skycamp-2"));
        products.put("lite", find("lite-nomad-140"));
        products.put("shadow", find("shadow-wing-270"));
        products.put("quick", find("quickshade-2-5"));
        products.put("kitchen", find("campkit-90"));
        products.put("platform", find("trail-platform-160"));
        products.put("crossbars", find("crossbars-130"));
        products.put("power", find("power-station-1000"));
        products.put("fridge", find("fridge-45"));
        model.addAttribute("products", products);
        return "constructor";
    }

    private Product find(String slug) {
        try {
            return catalog.getActiveBySlug(slug);
        } catch (NotFoundException e) {
            return null;
        }
    }
}
