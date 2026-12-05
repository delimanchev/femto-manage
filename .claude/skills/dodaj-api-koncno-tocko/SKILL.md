---
name: dodaj-api-koncno-tocko
description: Postopek za dodajanje nove REST končne točke ali CRUD sklopa v backend FemtoManage (kontroler z record Input, storitev, entiteta, repozitorij, Flyway migracija, MockMvc test). Uporabi, kadar naloga zahteva nov ali spremenjen API pod /api/..., novo tabelo ali novo operacijo nad podatki uporabnika.
---

# Dodajanje API končne točke

Koren paketov: `backend-fm/src/main/java/si/um/feri/riris/backendfm`. Vzorec za posnemanje: sklop krajev (`api/place/PlaceController.java`, `engine/place/PlaceService.java`, `persistence/place/`, test `api/place/PlaceTests.java`).

## 1. Podatki (samo če je potrebna nova tabela ali stolpec)

1. Preveri `docs/03-podatkovni-model.md` in obstoječe migracije v `src/main/resources/db/migration/`.
2. Dodaj **novo** migracijo `common/V<naslednja številka>__kratek_opis.sql`. Obstoječih nikoli ne spreminjaj. Tipi: `UUID` ključi, `VARCHAR(n)`, `TIMESTAMP WITH TIME ZONE`, omejitve `CHECK` za pravila, ki jih mora varovati tudi baza.
3. Za novo tabelo dodaj `postgresql/V<naslednja>__protect_<tabela>_from_data_api.sql`:
   ```sql
   ALTER TABLE <tabela> ENABLE ROW LEVEL SECURITY;
   REVOKE ALL ON <tabela> FROM anon, authenticated, PUBLIC;
   ```
4. Entiteta v `persistence/<entiteta>/` (javna polja kot pri `Place`), repozitorij z metodami, ki vedno filtrirajo po `userId`, npr. `findByIdAndUserId(...)`.

Urejanje mape migracij zahteva potrditev uporabnika (`.claude/settings.json`) – v sporočilu povej, zakaj je migracija potrebna.

## 2. Storitev – `engine/<sklop>/<Ime>Service.java`

- `@Service`, odvisnosti prek konstruktorja, pisanje v `@Transactional`.
- Vsaka metoda prejme `UUID owner`. Tuj ali neobstoječ vir: `throw new ResponseStatusException(HttpStatus.NOT_FOUND, "<Vir> ne obstaja.")`.
- Poslovna pravila, ki jih Jakarta validacija ne pokrije (enoličnost, stanje), kot `BAD_REQUEST` ali `CONFLICT` s slovenskim sporočilom.
- Brisanje, ki ne sme izgubiti zgodovine, je mehko (`deleted = true`), kot pri krajih.

## 3. Kontroler – `api/<sklop>/<Ime>Controller.java`

- `@RestController @RequestMapping("/api/<vir-v-mnozini>")`.
- Vhod kot gnezden `public record Input(...)` z `@NotBlank`, `@Size`, `@Positive` … in slovenskimi `message`.
- Lastnik: `users.findByEmail(auth.getName()).orElseThrow().getId()`.
- Statusi: `POST` → `201` (`@ResponseStatus(CREATED)`), `DELETE` → `204`, validacija → `400` (oblika napake iz `api/error/ApiExceptionHandler`, polja v `$.fields.<ime>`).
- Varnost (`config/SecurityConfig`) že zahteva prijavo za `/api/**` in CSRF za spreminjanje. Skrbniške poti preveri z vlogo.

## 4. Test – `src/test/java/.../api/<sklop>/<Ime>Tests.java`

```java
@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("test")
class <Ime>Tests {
    @Autowired MockMvc mvc;
    @Autowired UserRepository users;
    String account() {
        String email = UUID.randomUUID() + "@example.com";
        users.save(new User(email, "hash", User.Role.USER)); return email;
    }
    @Test void ... throws Exception { ... }
}
```

Obvezno pokrij:
1. neprijavljen klic → `401`,
2. neveljaven vhod → `400` in `jsonPath("$.fields.<polje>").exists()`,
3. uspešno ustvarjanje, branje, posodobitev, brisanje,
4. drug uporabnik (`account()`) dobi `404` pri GET/PUT/DELETE tujega vira,
5. robne primere iz meril sprejemljivosti zgodbe.

Spreminjajoče zahteve vedno z `.with(user(email)).with(csrf())`.

## 5. Frontend dostop

HTTP funkcije dodaj v `frontend-fm/src/api/<sklop>.ts`. Uporabi obstoječo `request<T>(path, body?, method?)` iz `src/api/activities.ts`: pridobi CSRF žeton iz `/api/auth/csrf`, pošlje `credentials: 'same-origin'` in napake pretvori v `JournalError` s `fields`. Ne piši novega `fetch` ovoja. Tipe odgovorov izvozi iz iste API datoteke.

## 6. Preverjanje in dokumentacija

```sh
cd backend-fm && bash ./mvnw -B org.apache.maven.plugins:maven-checkstyle-plugin:3.6.0:check -Dcheckstyle.config.location=config/checkstyle.xml && bash ./mvnw test
```

Novo pot opiši v navodilih funkcionalnosti v `docs/` (metoda, pot, telo, odgovori) in posodobi tabelo paketov v `backend-fm/README.md`, če je nastal nov sklop.
