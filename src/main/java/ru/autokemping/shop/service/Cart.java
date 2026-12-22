package ru.autokemping.shop.service;

import org.springframework.stereotype.Component;
import org.springframework.web.context.annotation.SessionScope;

import java.io.Serializable;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Корзина хранится в HTTP-сессии: позиции — пары «id товара → количество».
 * Цены и остатки всегда пересчитываются по базе, данные из сессии им не доверяются.
 */
@Component
@SessionScope
public class Cart implements Serializable {

    private final Map<Long, Integer> items = new LinkedHashMap<>();

    public Map<Long, Integer> getItems() {
        return Collections.unmodifiableMap(items);
    }

    public void put(Long productId, int quantity) {
        items.put(productId, quantity);
    }

    public void remove(Long productId) {
        items.remove(productId);
    }

    public void clear() {
        items.clear();
    }

    public boolean isEmpty() {
        return items.isEmpty();
    }
}
