package ru.autokemping.shop.web;

import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;
import ru.autokemping.shop.config.AppProperties;
import ru.autokemping.shop.domain.Category;
import ru.autokemping.shop.service.Cart;
import ru.autokemping.shop.service.CartService;
import ru.autokemping.shop.service.CatalogService;

import java.time.Year;
import java.util.List;

@ControllerAdvice
public class GlobalModelAttributes {

    private final CatalogService catalog;
    private final CartService cartService;
    private final Cart cart;
    private final AppProperties properties;

    public GlobalModelAttributes(CatalogService catalog, CartService cartService,
                                 Cart cart, AppProperties properties) {
        this.catalog = catalog;
        this.cartService = cartService;
        this.cart = cart;
        this.properties = properties;
    }

    @ModelAttribute("cartCount")
    public int cartCount() {
        return cartService.view(cart).getTotalUnits();
    }

    @ModelAttribute("navCategories")
    public List<Category> navCategories() {
        return catalog.categories();
    }

    @ModelAttribute("contacts")
    public AppProperties.Contacts contacts() {
        return properties.getContacts();
    }

    @ModelAttribute("currentYear")
    public int currentYear() {
        return Year.now().getValue();
    }

    @ModelAttribute("freeDeliveryFrom")
    public String freeDeliveryFrom() {
        return ru.autokemping.shop.util.Money.rub(properties.getDelivery().getFreeFrom());
    }
}
