package ru.autokemping.shop.web.admin;

import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;
import ru.autokemping.shop.domain.OrderStatus;
import ru.autokemping.shop.domain.QuoteStatus;
import ru.autokemping.shop.repository.CustomerOrderRepository;
import ru.autokemping.shop.repository.QuoteRequestRepository;

/**
 * Счётчики новых заказов и заявок для бокового меню админки.
 * Действует только на контроллеры пакета web.admin.
 */
@ControllerAdvice(basePackages = "ru.autokemping.shop.web.admin")
public class AdminModelAttributes {

    private final CustomerOrderRepository orders;
    private final QuoteRequestRepository quotes;

    public AdminModelAttributes(CustomerOrderRepository orders, QuoteRequestRepository quotes) {
        this.orders = orders;
        this.quotes = quotes;
    }

    @ModelAttribute("adminNewOrders")
    public long newOrders() {
        return orders.countByStatus(OrderStatus.NEW);
    }

    @ModelAttribute("adminNewQuotes")
    public long newQuotes() {
        return quotes.countByStatus(QuoteStatus.NEW);
    }
}
