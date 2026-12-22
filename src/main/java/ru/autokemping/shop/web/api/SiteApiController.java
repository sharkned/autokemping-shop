package ru.autokemping.shop.web.api;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.autokemping.shop.config.AppProperties;
import ru.autokemping.shop.service.CatalogService;
import ru.autokemping.shop.web.api.ApiModels.CategoryDto;
import ru.autokemping.shop.web.api.ApiModels.SiteInfo;

@RestController
@RequestMapping("/api/site")
public class SiteApiController {

    private final AppProperties properties;
    private final CatalogService catalog;

    public SiteApiController(AppProperties properties, CatalogService catalog) {
        this.properties = properties;
        this.catalog = catalog;
    }

    @GetMapping
    public SiteInfo info() {
        AppProperties.Contacts c = properties.getContacts();
        return new SiteInfo(c.getBrand(), c.getTagline(), c.getCity(), c.getPhone(), c.getPhoneHref(),
                c.getEmail(), c.getAddress(), c.getWorkHours(), c.getWhatsapp(), c.getTelegram(),
                c.getMax(), ru.autokemping.shop.util.Money.rub(properties.getDelivery().getFreeFrom()),
                catalog.categories().stream()
                        .map(cat -> new CategoryDto(cat.getId(), cat.getSlug(), cat.getName(), cat.getDescription()))
                        .toList());
    }
}
