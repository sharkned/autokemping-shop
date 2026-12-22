package ru.autokemping.shop.domain;

public enum QuoteStatus {
    NEW("Новая", "new"),
    IN_PROGRESS("В работе", "progress"),
    DONE("Обработана", "done"),
    REJECTED("Отклонена", "cancel");

    private final String label;
    private final String style;

    QuoteStatus(String label, String style) {
        this.label = label;
        this.style = style;
    }

    public String getLabel() { return label; }
    public String getStyle() { return style; }
}
