package ru.autokemping.shop.service.delivery;

import org.springframework.stereotype.Component;
import ru.autokemping.shop.config.AppProperties;

import java.math.BigDecimal;
import java.util.Locale;

@Component
public class CourierDeliveryProvider implements DeliveryProvider {

    private static final BigDecimal CITY_PRICE = new BigDecimal("490");

    private final AppProperties properties;

    public CourierDeliveryProvider(AppProperties properties) {
        this.properties = properties;
    }

    @Override
    public String id() { return "courier"; }

    @Override
    public String title() { return "Курьер по городу"; }

    @Override
    public String description() { return "Доставка до двери в городе " + properties.getContacts().getCity() + " и пригороде."; }

    @Override
    public boolean requiresAddress() { return true; }

    @Override
    public DeliveryQuote quote(DeliveryRequest request) {
        String city = request.city() == null ? "" : request.city().toLowerCase(Locale.ROOT);
        String home = properties.getContacts().getCity().toLowerCase(Locale.ROOT);
        if (!city.contains(home)) {
            return DeliveryQuote.unavailable(id(), title(),
                    "Курьер работает только в городе " + properties.getContacts().getCity() + ". Выберите транспортную компанию.");
        }
        boolean free = request.subtotal() != null
                && request.subtotal().compareTo(properties.getDelivery().getFreeFrom()) >= 0;
        BigDecimal price = free ? BigDecimal.ZERO : CITY_PRICE;
        return new DeliveryQuote(id(), title(), true, price, "1–2 дня",
                free ? "Бесплатно при заказе от " + properties.getDelivery().getFreeFrom() + " ₽"
                        : "Доставка курьером по городу");
    }
}
