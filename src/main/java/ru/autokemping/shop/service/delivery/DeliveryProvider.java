package ru.autokemping.shop.service.delivery;

import java.util.List;
import java.util.Optional;

/**
 * Контракт транспортной компании. Новый сервис доставки подключается реализацией
 * этого интерфейса и регистрацией бина — остальной код менять не требуется.
 */
public interface DeliveryProvider {

    String id();

    String title();

    String description();

    /** Нужен ли адрес получателя для этого способа доставки. */
    boolean requiresAddress();

    DeliveryQuote quote(DeliveryRequest request);

    default List<PickupPoint> pickupPoints(String city) {
        return List.of();
    }

    default Optional<TrackingInfo> track(String number) {
        return Optional.empty();
    }
}
