package ru.autokemping.shop.domain;

public enum PaymentStatus {
    PENDING("Ожидает оплаты"),
    PAID("Оплачен"),
    REFUNDED("Возврат"),
    CANCELLED("Отменён");

    private final String label;

    PaymentStatus(String label) {
        this.label = label;
    }

    public String getLabel() { return label; }
}
