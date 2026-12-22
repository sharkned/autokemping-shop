package ru.autokemping.shop.web.dto;

import jakarta.validation.constraints.*;

public class QuoteForm {

    @NotBlank(message = "Укажите имя")
    @Size(min = 2, max = 80, message = "Имя должно быть от 2 до 80 символов")
    private String name;

    @NotBlank(message = "Укажите телефон")
    @Pattern(regexp = "^[+0-9()\\-\\s]{7,25}$", message = "Проверьте формат телефона")
    private String phone;

    private Long productId;

    @Size(max = 200, message = "Название товара слишком длинное")
    private String productName;

    @Min(value = 1, message = "Минимум 1 единица")
    @Max(value = 999, message = "Максимум 999 единиц")
    private int quantity = 1;

    @Size(max = 1000, message = "Комментарий не длиннее 1000 символов")
    private String comment;

    @AssertTrue(message = "Нужно согласие на обработку персональных данных")
    private boolean consent;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }
    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }
    public boolean isConsent() { return consent; }
    public void setConsent(boolean consent) { this.consent = consent; }
}
