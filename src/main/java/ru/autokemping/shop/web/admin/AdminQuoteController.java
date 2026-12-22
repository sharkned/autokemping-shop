package ru.autokemping.shop.web.admin;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import ru.autokemping.shop.domain.QuoteRequest;
import ru.autokemping.shop.domain.QuoteStatus;
import ru.autokemping.shop.repository.QuoteRequestRepository;
import ru.autokemping.shop.service.QuoteService;

@Controller
@RequestMapping("/admin/quotes")
public class AdminQuoteController {

    private final QuoteRequestRepository repository;
    private final QuoteService quotes;

    public AdminQuoteController(QuoteRequestRepository repository, QuoteService quotes) {
        this.repository = repository;
        this.quotes = quotes;
    }

    @GetMapping
    public String list(@RequestParam(required = false) QuoteStatus status,
                       @RequestParam(defaultValue = "0") int page,
                       Model model) {
        Page<QuoteRequest> result = status == null
                ? repository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, 20))
                : repository.findByStatusOrderByCreatedAtDesc(status, PageRequest.of(page, 20));
        model.addAttribute("result", result);
        model.addAttribute("quotes", result.getContent());
        model.addAttribute("status", status);
        model.addAttribute("statuses", QuoteStatus.values());
        return "admin/quotes";
    }

    @PostMapping("/{id}/status")
    public String updateStatus(@PathVariable Long id, @RequestParam QuoteStatus status,
                               RedirectAttributes redirect) {
        quotes.updateStatus(id, status);
        redirect.addFlashAttribute("adminMessage", "Статус заявки обновлён: " + status.getLabel());
        return "redirect:/admin/quotes";
    }
}
