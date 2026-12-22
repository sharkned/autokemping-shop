package ru.autokemping.shop.service.delivery;

import java.math.BigDecimal;

public record DeliveryRequest(String city, BigDecimal subtotal, int weightKg) {
}
