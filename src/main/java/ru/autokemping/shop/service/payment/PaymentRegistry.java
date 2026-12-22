package ru.autokemping.shop.service.payment;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PaymentRegistry {

    private final List<PaymentProvider> providers;

    public PaymentRegistry(List<PaymentProvider> providers) {
        this.providers = providers;
    }

    public List<PaymentProvider> all() {
        return providers;
    }

    public List<PaymentProvider> enabled() {
        return providers.stream().filter(PaymentProvider::enabled).toList();
    }

    public Optional<PaymentProvider> byId(String id) {
        return providers.stream().filter(p -> p.id().equals(id)).findFirst();
    }

    public PaymentProvider defaultProvider() {
        return enabled().stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("Нет доступного способа оплаты"));
    }
}
