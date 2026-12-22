package ru.autokemping.shop.web.admin;

import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import ru.autokemping.shop.exception.BusinessException;
import ru.autokemping.shop.service.CatalogService;
import ru.autokemping.shop.web.dto.CategoryForm;

@Controller
@RequestMapping("/admin/categories")
public class AdminCategoryController {

    private final CatalogService catalog;

    public AdminCategoryController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping
    public String list(Model model) {
        model.addAttribute("categories", catalog.categories());
        if (!model.containsAttribute("form")) {
            model.addAttribute("form", new CategoryForm());
        }
        return "admin/categories";
    }

    @PostMapping
    public String create(@Valid @ModelAttribute("form") CategoryForm form, BindingResult binding,
                         Model model, RedirectAttributes redirect) {
        if (binding.hasErrors()) {
            model.addAttribute("categories", catalog.categories());
            return "admin/categories";
        }
        try {
            catalog.saveCategory(null, form.toCategory());
            redirect.addFlashAttribute("adminMessage", "Категория создана");
        } catch (BusinessException e) {
            redirect.addFlashAttribute("adminError", e.getMessage());
        }
        return "redirect:/admin/categories";
    }

    @PostMapping("/{id}")
    public String update(@PathVariable Long id, @RequestParam String name,
                         @RequestParam(required = false) String slug,
                         @RequestParam(required = false) String description,
                         @RequestParam(required = false) String icon,
                         @RequestParam(defaultValue = "100") int sortOrder,
                         RedirectAttributes redirect) {
        CategoryForm form = new CategoryForm();
        form.setName(name);
        form.setSlug(slug);
        form.setDescription(description);
        form.setIcon(icon);
        form.setSortOrder(sortOrder);
        try {
            catalog.saveCategory(id, form.toCategory());
            redirect.addFlashAttribute("adminMessage", "Категория обновлена");
        } catch (BusinessException e) {
            redirect.addFlashAttribute("adminError", e.getMessage());
        }
        return "redirect:/admin/categories";
    }

    @PostMapping("/{id}/delete")
    public String delete(@PathVariable Long id, RedirectAttributes redirect) {
        try {
            catalog.deleteCategory(id);
            redirect.addFlashAttribute("adminMessage", "Категория удалена");
        } catch (BusinessException e) {
            redirect.addFlashAttribute("adminError", e.getMessage());
        }
        return "redirect:/admin/categories";
    }
}
