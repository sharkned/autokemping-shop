package ru.autokemping.shop.service.delivery;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import ru.autokemping.shop.config.AppProperties;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

/**
 * Интеграция с калькулятором СДЭК (API v2).
 * Без account/secure-password провайдер честно сообщает, что расчёт недоступен,
 * и checkout использует самовывоз или Почту России.
 */
@Component
public class CdekDeliveryProvider implements DeliveryProvider {

    private static final Logger log = LoggerFactory.getLogger(CdekDeliveryProvider.class);
    private static final String BASE_URL = "https://api.cdek.ru";

    private final AppProperties properties;
    private final RestClient http;

    public CdekDeliveryProvider(AppProperties properties, RestClient.Builder builder) {
        this.properties = properties;
        this.http = builder.baseUrl(BASE_URL).build();
    }

    @Override
    public String id() { return "cdek"; }

    @Override
    public String title() { return "СДЭК"; }

    @Override
    public String description() { return "Пункты выдачи и постаматы по России, расчёт по тарифу API v2."; }

    @Override
    public boolean requiresAddress() { return true; }

    @Override
    public DeliveryQuote quote(DeliveryRequest request) {
        AppProperties.Cdek cfg = properties.getDelivery().getCdek();
        if (!cfg.isConfigured()) {
            return DeliveryQuote.unavailable(id(), title(),
                    "Интеграция не настроена: задайте CDEK_ACCOUNT и CDEK_SECURE_PASSWORD.");
        }
        if (request.city() == null || request.city().isBlank()) {
            return DeliveryQuote.unavailable(id(), title(), "Укажите город получателя.");
        }
        try {
            String token = fetchToken(cfg);
            int weightGrams = Math.max(1, request.weightKg()) * 1000;
            Map<String, Object> body = Map.of(
                    "type", 1,
                    "date", OffsetDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ssxx")),
                    "currency", 1,
                    "tariff_code", cfg.getTariffCode(),
                    "from_location", Map.of("code", cfg.getFromCityCode()),
                    "to_location", Map.of("city", request.city()),
                    "packages", List.of(Map.of(
                            "weight", weightGrams,
                            "length", 40, "width", 30, "height", 30))
            );
            @SuppressWarnings("unchecked")
            Map<String, Object> response = http.post()
                    .uri("/v2/calculator/tariff")
                    .header("Authorization", "Bearer " + token)
                    .body(body)
                    .retrieve()
                    .body(Map.class);
            if (response == null || response.get("total_sum") == null) {
                return DeliveryQuote.unavailable(id(), title(), "СДЭК не вернул стоимость для этого направления.");
            }
            BigDecimal price = new BigDecimal(response.get("total_sum").toString()).setScale(0, RoundingMode.HALF_UP);
            String eta = response.get("period_min") + "–" + response.get("period_max") + " дней";
            return new DeliveryQuote(id(), title(), true, price, eta, "Расчёт по тарифу СДЭК");
        } catch (Exception e) {
            log.warn("CDEK quote failed: {}", e.getMessage());
            return DeliveryQuote.unavailable(id(), title(),
                    "СДЭК временно недоступен. Выберите другой способ или оставьте заявку.");
        }
    }

    private String fetchToken(AppProperties.Cdek cfg) {
        @SuppressWarnings("unchecked")
        Map<String, Object> token = http.post()
                .uri(uri -> uri.path("/v2/oauth/token")
                        .queryParam("grant_type", "client_credentials")
                        .queryParam("client_id", cfg.getAccount())
                        .queryParam("client_secret", cfg.getSecurePassword())
                        .build())
                .retrieve()
                .body(Map.class);
        if (token == null || token.get("access_token") == null) {
            throw new IllegalStateException("CDEK: пустой ответ авторизации");
        }
        return token.get("access_token").toString();
    }
}
