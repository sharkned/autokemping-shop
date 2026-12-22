package ru.autokemping.shop.web.admin;

import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import ru.autokemping.shop.domain.Product;
import ru.autokemping.shop.exception.BusinessException;
import ru.autokemping.shop.service.CatalogFilter;
import ru.autokemping.shop.service.CatalogService;
import ru.autokemping.shop.web.dto.ProductForm;

@Controller
@RequestMapping("/admin/products")
public class AdminProductController {

    private final CatalogService catalog;

    public AdminProductController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping
    public String list(@RequestParam(required = false) String q,
                       @RequestParam(defaultValue = "0") int page,
                       Model model) {
        Page<Product> result = catalog.search(
                new CatalogFilter(q, null, null, null, false, "new", true), page, 12);
        model.addAttribute("result", result);
        model.addAttribute("products", result.getContent());
        model.addAttribute("q", q == null ? "" : q);
        return "admin/products";
    }

    @GetMapping("/new")
    public String createForm(Model model) {
        model.addAttribute("form", new ProductForm());
        model.addAttribute("categories", catalog.categories());
        model.addAttribute("editing", false);
        return "admin/product-form";
    }

    @PostMapping
    public String create(@Valid @ModelAttribute("form") ProductForm form, BindingResult binding,
                         Model model, RedirectAttributes redirect) {
        if (binding.hasErrors()) {
            return formView(model, false, null);
        }
        try {
            Product product = catalog.createProduct(form.toProduct(), form.getCategoryId(), form.getImage());
            redirect.addFlashAttribute("adminMessage", "Товар «" + product.getName() + "» создан");
            return "redirect:/admin/products";
        } catch (BusinessException e) {
            binding.reject("image", e.getMessage());
            return formView(model, false, null);
        }
    }

    @GetMapping("/{id}/edit")
    public String editForm(@PathVariable Long id, Model model) {
        Product product = catalog.getById(id);
        model.addAttribute("form", ProductForm.from(product));
        model.addAttribute("product", product);
        return formView(model, true, id);
    }

    @PostMapping("/{id}")
    public String update(@PathVariable Long id, @Valid @ModelAttribute("form") ProductForm form,
                         BindingResult binding, Model model, RedirectAttributes redirect) {
        if (binding.hasErrors()) {
            return formView(model, true, id);
        }
        try {
            Product product = catalog.updateProduct(id, form.toProduct(), form.getCategoryId(), form.getImage());
            redirect.addFlashAttribute("adminMessage", "Товар «" + product.getName() + "» обновлён");
            return "redirect:/admin/products";
        } catch (BusinessException e) {
            binding.reject("image", e.getMessage());
            return formView(model, true, id);
        }
    }

    @PostMapping("/{id}/delete")
    public String delete(@PathVariable Long id, RedirectAttributes redirect) {
        try {
            catalog.deleteProduct(id);
            redirect.addFlashAttribute("adminMessage", "Товар удалён (или снят с продажи, если есть в заказах)");
        } catch (BusinessException e) {
            redirect.addFlashAttribute("adminError", e.getMessage());
        }
        return "redirect:/admin/products";
    }

    private String formView(Model model, boolean editing, Long id) {
        model.addAttribute("categories", catalog.categories());
        model.addAttribute("editing", editing);
        if (editing && id != null) {
            model.addAttribute("product", catalog.getById(id));
        }
        return "admin/product-form";
    }
}
