# Tehnični načrt: lastne kategorije in dnevni cilji

Specifikacija: [spec.md](spec.md) · Zgodba: US-16 · Stanje: potrjeno, vključno z migracijo V10

## Obstoječe stanje

- Tabela `category` (`V3__create_activity_journal.sql`): `id`, `code` (NOT NULL UNIQUE), `name`, `active`. Vse kategorije so skupne. RLS je v PostgreSQL že vklopljen (`V4`).
- `CategoryRepository.findByActiveTrueOrderByName()` vrne **vse** aktivne kategorije. Uporabljajo ga:
  - `ActivityController.categories()` (`GET /api/categories`),
  - `ActivityService` (validacija `categoryId` prek `findById(...).filter(active)`),
  - `DailyJournalService` (seštevki po kategorijah),
  - `ContextSuggestionService` in `TextActivityDraftService`.
- Frontend: zaslon ciljev je vzorec v `WorkspaceScreen.tsx` (konstanta `cats`, tip `Category` kot terka v `types.ts`). Isti vzorec hrani radar `home/DailyBalance.tsx`.

**Glavno tveganje:** ko bodo lastne kategorije v isti tabeli, bi vsak obstoječi klic `findByActiveTrueOrderByName()` razkril kategorije drugih uporabnikov. Vse klice je treba zamenjati s poizvedbo, omejeno na uporabnika.

## Arhitekturna odločitev (nov ADR 012)

Kako shraniti lastne kategorije, da jih aktivnosti še naprej referencirajo prek `activity.category_id`?

| Možnost | Za | Proti |
|---|---|---|
| **A. Razširitev tabele `category`** z `user_id` (NULL = skupna) in `daily_goal_minutes` | obstoječi FK `activity.category_id`, dnevni pregled in posnetki delujejo brez sprememb; ena poizvedba za izbiro | `code` je obvezen in enoličen, zato lastne kategorije dobijo generirano kodo; vse poizvedbe morajo filtrirati lastnika |
| B. Nova tabela `user_category` | jasna ločitev | aktivnost bi potrebovala dva izbirna FK ali polimorfno referenco; spremembe v vseh poročilih |
| C. Tabela ciljev `category_goal` nad skupnimi kategorijami | cilji tudi za skupne kategorije | ne izpolni zahteve »doda lastno kategorijo« |

**Predlog: A.** Zapisana bo kot `docs/adr/012-ADR-lastne-kategorije-v-tabeli-category.md` (skill `pisanje-adr`), z oznako `Dopolnjuje` za ADR 002.

## Spremembe po plasteh

### Podatkovna baza

Nova migracija `common/V10__own_categories_and_goals.sql`:

```sql
ALTER TABLE category ADD COLUMN user_id UUID REFERENCES app_user(id);
ALTER TABLE category ADD COLUMN daily_goal_minutes INTEGER;
ALTER TABLE category ADD CONSTRAINT category_goal_range
    CHECK (daily_goal_minutes IS NULL OR daily_goal_minutes BETWEEN 1 AND 1440);
ALTER TABLE category ADD CONSTRAINT category_own_goal
    CHECK (user_id IS NULL OR daily_goal_minutes IS NOT NULL);
CREATE INDEX category_owner ON category(user_id);
```

Lastna kategorija dobi kodo `OWN-<uuid>` (enoličnost ostane). Za PostgreSQL ni potrebna nova RLS migracija, ker je `category` že zaščitena. Migracija velja za H2 (testi) in PostgreSQL.

### Backend

| Datoteka | Sprememba |
|---|---|
| `persistence/category/Category.java` | polji `userId` (`@JsonIgnore`) in `dailyGoalMinutes`; izpeljano polje `own` v JSON |
| `persistence/category/CategoryRepository.java` | `findAccessible(owner)` (aktivne skupne + aktivne lastne, po imenu), `findByUserIdAndActiveTrueOrderByName`, `findByIdAndUserIdAndActiveTrue`, `findSharedActive()` |
| `engine/category/OwnCategoryService.java` (nov) | `list`, `create`, `update`, `delete` (mehko: `active = false`); tuj ali izbrisan vir → `404` |
| `api/category/OwnCategoryController.java` (nov) | `/api/own-categories`, `record Input(@NotBlank @Size(max=100) name, @NotNull @Min(1) @Max(1440) Integer dailyGoalMinutes)` |
| `api/activity/ActivityController.java` | `GET /api/categories` → `findAccessible(owner)` |
| `engine/activity/ActivityService.java` | validacija: kategorija mora biti v `findAccessible(owner)`; nespremenjena kategorija pri urejanju ostane dovoljena |
| `engine/activity/DailyJournalService.java` | seštevki po `findAccessible(owner)` |
| `ContextSuggestionService`, `TextActivityDraftService` | `findSharedActive()`, s čimer ostane obstoječe vedenje (izven obsega) |

### API

