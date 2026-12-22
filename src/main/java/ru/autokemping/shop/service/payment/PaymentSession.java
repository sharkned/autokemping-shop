package ru.autokemping.shop.service.payment;

public record PaymentSession(String providerId, boolean online, String redirectUrl, String message) {
}
