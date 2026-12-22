package ru.autokemping.shop.service.payment;

import org.springframework.stereotype.Component;
import ru.autokemping.shop.config.AppProperties;
import ru.autokemping.shop.domain.CustomerOrder;

/**
 * Заготовка онлайн-оплаты. Пока адаптер конкретного шлюза (ЮKassa и т.п.) не реализован,
 * провайдер выключен и не показывается как доступный способ оплаты.
 */
@Component
public class OnlinePaymentProvider implements PaymentProvider {

    private final AppProperties properties;

    public OnlinePaymentProvider(AppProperties properties) {
        this.properties = properties;
    }

    @Override
    public String id() { return properties.getPayment().getOnline().getProvider(); }

    @Override
    public String title() { return "Онлайн-оплата картой"; }

    @Override
    public String description() { return "Скоро: оплата на сайте через платёжный шлюз."; }

    @Override
    public boolean enabled() { return false; }

    @Override
    public PaymentSession start(CustomerOrder order) {
        throw new UnsupportedOperationException("Платёжный адаптер " + id() + " ещё не реализован");
    }
}
