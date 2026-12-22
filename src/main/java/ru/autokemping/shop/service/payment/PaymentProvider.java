package ru.autokemping.shop.service.payment;

import ru.autokemping.shop.domain.CustomerOrder;

/**
 * Контракт платёжного шлюза. Чтобы подключить ЮKassa, CloudPayments или другой сервис,
 * реализуйте этот интерфейс и зарегистрируйте бин — checkout и заказы подхватят его автоматически.
 */
public interface PaymentProvider {

    String id();

    String title();

    String description();

    boolean enabled();

    /** Инициирует оплату заказа: возвращает ссылку на платёжную форму либо инструкцию. */
    PaymentSession start(CustomerOrder order);
}
