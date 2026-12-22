package ru.autokemping.shop.service;

import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import ru.autokemping.shop.domain.Category;
import ru.autokemping.shop.domain.Product;
import ru.autokemping.shop.exception.BusinessException;
import ru.autokemping.shop.exception.NotFoundException;
import ru.autokemping.shop.repository.CategoryRepository;
import ru.autokemping.shop.repository.OrderItemRepository;
import ru.autokemping.shop.repository.ProductRepository;
import ru.autokemping.shop.util.Slugs;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class CatalogService {

    private final ProductRepository products;
    private final CategoryRepository categories;
    private final OrderItemRepository orderItems;
    private final StorageService storage;

    public CatalogService(ProductRepository products, CategoryRepository categories,
                          OrderItemRepository orderItems, StorageService storage) {
        this.products = products;
        this.categories = categories;
        this.orderItems = orderItems;
        this.storage = storage;
    }

    @Transactional(readOnly = true)
    public Page<Product> search(CatalogFilter filter, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 48);
        return products.findAll(specification(filter), PageRequest.of(safePage, safeSize, sortFor(filter.sort())));
    }

    @Transactional(readOnly = true)
    public List<Category> categories() {
        return categories.findAllByOrderBySortOrderAscNameAsc();
    }

    @Transactional(readOnly = true)
    public java.util.Optional<Category> categoryBySlug(String slug) {
        return categories.findBySlug(slug);
    }

    @Transactional(readOnly = true)
    public List<Product> featured() {
        return products.findTop8ByFeaturedTrueAndActiveTrueOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public Product getActiveBySlug(String slug) {
        return products.findBySlug(slug)
                .filter(Product::isActive)
                .orElseThrow(() -> new NotFoundException("Товар не найден: " + slug));
    }

    @Transactional(readOnly = true)
    public Product getById(Long id) {
        return products.findById(id).orElseThrow(() -> new NotFoundException("Товар не найден: " + id));
    }

    @Transactional(readOnly = true)
    public List<Product> related(Product product) {
        if (product.getCategory() == null) return List.of();
        return products.findTop4ByCategoryIdAndIdNotAndActiveTrueOrderByCreatedAtDesc(
                product.getCategory().getId(), product.getId());
    }

    @Transactional(readOnly = true)
    public List<Product> allActive() {
        return products.findByActiveTrueOrderByNameAsc();
    }

    @Transactional(readOnly = true)
    public long activeCount() {
        return products.countByActiveTrue();
    }

    @Transactional(readOnly = true)
    public long totalCount() {
        return products.count();
    }

    // ---------- Администрирование ----------

    @Transactional
    public Product createProduct(Product data, Long categoryId, MultipartFile image) {
        Product product = new Product();
        apply(product, data, categoryId, image, true);
        return products.save(product);
    }

    @Transactional
    public Product updateProduct(Long id, Product data, Long categoryId, MultipartFile image) {
        Product product = getById(id);
        apply(product, data, categoryId, image, false);
        return products.save(product);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = getById(id);
        if (orderItems.countByProductId(id) > 0) {
            product.setActive(false);
            products.save(product);
            return;
        }
        storage.delete(product.getImageUrl());
        for (String url : product.getGallery()) {
            storage.delete(url);
        }
        products.delete(product);
    }

    @Transactional
    public Category saveCategory(Long id, Category data) {
        Category category = id == null ? new Category()
                : categories.findById(id).orElseThrow(() -> new NotFoundException("Категория не найдена"));
        String slug = data.getSlug() == null || data.getSlug().isBlank()
                ? Slugs.slugify(data.getName()) : Slugs.slugify(data.getSlug());
        categories.findBySlug(slug).ifPresent(existing -> {
            if (!existing.getId().equals(category.getId())) {
                throw new BusinessException("Категория с адресом «" + slug + "» уже существует");
            }
        });
        category.setName(data.getName().trim());
        category.setSlug(slug);
        category.setDescription(data.getDescription());
        category.setIcon(data.getIcon() == null || data.getIcon().isBlank() ? "tent" : data.getIcon());
        category.setSortOrder(data.getSortOrder());
        return categories.save(category);
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = categories.findById(id).orElseThrow(() -> new NotFoundException("Категория не найдена"));
        if (products.countByCategoryId(id) > 0) {
            throw new BusinessException("Нельзя удалить категорию, пока в ней есть товары. Перенесите товары в другую категорию.");
        }
        categories.delete(category);
    }

    private void apply(Product product, Product data, Long categoryId, MultipartFile image, boolean isNew) {
        product.setName(data.getName().trim());
        String baseSlug = data.getSlug() == null || data.getSlug().isBlank()
                ? Slugs.slugify(data.getName()) : Slugs.slugify(data.getSlug());
        product.setSlug(uniqueSlug(baseSlug, product.getId()));
        product.setSku(data.getSku());
        product.setShortDescription(data.getShortDescription());
        product.setDescription(data.getDescription());
        product.setPrice(data.getPrice());
        product.setOldPrice(data.getOldPrice());
        product.setStock(data.getStock());
        product.setFeatured(data.isFeatured());
        product.setActive(data.isActive());
        if (categoryId != null) {
            product.setCategory(categories.findById(categoryId)
                    .orElseThrow(() -> new BusinessException("Выбранная категория не найдена")));
        } else {
            product.setCategory(null);
        }
        if (image != null && !image.isEmpty()) {
            String previous = product.getImageUrl();
            product.setImageUrl(storage.store(image));
            if (!isNew && previous != null && previous.startsWith("/uploads/")) {
                storage.delete(previous);
            }
        }
    }

    private String uniqueSlug(String base, Long currentId) {
        String slug = base;
        int suffix = 2;
        while (true) {
            var existing = products.findBySlug(slug);
            if (existing.isEmpty() || existing.get().getId().equals(currentId)) {
                return slug;
            }
            slug = base + "-" + suffix++;
        }
    }

    private Sort sortFor(String sort) {
        String key = sort == null ? "popular" : sort;
        return switch (key) {
            case "price_asc" -> Sort.by(Sort.Order.asc("price"), Sort.Order.asc("id"));
            case "price_desc" -> Sort.by(Sort.Order.desc("price"), Sort.Order.asc("id"));
            case "name" -> Sort.by(Sort.Order.asc("name"));
            case "new" -> Sort.by(Sort.Order.desc("createdAt"));
            default -> Sort.by(Sort.Order.desc("featured"), Sort.Order.desc("createdAt"));
        };
    }

    private Specification<Product> specification(CatalogFilter f) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (!f.includeInactive()) {
                predicates.add(cb.isTrue(root.get("active")));
            }
            if (f.q() != null && !f.q().isBlank()) {
                String like = "%" + f.q().trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), like),
                        cb.like(cb.lower(root.get("shortDescription")), like),
                        cb.like(cb.lower(root.get("sku")), like)
                ));
            }
            if (f.categoryId() != null) {
                predicates.add(cb.equal(root.get("category").get("id"), f.categoryId()));
            }
            if (f.minPrice() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), f.minPrice()));
            }
            if (f.maxPrice() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), f.maxPrice()));
            }
            if (f.inStock()) {
                predicates.add(cb.greaterThan(root.get("stock"), 0));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    @Transactional(readOnly = true)
    public Pageable pageable(int page, int size) {
        return PageRequest.of(Math.max(page, 0), size);
    }
}
