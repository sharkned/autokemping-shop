package ru.autokemping.shop.service.delivery;

import org.springframework.stereotype.Component;
import ru.autokemping.shop.config.AppProperties;

import java.math.BigDecimal;

/**
 * Почта России: тариф считается по конфигурации (базовая ставка + вес).
 * При подключении официального API достаточно заменить реализацию quote().
 */
@Component
public class PochtaDeliveryProvider implements DeliveryProvider {

    private final AppProperties properties;

    public PochtaDeliveryProvider(AppProperties properties) {
        this.properties = properties;
    }

    @Override
    public String id() { return "pochta"; }

    @Override
    public String title() { return "Почта России"; }

    @Override
    public String description() { return "Доставка в отделение по всей России, 3–7 дней."; }

    @Override
    public boolean requiresAddress() { return true; }

    @Override
    public DeliveryQuote quote(DeliveryRequest request) {
        AppProperties.Pochta cfg = properties.getDelivery().getPochta();
        if (!cfg.isEnabled()) {
            return DeliveryQuote.unavailable(id(), title(), "Доставка Почтой России отключена.");
        }
        if (request.city() == null || request.city().isBlank()) {
            return DeliveryQuote.unavailable(id(), title(), "Укажите город получателя.");
        }
        BigDecimal weight = BigDecimal.valueOf(Math.max(1, request.weightKg()));
        BigDecimal price = cfg.getBasePrice().add(cfg.getPricePerKg().multiply(weight));
        return new DeliveryQuote(id(), title(), true, price, "3–7 дней",
                "Предварительный расчёт. Точную стоимость подтвердит менеджер.");
    }
}
