package ru.autokemping.shop.web.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import ru.autokemping.shop.domain.Category;

public class CategoryForm {

    @NotBlank(message = "Укажите название категории")
    @Size(max = 120, message = "Название не длиннее 120 символов")
    private String name;

    @Size(max = 90, message = "Адрес не длиннее 90 символов")
    private String slug;

    @Size(max = 600, message = "Описание не длиннее 600 символов")
    private String description;

    private String icon = "tent";

    @Min(value = 0, message = "Порядок не может быть отрицательным")
    @Max(value = 9999, message = "Слишком большое значение порядка")
    private int sortOrder = 100;

    public static CategoryForm from(Category category) {
        CategoryForm form = new CategoryForm();
        form.setName(category.getName());
        form.setSlug(category.getSlug());
        form.setDescription(category.getDescription());
        form.setIcon(category.getIcon());
        form.setSortOrder(category.getSortOrder());
        return form;
    }

    public Category toCategory() {
        Category category = new Category();
        category.setName(name);
        category.setSlug(slug);
        category.setDescription(description);
        category.setIcon(icon);
        category.setSortOrder(sortOrder);
        return category;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
}
