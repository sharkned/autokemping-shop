package ru.autokemping.shop.web;

import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import ru.autokemping.shop.domain.Product;
import ru.autokemping.shop.exception.NotFoundException;
import ru.autokemping.shop.service.CatalogService;
import ru.autokemping.shop.service.QuoteService;
import ru.autokemping.shop.web.dto.QuoteForm;

@Controller
public class QuoteController {

    private final QuoteService quotes;
    private final CatalogService catalog;

    public QuoteController(QuoteService quotes, CatalogService catalog) {
        this.quotes = quotes;
        this.catalog = catalog;
    }

    @GetMapping("/quote")
    public String quote(@RequestParam(required = false) Long product,
                        @RequestParam(required = false) String comment,
                        Model model) {
        if (!model.containsAttribute("form")) {
            QuoteForm form = new QuoteForm();
            if (product != null) {
                try {
                    Product found = catalog.getById(product);
                    form.setProductId(found.getId());
                    form.setProductName(found.getName());
                } catch (NotFoundException ignored) {
                    // товар удалили — форма просто откроется без предвыбора
                }
            }
            if (comment != null && !comment.isBlank()) {
                String text = comment.strip();
                form.setComment(text.length() > 1000 ? text.substring(0, 1000) : text);
            }
            model.addAttribute("form", form);
        }
        model.addAttribute("products", catalog.allActive());
        return "quote";
    }

    @PostMapping("/quote")
    public String submit(@Valid @ModelAttribute("form") QuoteForm form,
                         BindingResult binding, Model model, RedirectAttributes redirect) {
        if (binding.hasErrors()) {
            model.addAttribute("products", catalog.allActive());
            return "quote";
        }
        quotes.submit(form);
        redirect.addFlashAttribute("quoteSent", true);
        return "redirect:/quote";
    }
}
