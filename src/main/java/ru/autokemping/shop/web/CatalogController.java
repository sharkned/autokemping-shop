package ru.autokemping.shop.web;

import org.springframework.data.domain.Page;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import ru.autokemping.shop.domain.Category;
import ru.autokemping.shop.domain.Product;
import ru.autokemping.shop.service.CatalogFilter;
import ru.autokemping.shop.service.CatalogService;

import java.math.BigDecimal;

@Controller
public class CatalogController {

    private final CatalogService catalog;

    public CatalogController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/catalog")
    public String catalog(@RequestParam(required = false) String q,
                          @RequestParam(required = false) String category,
                          @RequestParam(required = false) BigDecimal minPrice,
                          @RequestParam(required = false) BigDecimal maxPrice,
                          @RequestParam(defaultValue = "false") boolean inStock,
                          @RequestParam(defaultValue = "popular") String sort,
                          @RequestParam(defaultValue = "0") int page,
                          Model model) {
        Category selected = null;
        if (category != null && !category.isBlank()) {
            selected = catalog.categoryBySlug(category).orElse(null);
        }
        Long categoryId = selected == null ? null : selected.getId();
        Page<Product> result = catalog.search(
                CatalogFilter.publicFilter(q, categoryId, minPrice, maxPrice, inStock, sort), page, 9);

        model.addAttribute("result", result);
        model.addAttribute("products", result.getContent());
        model.addAttribute("categories", catalog.categories());
        model.addAttribute("selectedCategory", selected);
        model.addAttribute("q", q == null ? "" : q);
        model.addAttribute("minPrice", minPrice);
        model.addAttribute("maxPrice", maxPrice);
        model.addAttribute("inStock", inStock);
        model.addAttribute("sort", sort);
        model.addAttribute("hasFilters", (q != null && !q.isBlank()) || categoryId != null
                || minPrice != null || maxPrice != null || inStock);
        return "catalog";
    }

    @GetMapping("/product/{slug}")
    public String product(@PathVariable String slug, Model model) {
        Product product = catalog.getActiveBySlug(slug);
        model.addAttribute("product", product);
        model.addAttribute("related", catalog.related(product));
        return "product";
    }
}
