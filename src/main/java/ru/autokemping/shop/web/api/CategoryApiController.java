package ru.autokemping.shop.web.api;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.autokemping.shop.service.CatalogService;
import ru.autokemping.shop.web.api.ApiModels.CategoryDto;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryApiController {

    private final CatalogService catalog;

    public CategoryApiController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping
    public List<CategoryDto> list() {
        return catalog.categories().stream()
                .map(c -> new CategoryDto(c.getId(), c.getSlug(), c.getName(), c.getDescription()))
                .toList();
    }
}
