package ru.autokemping.shop.service;

import java.math.BigDecimal;

public record CatalogFilter(
        String q,
        Long categoryId,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        boolean inStock,
        String sort,
        boolean includeInactive
) {
    public static CatalogFilter publicFilter(String q, Long categoryId, BigDecimal minPrice,
                                             BigDecimal maxPrice, boolean inStock, String sort) {
        return new CatalogFilter(q, categoryId, minPrice, maxPrice, inStock, sort, false);
    }
}
