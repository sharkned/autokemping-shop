package ru.autokemping.shop.web.api;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import ru.autokemping.shop.domain.QuoteRequest;
import ru.autokemping.shop.service.QuoteService;
import ru.autokemping.shop.web.api.ApiModels.QuoteCreated;
import ru.autokemping.shop.web.dto.QuoteForm;

@RestController
@RequestMapping("/api/quotes")
public class QuoteApiController {

    private final QuoteService quotes;

    public QuoteApiController(QuoteService quotes) {
        this.quotes = quotes;
    }

    @PostMapping
    public QuoteCreated create(@Valid @RequestBody QuoteForm form) {
        QuoteRequest quote = quotes.submit(form);
        return new QuoteCreated(quote.getId(), quote.getStatus().name(),
                "Заявка принята. Менеджер свяжется с вами в рабочее время.");
    }
}
