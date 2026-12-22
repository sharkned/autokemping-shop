package ru.autokemping.shop.web.dto;

import jakarta.validation.constraints.*;

public class CheckoutForm {

    @NotBlank(message = "Укажите имя")
    @Size(min = 2, max = 80, message = "Имя должно быть от 2 до 80 символов")
    private String customerName;

    @NotBlank(message = "Укажите телефон")
    @Pattern(regexp = "^[+0-9()\\-\\s]{7,25}$", message = "Проверьте формат телефона")
    private String phone;

    @Email(message = "Проверьте формат e-mail")
    @Size(max = 120, message = "E-mail слишком длинный")
    private String email;

    @Size(max = 100, message = "Название города слишком длинное")
    private String city;

    @Size(max = 300, message = "Адрес слишком длинный")
    private String address;

    @NotBlank(message = "Выберите способ доставки")
    private String deliveryProvider = "pickup";

    @NotBlank(message = "Выберите способ оплаты")
    private String paymentProvider = "manual";

    @Size(max = 1000, message = "Комментарий не длиннее 1000 символов")
    private String comment;

    @AssertTrue(message = "Нужно согласие на обработку персональных данных")
    private boolean consent;

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getDeliveryProvider() { return deliveryProvider; }
    public void setDeliveryProvider(String deliveryProvider) { this.deliveryProvider = deliveryProvider; }
    public String getPaymentProvider() { return paymentProvider; }
    public void setPaymentProvider(String paymentProvider) { this.paymentProvider = paymentProvider; }
    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }
    public boolean isConsent() { return consent; }
    public void setConsent(boolean consent) { this.consent = consent; }
}
