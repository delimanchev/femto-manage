package si.um.feri.riris.backendfm.persistence.category;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CategoryRepository extends JpaRepository<Category, UUID> {
    /** Active shared categories and the owner's active own categories; never other users' categories. */
    @Query("select c from Category c where c.active = true and (c.userId is null or c.userId = :owner) order by c.name")
    List<Category> findAccessible(@Param("owner") UUID owner);

    @Query("select c from Category c where c.active = true and c.userId is null order by c.name")
    List<Category> findSharedActive();

    List<Category> findByUserIdAndActiveTrueOrderByName(UUID userId);

    Optional<Category> findByIdAndUserIdAndActiveTrue(UUID id, UUID userId);
}
