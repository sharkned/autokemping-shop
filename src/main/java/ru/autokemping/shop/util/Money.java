package ru.autokemping.shop.util;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.Locale;

public final class Money {

    private static final Locale RU = Locale.forLanguageTag("ru-RU");

    private Money() {
    }

    public static String rub(BigDecimal value) {
        if (value == null) return "—";
        NumberFormat format = NumberFormat.getIntegerInstance(RU);
        format.setMaximumFractionDigits(0);
        format.setMinimumFractionDigits(0);
        return format.format(value) + " ₽";
    }

    /** Цена на витрине выводится как «от N ₽»: точная стоимость подтверждается менеджером. */
    public static String from(BigDecimal value) {
        if (value == null) return "—";
        return "от " + rub(value);
    }

    public static BigDecimal zeroIfNull(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }
}
