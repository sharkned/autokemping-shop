package ru.autokemping.shop.service.delivery;

import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class DeliveryRegistry {

    private final Map<String, DeliveryProvider> providers = new LinkedHashMap<>();

    public DeliveryRegistry(List<DeliveryProvider> providerList) {
        providerList.forEach(p -> providers.put(p.id(), p));
    }

    public List<DeliveryProvider> all() {
        return List.copyOf(providers.values());
    }

    public Optional<DeliveryProvider> byId(String id) {
        return Optional.ofNullable(providers.get(id));
    }

    public DeliveryProvider defaultProvider() {
        return byId("pickup").orElseThrow(() -> new IllegalStateException("Провайдер самовывоза не зарегистрирован"));
    }

    public DeliveryQuote quote(String providerId, DeliveryRequest request) {
        DeliveryProvider provider = byId(providerId).orElse(defaultProvider());
        return provider.quote(request);
    }

    public Optional<TrackingInfo> track(String providerId, String number) {
        return byId(providerId).flatMap(p -> p.track(number));
    }
}
