package ru.autokemping.shop.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import ru.autokemping.shop.config.AppProperties;
import ru.autokemping.shop.domain.CustomerOrder;
import ru.autokemping.shop.domain.OrderItem;
import ru.autokemping.shop.domain.QuoteRequest;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Уведомления менеджеру в Telegram. Если токен не задан, сообщения пишутся в лог —
 * заказ всё равно сохраняется, интеграция не блокирует оформление.
 */
@Service
public class TelegramNotificationService implements NotificationService {

    private static final Logger log = LoggerFactory.getLogger(TelegramNotificationService.class);
    private static final String API = "https://api.telegram.org";

    private final AppProperties properties;
    private final RestClient http;

    public TelegramNotificationService(AppProperties properties, RestClient.Builder builder) {
        this.properties = properties;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(5000);
        this.http = builder.baseUrl(API).requestFactory(factory).build();
    }

    @Override
    public void notifyNewOrder(CustomerOrder order) {
        StringBuilder text = new StringBuilder();
        text.append("<b>Новый заказ ").append(escape(order.getOrderNumber())).append("</b>\n");
        text.append("Клиент: ").append(escape(order.getCustomerName())).append(", ")
                .append(escape(order.getPhone())).append("\n");
        if (order.getEmail() != null && !order.getEmail().isBlank()) {
            text.append("E-mail: ").append(escape(order.getEmail())).append("\n");
        }
        text.append("Доставка: ").append(escape(order.getDeliveryTitle())).append("\n");
        if (order.getCity() != null && !order.getCity().isBlank()) {
            text.append("Город: ").append(escape(order.getCity())).append("\n");
        }
        if (order.getAddress() != null && !order.getAddress().isBlank()) {
            text.append("Адрес: ").append(escape(order.getAddress())).append("\n");
        }
        text.append("Состав:\n");
        for (OrderItem item : order.getItems()) {
            text.append("• ").append(escape(item.getProductName()))
                    .append(" × ").append(item.getQuantity())
                    .append(" — ").append(item.getLineTotalText()).append("\n");
        }
        text.append("Итого: <b>").append(order.getTotalText()).append("</b>");
        if (order.getComment() != null && !order.getComment().isBlank()) {
            text.append("\nКомментарий: ").append(escape(order.getComment()));
        }
        send(text.toString());
    }

    @Override
    public void notifyNewQuote(QuoteRequest quote) {
        String text = "<b>Заявка на расчёт</b>\n"
                + "Имя: " + escape(quote.getName()) + "\n"
                + "Телефон: " + escape(quote.getPhone()) + "\n"
                + "Товар: " + escape(quote.getProductName()) + "\n"
                + "Количество: " + quote.getQuantity()
                + (quote.getComment() == null || quote.getComment().isBlank()
                ? "" : "\nКомментарий: " + escape(quote.getComment()));
        send(text);
    }

    private void send(String text) {
        if (!properties.getTelegram().isConfigured()) {
            log.info("Telegram не настроен. Сообщение:\n{}", text.replaceAll("<[^>]+>", ""));
            return;
        }
        try {
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("chat_id", properties.getTelegram().getChatId());
            payload.put("text", text);
            payload.put("parse_mode", "HTML");
            payload.put("disable_web_page_preview", true);
            http.post()
                    .uri("/bot{token}/sendMessage", properties.getTelegram().getBotToken())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception e) {
            log.warn("Не удалось отправить уведомление в Telegram: {}", e.getMessage());
        }
    }

    private String escape(String value) {
        if (value == null) return "";
        return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
