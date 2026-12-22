package ru.autokemping.shop.service;

import ru.autokemping.shop.util.Money;

import java.math.BigDecimal;

public class CartLine {

    private final Long productId;
    private final String name;
    private final String slug;
    private final String imageUrl;
    private final BigDecimal price;
    private final int quantity;
    private final int stock;

    public CartLine(Long productId, String name, String slug, String imageUrl,
                    BigDecimal price, int quantity, int stock) {
        this.productId = productId;
        this.name = name;
        this.slug = slug;
        this.imageUrl = imageUrl;
        this.price = price;
        this.quantity = quantity;
        this.stock = stock;
    }

    public BigDecimal lineTotal() {
        return price.multiply(BigDecimal.valueOf(quantity));
    }

    public Long getProductId() { return productId; }
    public String getName() { return name; }
    public String getSlug() { return slug; }
    public String getImageUrl() { return imageUrl; }
    public BigDecimal getPrice() { return price; }
    public int getQuantity() { return quantity; }
    public int getStock() { return stock; }
    public String getPriceText() { return Money.rub(price); }
    public String getLineTotalText() { return Money.rub(lineTotal()); }
}
