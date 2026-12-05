package si.um.feri.riris.backendfm.api.category;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import si.um.feri.riris.backendfm.engine.category.OwnCategoryService;
import si.um.feri.riris.backendfm.persistence.category.Category;
import si.um.feri.riris.backendfm.persistence.user.UserRepository;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/own-categories")
public class OwnCategoryController {
    public record Input(
            @NotBlank(message = "Ime je obvezno.") @Size(max = 100, message = "Ime ima največ 100 znakov.") String name,
            @NotNull(message = "Dnevni cilj je obvezen.")
            @Min(value = 1, message = "Dnevni cilj mora biti vsaj 1 minuta.")
            @Max(value = 1440, message = "Dnevni cilj je lahko največ 1440 minut.") Integer dailyGoalMinutes) {}

    private final OwnCategoryService service;
    private final UserRepository users;

    public OwnCategoryController(OwnCategoryService service, UserRepository users) {
        this.service = service;
        this.users = users;
    }

    private UUID owner(Authentication auth) {
        return users.findByEmail(auth.getName()).orElseThrow().getId();
    }

    @GetMapping
    public List<Category> list(Authentication auth) {
        return service.list(owner(auth));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Category create(@Valid @RequestBody Input input, Authentication auth) {
        return service.save(null, owner(auth), input);
    }

    @PutMapping("/{id}")
    public Category update(@PathVariable UUID id, @Valid @RequestBody Input input, Authentication auth) {
        return service.save(id, owner(auth), input);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id, Authentication auth) {
        service.delete(id, owner(auth));
    }
}
