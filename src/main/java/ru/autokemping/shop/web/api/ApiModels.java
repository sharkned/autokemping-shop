package ru.autokemping.shop.web.api;

import ru.autokemping.shop.domain.CustomerOrder;
import ru.autokemping.shop.domain.OrderItem;
import ru.autokemping.shop.domain.Product;
import ru.autokemping.shop.util.Money;

import java.math.BigDecimal;
import java.util.List;

public final class ApiModels {

    private ApiModels() {
    }

    public record ProductCard(
            Long id, String name, String slug, String imageUrl, BigDecimal price, String priceText,
            BigDecimal oldPrice, int discountPercent, String category, int stock, boolean featured,
            String shortDescription
    ) {
        public static ProductCard of(Product p) {
            return new ProductCard(p.getId(), p.getName(), p.getSlug(), p.getImageUrl(),
                    p.getPrice(), p.getPriceText(), p.getOldPrice(), p.getDiscountPercent(),
                    p.getCategory() == null ? null : p.getCategory().getName(),
                    p.getStock(), p.isFeatured(), p.getShortDescription());
        }
    }

    public record ProductDetails(
            Long id, String name, String slug, String sku, String imageUrl, List<String> gallery,
            BigDecimal price, String priceText, BigDecimal oldPrice, int discountPercent,
            String category, int stock, boolean featured, String shortDescription, String description
    ) {
        public static ProductDetails of(Product p) {
            return new ProductDetails(p.getId(), p.getName(), p.getSlug(), p.getSku(), p.getImageUrl(),
                    p.getGallery(), p.getPrice(), p.getPriceText(), p.getOldPrice(), p.getDiscountPercent(),
                    p.getCategory() == null ? null : p.getCategory().getName(),
                    p.getStock(), p.isFeatured(), p.getShortDescription(), p.getDescription());
        }
    }

    public record ProductPage(List<ProductCard> items, int page, int size, long total, int totalPages) {
    }

    public record CartLineDto(Long productId, String name, String slug, String imageUrl,
                              BigDecimal price, String priceText, int quantity, int stock,
                              BigDecimal lineTotal, String lineTotalText) {
    }

    public record CartDto(List<CartLineDto> lines, BigDecimal subtotal, String subtotalText,
                          int itemCount, int units) {
    }

    public record OrderCreated(String number, String status, String paymentStatus,
                               String totalText, String delivery, String message) {
    }

    public record OrderItemDto(String productName, String productSlug, BigDecimal price, String priceText,
                               int quantity, BigDecimal lineTotal, String lineTotalText) {
        public static OrderItemDto of(OrderItem item) {
            return new OrderItemDto(item.getProductName(), item.getProductSlug(), item.getPrice(),
                    item.getPriceText(), item.getQuantity(), item.getLineTotal(), item.getLineTotalText());
        }
    }

    public record OrderDetails(String number, String status, String statusLabel, String paymentStatus,
                               String paymentProvider, String customerName, String phone, String email,
                               String city, String address, String deliveryProvider, String deliveryTitle,
                               String deliveryEta, BigDecimal deliveryCost, String deliveryCostText,
                               BigDecimal itemsTotal, String itemsTotalText, BigDecimal total, String totalText,
                               String comment, String createdAt, List<OrderItemDto> items) {
        public static OrderDetails of(CustomerOrder o) {
            return new OrderDetails(o.getOrderNumber(), o.getStatus().name(), o.getStatus().getLabel(),
                    o.getPaymentStatus().name(), o.getPaymentProvider(), o.getCustomerName(), o.getPhone(),
                    o.getEmail(), o.getCity(), o.getAddress(), o.getDeliveryProvider(), o.getDeliveryTitle(),
                    o.getDeliveryEta(), o.getDeliveryCost(), o.getDeliveryCostText(), o.getItemsTotal(),
                    o.getItemsTotalText(), o.getTotal(), o.getTotalText(), o.getComment(), o.getCreatedAtText(),
                    o.getItems().stream().map(OrderItemDto::of).toList());
        }
    }

    public record PaymentStart(String orderNumber, String providerId, boolean online,
                               String redirectUrl, String message) {
    }

    public record QuoteCreated(Long id, String status, String message) {
    }

    public record DeliveryOption(String id, String title, String description, boolean available,
                                 boolean requiresAddress, BigDecimal price, String priceText,
                                 String eta, String message) {
    }

    public record PaymentMethod(String id, String title, String description, boolean enabled) {
    }

    public record CategoryDto(Long id, String slug, String name, String description) {
    }

    public record SiteInfo(String brand, String tagline, String city, String phone, String phoneHref,
                           String email, String address, String workHours, String whatsapp,
                           String telegram, String max, String freeDeliveryFrom, List<CategoryDto> categories) {
    }

    public record Message(String message) {
        public static Message of(String text) { return new Message(text); }
    }

    public static String rub(BigDecimal value) {
        return Money.rub(value);
    }
}
