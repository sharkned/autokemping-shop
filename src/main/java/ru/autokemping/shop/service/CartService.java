package ru.autokemping.shop.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.autokemping.shop.domain.Product;
import ru.autokemping.shop.exception.BusinessException;
import ru.autokemping.shop.exception.NotFoundException;
import ru.autokemping.shop.repository.ProductRepository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class CartService {

    public static final int MAX_QTY_PER_LINE = 99;

    private final ProductRepository products;

    public CartService(ProductRepository products) {
        this.products = products;
    }

    @Transactional(readOnly = true)
    public CartView view(Cart cart) {
        List<CartLine> lines = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        int units = 0;
        List<Long> stale = new ArrayList<>();

        for (Map.Entry<Long, Integer> entry : cart.getItems().entrySet()) {
            Product product = products.findById(entry.getKey()).orElse(null);
            if (product == null || !product.isActive()) {
                stale.add(entry.getKey());
                continue;
            }
            int qty = Math.max(1, Math.min(entry.getValue(), Math.max(product.getStock(), 1)));
            if (product.getStock() <= 0) {
                qty = 1; // позиция без остатка: показываем, но оформить нельзя
            }
            CartLine line = new CartLine(product.getId(), product.getName(), product.getSlug(),
                    product.getImageUrl(), product.getPrice(), qty, product.getStock());
            lines.add(line);
            if (product.getStock() > 0) {
                subtotal = subtotal.add(line.lineTotal());
            }
            units += qty;
        }
        stale.forEach(cart::remove);
        return new CartView(lines, subtotal, lines.size(), units);
    }

    @Transactional(readOnly = true)
    public void add(Cart cart, Long productId, int quantity) {
        Product product = products.findById(productId)
                .filter(Product::isActive)
                .orElseThrow(() -> new NotFoundException("Товар не найден"));
        if (product.getStock() <= 0) {
            throw new BusinessException("Товар «" + product.getName() + "» сейчас отсутствует на складе. Оставьте заявку на расчёт.");
        }
        int requested = Math.max(1, quantity);
        int current = cart.getItems().getOrDefault(productId, 0);
        int next = Math.min(current + requested, Math.min(product.getStock(), MAX_QTY_PER_LINE));
        cart.put(productId, next);
    }

    @Transactional(readOnly = true)
    public void setQuantity(Cart cart, Long productId, int quantity) {
        if (quantity <= 0) {
            cart.remove(productId);
            return;
        }
        Product product = products.findById(productId)
                .orElseThrow(() -> new NotFoundException("Товар не найден"));
        int limit = Math.min(Math.max(product.getStock(), 1), MAX_QTY_PER_LINE);
        cart.put(productId, Math.min(quantity, limit));
    }

    public void remove(Cart cart, Long productId) {
        cart.remove(productId);
    }

    public void clear(Cart cart) {
        cart.clear();
    }
}
