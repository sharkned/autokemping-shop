package ru.autokemping.shop.domain;

public enum OrderStatus {
    NEW("Новый", "new"),
    CONFIRMED("Подтверждён", "progress"),
    PAID("Оплачен", "paid"),
    SHIPPED("Отправлен", "ship"),
    COMPLETED("Выполнен", "done"),
    CANCELLED("Отменён", "cancel");

    private final String label;
    private final String style;

    OrderStatus(String label, String style) {
        this.label = label;
        this.style = style;
    }

    public String getLabel() { return label; }
    public String getStyle() { return style; }
}
