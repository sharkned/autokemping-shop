package ru.autokemping.shop.web.api;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;
import ru.autokemping.shop.domain.Category;
import ru.autokemping.shop.domain.Product;
import ru.autokemping.shop.service.CatalogFilter;
import ru.autokemping.shop.service.CatalogService;
import ru.autokemping.shop.web.api.ApiModels.ProductCard;
import ru.autokemping.shop.web.api.ApiModels.ProductDetails;
import ru.autokemping.shop.web.api.ApiModels.ProductPage;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/products")
public class ProductApiController {

    private final CatalogService catalog;

    public ProductApiController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping
    public ProductPage list(@RequestParam(required = false) String q,
                            @RequestParam(required = false) String category,
                            @RequestParam(required = false) BigDecimal minPrice,
                            @RequestParam(required = false) BigDecimal maxPrice,
                            @RequestParam(defaultValue = "false") boolean inStock,
                            @RequestParam(defaultValue = "popular") String sort,
                            @RequestParam(defaultValue = "0") int page,
                            @RequestParam(defaultValue = "12") int size) {
        Category selected = category == null || category.isBlank()
                ? null : catalog.categoryBySlug(category).orElse(null);
        Page<Product> result = catalog.search(CatalogFilter.publicFilter(
                q, selected == null ? null : selected.getId(), minPrice, maxPrice, inStock, sort), page, size);
        return new ProductPage(result.getContent().stream().map(ProductCard::of).toList(),
                result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @GetMapping("/{slug}")
    public ProductDetails details(@PathVariable String slug) {
        return ProductDetails.of(catalog.getActiveBySlug(slug));
    }
}