| Metoda | Pot | Telo | Odgovor |
|---|---|---|---|
| GET | `/api/own-categories` | – | `200` seznam `{id, name, dailyGoalMinutes}` |
| POST | `/api/own-categories` | `{name, dailyGoalMinutes}` | `201` ustvarjena kategorija · `400` `fields.name`/`fields.dailyGoalMinutes` |
| PUT | `/api/own-categories/{id}` | `{name, dailyGoalMinutes}` | `200` · `400` · `404` tuja/izbrisana/skupna |
| DELETE | `/api/own-categories/{id}` | – | `204` · `404` |
| GET | `/api/categories` (spremenjeno) | – | skupne + lastne aktivne, z `own` in `dailyGoalMinutes` |

Vse poti zahtevajo prijavo (`401`), spreminjajoče še CSRF (obstoječa `SecurityConfig`).

### Frontend

| Datoteka | Sprememba |
|---|---|
| `src/api/categories.ts` (nov) | `getOwnCategories`, `createOwnCategory`, `updateOwnCategory`, `deleteOwnCategory` prek obstoječe `request<T>` |
| `src/components/goals/GoalsScreen.tsx` (nov) | vrhnja komponenta zaslona: nalaganje kategorij in današnjega `getDailyJournal`, stanje obrazca, napake |
| `src/components/goals/useOwnCategories.ts` (nov) | hook: seznam, `save`, `remove`, ponovno nalaganje |
| `src/components/goals/category-list/CategoryGoalList.tsx`, `CategoryGoalItem.tsx` | seznam z imenom, ciljem, doseženimi minutami in vrstico napredka; gumba »Uredi« in »Izbriši« |
| `src/components/goals/CategoryGoalForm.tsx` | obrazec ime + cilj (min), napake polj iz API-ja |
| `src/WorkspaceScreen.tsx` | blok `screen === 'goals'` zamenja `<GoalsScreen onChanged={...} />`, ki po spremembi osveži `categoryOptions` za vnos aktivnosti; odstrani vzorčni modal `goal` |
| `src/api/activities.ts` | `CategoryOption` dobi `own?` in `dailyGoalMinutes?` |

Radar na domačem zaslonu (`DailyBalance`, konstanta `cats`) ostane nespremenjen do US-17.

## Povezava zahtev in sprememb

| Zahteva | Sprememba |
|---|---|
| FR-1, FR-3, AC-1, AC-2 | `OwnCategoryController.Input` validacija, `OwnCategoryService.create/update`, `CategoryGoalForm` |
| FR-2 | `GET /api/own-categories`, `CategoryGoalList` |
| FR-4, AC-3 | mehko brisanje, `findAccessible` brez neaktivnih, ime v `ActivityService`/`DailyJournalService` prek `findAllById` |
| FR-5, AC-4 | `GET /api/categories` → `findAccessible(owner)` |
| FR-6 | `ActivityService` validacija prek `findAccessible(owner)` |
| FR-7 | `DailyJournalService` seštevki |
| FR-8, AC-4, AC-6 | repozitorij filtrira po `userId`; skupna kategorija ni najdena → `404` |
| FR-9, AC-2 | `GoalsScreen` združi `dailyGoalMinutes` in `DailyJournal.totals` |
| AC-5 | obstoječa varnost, preverjena v testu |

## Testna strategija

**Backend** (`api/category/OwnCategoryTests.java`, MockMvc, po skillu `dodaj-api-koncno-tocko`):

1. `401` brez prijave, zavrnjen POST brez CSRF,
2. `400` za prazno ime, cilj 0, cilj 1441, manjkajoč cilj,
3. CRUD z obrezanim imenom in seznamom po imenu,
4. drug uporabnik: `404` pri PUT/DELETE, kategorije ni v njegovem `/api/categories` ali `/api/own-categories`,
5. skupna kategorija prek `/api/own-categories/{id}` → `404`,
6. aktivnost z lastno kategorijo `201`; s tujo ali izbrisano `400` (`fields.categoryId`); po izbrisu obstoječa aktivnost ostane in dnevni pregled prikaže ime,
7. dnevni pregled vsebuje seštevek lastne kategorije.

Obstoječi testi aktivnosti, dnevnega pregleda in deljenja morajo ostati zeleni (regresija zaradi zamenjave poizvedb).

**Frontend:** Playwright `tests/goals.spec.ts` z izoliranim backendom: dodaj kategorijo (napaka pri praznem imenu), uredi cilj, kategorija je v izbiri pri novi aktivnosti, izbriši. `ui-fixes.spec.ts` (naslov »Cilji & kategorije.«) mora ostati zelen.

Ročno preverjanje toka v brskalniku s Playwright MCP.

## Tveganja in odločitve

- **Uhajanje tujih kategorij** zaradi starih poizvedb → odstranim `findByActiveTrueOrderByName()`, da prevajalnik najde vse klice. Test 4 to preveri.
- **Nova migracija** zahteva potrditev uporabnika po `AGENTS.md`. Ta načrt jo predlaga izrecno.
- **Cilji skupnih kategorij** niso del te zgodbe. Če jih želiš, je potrebna možnost C kot dodatek (nov spec).
