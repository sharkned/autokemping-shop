package ru.autokemping.shop.domain;

public enum DeliveryMethod {
    PICKUP("Самовывоз"),
    COURIER("Курьер по городу"),
    TRANSPORT("Транспортная компания");

    private final String label;

    DeliveryMethod(String label) {
        this.label = label;
    }

    public String getLabel() { return label; }
}
