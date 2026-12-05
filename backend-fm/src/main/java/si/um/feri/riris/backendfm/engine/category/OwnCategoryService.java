package si.um.feri.riris.backendfm.engine.category;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import si.um.feri.riris.backendfm.api.category.OwnCategoryController;
import si.um.feri.riris.backendfm.persistence.category.Category;
import si.um.feri.riris.backendfm.persistence.category.CategoryRepository;

import java.util.List;
import java.util.UUID;

@Service
public class OwnCategoryService {
    private final CategoryRepository categories;

    public OwnCategoryService(CategoryRepository categories) {
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public List<Category> list(UUID owner) {
        return categories.findByUserIdAndActiveTrueOrderByName(owner);
    }

    @Transactional
    public Category save(UUID id, UUID owner, OwnCategoryController.Input input) {
        Category category = id == null ? newCategory(owner) : owned(id, owner);
        category.name = input.name().trim();
        category.dailyGoalMinutes = input.dailyGoalMinutes();
        return categories.saveAndFlush(category);
    }

    // Soft delete keeps the category referenced by past activities and shared summaries.
    @Transactional
    public void delete(UUID id, UUID owner) {
        Category category = owned(id, owner);
        category.active = false;
        categories.save(category);
    }

    private Category owned(UUID id, UUID owner) {
        return categories.findByIdAndUserIdAndActiveTrue(id, owner)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Kategorija ne obstaja."));
    }

    private Category newCategory(UUID owner) {
        Category category = new Category();
        category.id = UUID.randomUUID();
        category.code = "OWN-" + category.id;
        category.userId = owner;
        category.active = true;
        return category;
    }
}
