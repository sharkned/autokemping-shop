package ru.autokemping.shop.service.payment;

import org.springframework.stereotype.Component;
import ru.autokemping.shop.domain.CustomerOrder;

@Component
public class ManualPaymentProvider implements PaymentProvider {

    @Override
    public String id() { return "manual"; }

    @Override
    public String title() { return "Оплата при получении или по счёту"; }

    @Override
    public String description() { return "Менеджер подтверждает заказ и присылает реквизиты или принимает оплату при получении."; }

    @Override
    public boolean enabled() { return true; }

    @Override
    public PaymentSession start(CustomerOrder order) {
        return new PaymentSession(id(), false, null,
                "Заказ " + order.getOrderNumber() + " принят. Менеджер свяжется для подтверждения и оплаты.");
    }
}
