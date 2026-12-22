package ru.autokemping.shop.web.dto;

import jakarta.validation.constraints.*;
import org.springframework.web.multipart.MultipartFile;
import ru.autokemping.shop.domain.Product;

import java.math.BigDecimal;

public class ProductForm {

    @NotBlank(message = "Укажите название")
    @Size(max = 200, message = "Название не длиннее 200 символов")
    private String name;

    @Size(max = 140, message = "Адрес не длиннее 140 символов")
    private String slug;

    @Size(max = 60, message = "Артикул не длиннее 60 символов")
    private String sku;

    private Long categoryId;

    @Size(max = 400, message = "Краткое описание не длиннее 400 символов")
    private String shortDescription;

    private String description;

    @NotNull(message = "Укажите цену")
    @DecimalMin(value = "0.00", message = "Цена не может быть отрицательной")
    @Digits(integer = 10, fraction = 2, message = "Проверьте формат цены")
    private BigDecimal price;

    @DecimalMin(value = "0.00", message = "Старая цена не может быть отрицательной")
    @Digits(integer = 10, fraction = 2, message = "Проверьте формат старой цены")
    private BigDecimal oldPrice;

    @Min(value = 0, message = "Остаток не может быть отрицательным")
    @Max(value = 100000, message = "Слишком большое значение остатка")
    private int stock;

    private boolean featured;
    private boolean active = true;

    private MultipartFile image;

    public static ProductForm from(Product product) {
        ProductForm form = new ProductForm();
        form.setName(product.getName());
        form.setSlug(product.getSlug());
        form.setSku(product.getSku());
        form.setCategoryId(product.getCategory() == null ? null : product.getCategory().getId());
        form.setShortDescription(product.getShortDescription());
        form.setDescription(product.getDescription());
        form.setPrice(product.getPrice());
        form.setOldPrice(product.getOldPrice());
        form.setStock(product.getStock());
        form.setFeatured(product.isFeatured());
        form.setActive(product.isActive());
        return form;
    }

    public Product toProduct() {
        Product product = new Product();
        product.setName(name);
        product.setSlug(slug);
        product.setSku(sku);
        product.setShortDescription(shortDescription);
        product.setDescription(description);
        product.setPrice(price == null ? BigDecimal.ZERO : price);
        product.setOldPrice(oldPrice);
        product.setStock(stock);
        product.setFeatured(featured);
        product.setActive(active);
        return product;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }
    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
    public String getShortDescription() { return shortDescription; }
    public void setShortDescription(String shortDescription) { this.shortDescription = shortDescription; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public BigDecimal getOldPrice() { return oldPrice; }
    public void setOldPrice(BigDecimal oldPrice) { this.oldPrice = oldPrice; }
    public int getStock() { return stock; }
    public void setStock(int stock) { this.stock = stock; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public MultipartFile getImage() { return image; }
    public void setImage(MultipartFile image) { this.image = image; }
}
