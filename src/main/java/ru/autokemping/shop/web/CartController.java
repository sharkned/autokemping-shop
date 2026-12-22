package ru.autokemping.shop.web;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import ru.autokemping.shop.service.Cart;
import ru.autokemping.shop.service.CartService;
import ru.autokemping.shop.service.CartView;

@Controller
@RequestMapping("/cart")
public class CartController {

    private final Cart cart;
    private final CartService cartService;

    public CartController(Cart cart, CartService cartService) {
        this.cart = cart;
        this.cartService = cartService;
    }

    @GetMapping
    public String cart(Model model) {
        CartView view = cartService.view(cart);
        model.addAttribute("cartView", view);
        return "cart";
    }

    @PostMapping("/add")
    public String add(@RequestParam Long productId,
                      @RequestParam(defaultValue = "1") int quantity,
                      @RequestParam(required = false) String returnTo,
                      RedirectAttributes redirect) {
        try {
            cartService.add(cart, productId, quantity);
            redirect.addFlashAttribute("cartMessage", "Товар добавлен в корзину");
        } catch (RuntimeException e) {
            redirect.addFlashAttribute("cartError", e.getMessage());
        }
        return "redirect:" + safeReturn(returnTo);
    }

    @PostMapping("/update")
    public String update(@RequestParam Long productId,
                         @RequestParam int quantity,
                         RedirectAttributes redirect) {
        cartService.setQuantity(cart, productId, quantity);
        redirect.addFlashAttribute("cartMessage", "Количество обновлено");
        return "redirect:/cart";
    }

    @PostMapping("/remove")
    public String remove(@RequestParam Long productId, RedirectAttributes redirect) {
        cartService.remove(cart, productId);
        redirect.addFlashAttribute("cartMessage", "Товар удалён из корзины");
        return "redirect:/cart";
    }

    @PostMapping("/clear")
    public String clear(RedirectAttributes redirect) {
        cartService.clear(cart);
        redirect.addFlashAttribute("cartMessage", "Корзина очищена");
        return "redirect:/cart";
    }

    private String safeReturn(String returnTo) {
        if (returnTo != null && returnTo.startsWith("/") && !returnTo.startsWith("//")) {
            return returnTo;
        }
        return "/cart";
    }
}
