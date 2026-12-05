package si.um.feri.riris.backendfm.persistence.category;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.UUID;

/** Shared category when {@code userId} is null, otherwise a user's own category with a daily goal (ADR 012). */
@Entity
public class Category {
    @Id public UUID id;
    public String code;
    public String name;
    public boolean active;
    @JsonIgnore public UUID userId;
    public Integer dailyGoalMinutes;

    public boolean isOwn() {
        return userId != null;
    }
}
