package ru.autokemping.shop.service;

import ru.autokemping.shop.util.Money;

import java.math.BigDecimal;
import java.util.List;

public class CartView {

    private final List<CartLine> lines;
    private final BigDecimal subtotal;
    private final int itemCount;
    private final int totalUnits;

    public CartView(List<CartLine> lines, BigDecimal subtotal, int itemCount, int totalUnits) {
        this.lines = lines;
        this.subtotal = subtotal;
        this.itemCount = itemCount;
        this.totalUnits = totalUnits;
    }

    public List<CartLine> getLines() { return lines; }
    public BigDecimal getSubtotal() { return subtotal; }
    public int getItemCount() { return itemCount; }
    public int getTotalUnits() { return totalUnits; }
    public String getSubtotalText() { return Money.rub(subtotal); }
    public boolean isEmpty() { return lines.isEmpty(); }
}
