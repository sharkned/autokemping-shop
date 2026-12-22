package ru.autokemping.shop.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import ru.autokemping.shop.domain.Product;
import ru.autokemping.shop.domain.QuoteRequest;
import ru.autokemping.shop.domain.QuoteStatus;
import ru.autokemping.shop.exception.NotFoundException;
import ru.autokemping.shop.repository.ProductRepository;
import ru.autokemping.shop.repository.QuoteRequestRepository;
import ru.autokemping.shop.web.dto.QuoteForm;

import java.time.Instant;

@Service
public class QuoteService {

    private final QuoteRequestRepository quotes;
    private final ProductRepository products;
    private final NotificationService notifications;

    public QuoteService(QuoteRequestRepository quotes, ProductRepository products,
                        NotificationService notifications) {
        this.quotes = quotes;
        this.products = products;
        this.notifications = notifications;
    }

    @Transactional
    public QuoteRequest submit(QuoteForm form) {
        QuoteRequest quote = new QuoteRequest();
        quote.setName(form.getName().trim());
        quote.setPhone(form.getPhone().trim());
        quote.setQuantity(Math.max(1, form.getQuantity()));
        quote.setComment(form.getComment() == null || form.getComment().isBlank()
                ? null : form.getComment().trim());

        String productName = form.getProductName() == null ? null : form.getProductName().trim();
        if (form.getProductId() != null) {
            Product product = products.findById(form.getProductId()).orElse(null);
            if (product != null) {
                quote.setProduct(product);
                if (productName == null || productName.isBlank()) {
                    productName = product.getName();
                }
            }
        }
        quote.setProductName(productName == null || productName.isBlank()
                ? "Подбор снаряжения" : productName);

        QuoteRequest saved = quotes.save(quote);
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    notifications.notifyNewQuote(saved);
                }
            });
        } else {
            notifications.notifyNewQuote(saved);
        }
        return saved;
    }

    @Transactional
    public void updateStatus(Long id, QuoteStatus status) {
        QuoteRequest quote = quotes.findById(id)
                .orElseThrow(() -> new NotFoundException("Заявка не найдена"));
        quote.setStatus(status);
        quote.setProcessedAt(status == QuoteStatus.NEW ? null : Instant.now());
        quotes.save(quote);
    }
}
