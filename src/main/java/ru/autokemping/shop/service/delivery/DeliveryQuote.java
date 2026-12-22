package ru.autokemping.shop.service.delivery;

import java.math.BigDecimal;

public record DeliveryQuote(
        String providerId,
        String providerTitle,
        boolean available,
        BigDecimal price,
        String eta,
        String message
) {
    public static DeliveryQuote unavailable(String id, String title, String message) {
        return new DeliveryQuote(id, title, false, null, null, message);
    }

    public String getPriceText() {
        if (!available) return "—";
        if (price == null || price.signum() == 0) return "бесплатно";
        return ru.autokemping.shop.util.Money.rub(price);
    }
}
