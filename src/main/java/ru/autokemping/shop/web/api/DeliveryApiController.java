package ru.autokemping.shop.web.api;

import org.springframework.web.bind.annotation.*;
import ru.autokemping.shop.service.delivery.*;
import ru.autokemping.shop.web.api.ApiModels.DeliveryOption;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/delivery")
public class DeliveryApiController {

    private final DeliveryRegistry delivery;

    public DeliveryApiController(DeliveryRegistry delivery) {
        this.delivery = delivery;
    }

    @GetMapping("/options")
    public List<DeliveryOption> options(@RequestParam(required = false) String city,
                                        @RequestParam(required = false) BigDecimal subtotal,
                                        @RequestParam(defaultValue = "1") int weightKg) {
        DeliveryRequest request = new DeliveryRequest(city, subtotal == null ? BigDecimal.ZERO : subtotal,
                Math.max(1, weightKg));
        return delivery.all().stream().map(provider -> {
            DeliveryQuote quote = provider.quote(request);
            return new DeliveryOption(quote.providerId(), quote.providerTitle(), provider.description(),
                    quote.available(), provider.requiresAddress(), quote.price(), quote.getPriceText(),
                    quote.eta(), quote.message());
        }).toList();
    }

    @GetMapping("/pickup-points")
    public List<PickupPoint> pickupPoints(@RequestParam String provider,
                                          @RequestParam(required = false) String city) {
        return delivery.byId(provider).map(p -> p.pickupPoints(city)).orElse(List.of());
    }

    @GetMapping("/track")
    public TrackingInfo track(@RequestParam String provider, @RequestParam String number) {
        return delivery.track(provider, number)
                .orElseThrow(() -> new ru.autokemping.shop.exception.NotFoundException(
                        "Трек-номер не найден. Проверьте номер или свяжитесь с менеджером."));
    }
}
