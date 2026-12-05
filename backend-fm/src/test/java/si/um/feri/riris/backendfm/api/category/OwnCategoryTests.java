package si.um.feri.riris.backendfm.api.category;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import si.um.feri.riris.backendfm.persistence.user.User;
import si.um.feri.riris.backendfm.persistence.user.UserRepository;

import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("test")
class OwnCategoryTests {
    static final String SHARED_WORK = "00000000-0000-0000-0000-000000000001";

    @Autowired MockMvc mvc;
    @Autowired UserRepository users;

    String account() {
        String email = UUID.randomUUID() + "@example.com";
        users.save(new User(email, "hash", User.Role.USER));
        return email;
    }

    String create(String email, String name, int goal) throws Exception {
        String body = mvc.perform(post("/api/own-categories").with(user(email)).with(csrf())
                        .contentType("application/json").content(input(name, goal)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.id");
    }

    static String input(String name, Object goal) {
        return "{\"name\":\"" + name + "\",\"dailyGoalMinutes\":" + goal + "}";
    }

    static String activity(String categoryId, String day) {
        return "{\"title\":\"Vaja\",\"startAt\":\"" + day + "T09:00:00Z\",\"endAt\":\"" + day + "T10:30:00Z\",\"categoryId\":\"" + categoryId + "\"}";
    }

    @Test void requiresLoginAndCsrf() throws Exception {
        mvc.perform(get("/api/own-categories")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/own-categories").with(csrf()).contentType("application/json").content(input("Šport", 60)))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/own-categories").with(user(account())).contentType("application/json").content(input("Šport", 60)))
                .andExpect(status().isForbidden());
    }

    @Test void rejectsInvalidNameAndGoal() throws Exception {
        String email = account();
        for (String body : new String[]{input("   ", 0), input("", 1441), "{\"name\":null}"}) {
            mvc.perform(post("/api/own-categories").with(user(email)).with(csrf()).contentType("application/json").content(body))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.fields.name").exists())
                    .andExpect(jsonPath("$.fields.dailyGoalMinutes").exists());
        }
        mvc.perform(post("/api/own-categories").with(user(email)).with(csrf()).contentType("application/json")
                        .content(input("x".repeat(101), 30)))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fields.name").exists());
        mvc.perform(get("/api/own-categories").with(user(email))).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test void createsListsUpdatesAndDeletes() throws Exception {
        String email = account();
        String music = create(email, "  Glasba ", 30);
        create(email, "Branje", 45);

        mvc.perform(get("/api/own-categories").with(user(email)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Branje", "Glasba")))
                .andExpect(jsonPath("$[1].dailyGoalMinutes").value(30))
                .andExpect(jsonPath("$[1].own").value(true))
                .andExpect(jsonPath("$[1].userId").doesNotExist());

        mvc.perform(put("/api/own-categories/" + music).with(user(email)).with(csrf())
                        .contentType("application/json").content(input("Kitara", 90)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Kitara"))
                .andExpect(jsonPath("$.dailyGoalMinutes").value(90));

        mvc.perform(delete("/api/own-categories/" + music).with(user(email)).with(csrf())).andExpect(status().isNoContent());
        mvc.perform(get("/api/own-categories").with(user(email))).andExpect(jsonPath("$[*].name", contains("Branje")));
        mvc.perform(delete("/api/own-categories/" + music).with(user(email)).with(csrf())).andExpect(status().isNotFound());
    }

    @Test void hidesCategoriesFromOtherUsersAndProtectsSharedOnes() throws Exception {
        String email = account(), other = account();
        String own = create(email, "Joga", 20);

        mvc.perform(put("/api/own-categories/" + own).with(user(other)).with(csrf())
                .contentType("application/json").content(input("Prevzem", 10))).andExpect(status().isNotFound());
        mvc.perform(delete("/api/own-categories/" + own).with(user(other)).with(csrf())).andExpect(status().isNotFound());
        mvc.perform(get("/api/own-categories").with(user(other))).andExpect(jsonPath("$", hasSize(0)));
        mvc.perform(get("/api/categories").with(user(other))).andExpect(jsonPath("$[*].id", not(hasItem(own))));
        mvc.perform(get("/api/categories").with(user(email)))
                .andExpect(jsonPath("$[*].id", hasItems(own, SHARED_WORK)));

        mvc.perform(put("/api/own-categories/" + SHARED_WORK).with(user(email)).with(csrf())
                .contentType("application/json").content(input("Delo", 60))).andExpect(status().isNotFound());
        mvc.perform(delete("/api/own-categories/" + SHARED_WORK).with(user(email)).with(csrf())).andExpect(status().isNotFound());
    }

    @Test void ownCategoryWorksForActivitiesAndDailyTotals() throws Exception {
        String email = account(), other = account();
        String own = create(email, "Plezanje", 60);

        mvc.perform(post("/api/activities").with(user(other)).with(csrf()).contentType("application/json")
                        .content(activity(own, "2026-11-20")))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fields.categoryId").exists());
        mvc.perform(post("/api/activities").with(user(email)).with(csrf()).contentType("application/json")
                .content(activity(own, "2026-11-20"))).andExpect(status().isCreated());

        mvc.perform(get("/api/journal/day").param("date", "2026-11-20").param("zone", "UTC").with(user(email)))
                .andExpect(jsonPath("$.totals[?(@.categoryId == '" + own + "')].minutes", contains(90)));

        mvc.perform(delete("/api/own-categories/" + own).with(user(email)).with(csrf())).andExpect(status().isNoContent());
        mvc.perform(post("/api/activities").with(user(email)).with(csrf()).contentType("application/json")
                        .content(activity(own, "2026-11-21")))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fields.categoryId").exists());
        mvc.perform(get("/api/categories").with(user(email))).andExpect(jsonPath("$[*].id", not(hasItem(own))));
        mvc.perform(get("/api/journal/day").param("date", "2026-11-20").param("zone", "UTC").with(user(email)))
                .andExpect(jsonPath("$.activities[0].categoryName").value("Plezanje"));
    }
}
