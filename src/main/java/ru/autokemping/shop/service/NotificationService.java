package ru.autokemping.shop.service;

import ru.autokemping.shop.domain.CustomerOrder;
import ru.autokemping.shop.domain.QuoteRequest;

public interface NotificationService {

    void notifyNewOrder(CustomerOrder order);

    void notifyNewQuote(QuoteRequest quote);
}
