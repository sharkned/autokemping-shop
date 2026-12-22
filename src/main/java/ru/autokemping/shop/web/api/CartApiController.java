package ru.autokemping.shop.web.api;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.web.bind.annotation.*;
import ru.autokemping.shop.service.Cart;
import ru.autokemping.shop.service.CartLine;
import ru.autokemping.shop.service.CartService;
import ru.autokemping.shop.service.CartView;
import ru.autokemping.shop.web.api.ApiModels.CartDto;
import ru.autokemping.shop.web.api.ApiModels.CartLineDto;
import ru.autokemping.shop.web.api.ApiModels.Message;

@RestController
@RequestMapping("/api/cart")
public class CartApiController {

    private final Cart cart;
    private final CartService cartService;

    public CartApiController(Cart cart, CartService cartService) {
        this.cart = cart;
        this.cartService = cartService;
    }

    public record AddItem(@NotNull Long productId, @Min(1) @Max(99) int quantity) {
    }

    public record UpdateItem(@Min(0) @Max(99) int quantity) {
    }

    @GetMapping
    public CartDto view() {
        return toDto(cartService.view(cart));
    }

    @PostMapping("/items")
    public CartDto add(@Valid @RequestBody AddItem request) {
        cartService.add(cart, request.productId(), request.quantity());
        return toDto(cartService.view(cart));
    }

    @PatchMapping("/items/{productId}")
    public CartDto update(@PathVariable Long productId, @Valid @RequestBody UpdateItem request) {
        cartService.setQuantity(cart, productId, request.quantity());
        return toDto(cartService.view(cart));
    }

    @DeleteMapping("/items/{productId}")
    public CartDto remove(@PathVariable Long productId) {
        cartService.remove(cart, productId);
        return toDto(cartService.view(cart));
    }

    @DeleteMapping
    public Message clear() {
        cartService.clear(cart);
        return Message.of("Корзина очищена");
    }

    private CartDto toDto(CartView view) {
        return new CartDto(
                view.getLines().stream().map(CartApiController::lineDto).toList(),
                view.getSubtotal(), view.getSubtotalText(), view.getItemCount(), view.getTotalUnits());
    }

    private static CartLineDto lineDto(CartLine line) {
        return new CartLineDto(line.getProductId(), line.getName(), line.getSlug(), line.getImageUrl(),
                line.getPrice(), line.getPriceText(), line.getQuantity(), line.getStock(),
                line.lineTotal(), line.getLineTotalText());
    }
}
