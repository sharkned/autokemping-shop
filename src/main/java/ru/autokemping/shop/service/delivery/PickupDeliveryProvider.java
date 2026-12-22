package ru.autokemping.shop.service.delivery;

import org.springframework.stereotype.Component;
import ru.autokemping.shop.config.AppProperties;

import java.math.BigDecimal;
import java.util.List;

@Component
public class PickupDeliveryProvider implements DeliveryProvider {

    private final AppProperties properties;

    public PickupDeliveryProvider(AppProperties properties) {
        this.properties = properties;
    }

    @Override
    public String id() { return "pickup"; }

    @Override
    public String title() { return "Самовывоз со склада"; }

    @Override
    public String description() {
        return properties.getContacts().getCity() + ", " + properties.getContacts().getAddress();
    }

    @Override
    public boolean requiresAddress() { return false; }

    @Override
    public DeliveryQuote quote(DeliveryRequest request) {
        return new DeliveryQuote(id(), title(), true, BigDecimal.ZERO,
                "сегодня, " + properties.getContacts().getWorkHours(),
                "Заберите заказ со склада после подтверждения менеджера.");
    }

    @Override
    public List<PickupPoint> pickupPoints(String city) {
        return List.of(new PickupPoint("warehouse", "Склад «Автокемпинг»",
                properties.getContacts().getAddress(), properties.getContacts().getWorkHours()));
    }
}
