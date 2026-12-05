# Naloge: lastne kategorije in dnevni cilji

Načrt: [plan.md](plan.md)

- [x] **T01 – ADR za shranjevanje lastnih kategorij**
  - Izid: `docs/adr/012-ADR-lastne-kategorije-v-tabeli-category.md`, vrstica v kazalu.
  - Datoteke: `docs/adr/`
  - Preverjanje: povezave v kazalu in ADR obstajajo.
- [x] **T02 – Migracija, entiteta in repozitorij**
  - Izid: `V10__own_categories_and_goals.sql`; `Category` z `userId`, `dailyGoalMinutes`, `own`; poizvedbe `findAccessible`, `findSharedActive`, lastniške poizvedbe; odstranjena `findByActiveTrueOrderByName`.
  - Datoteke: `db/migration/common/`, `persistence/category/`
  - Preverjanje: `./mvnw -B package -DskipTests` (prevajalnik pokaže vse stare klice, ki jih reši T03).
- [x] **T03 – Omejitev obstoječih poizvedb na uporabnika**
  - Izid: `GET /api/categories`, validacija aktivnosti in dnevni pregled uporabljajo `findAccessible(owner)`; predlogi in AI osnutki `findSharedActive()`.
  - Datoteke: `ActivityController`, `ActivityService`, `DailyJournalService`, `ContextSuggestionService`, `TextActivityDraftService`
  - Preverjanje: Checkstyle, `./mvnw test` (regresija obstoječih testov).
- [x] **T04 – API lastnih kategorij s testi**
  - Izid: `OwnCategoryService`, `OwnCategoryController` (`/api/own-categories`), `OwnCategoryTests` s testnimi primeri 1–7 iz načrta.
  - Datoteke: `engine/category/`, `api/category/`, `src/test/.../api/category/`
  - Preverjanje: Checkstyle, `./mvnw test`.
- [x] **T05 – Frontend API modul**
  - Izid: `src/api/categories.ts`; `CategoryOption` z `own` in `dailyGoalMinutes`.
  - Datoteke: `frontend-fm/src/api/`
  - Preverjanje: `npm run lint`, `npm run build`.
- [x] **T06 – Zaslon »Cilji & kategorije«**
  - Izid: `components/goals/` (zaslon, hook, seznam, postavka, obrazec) z današnjim napredkom; `WorkspaceScreen` uporablja `GoalsScreen` in osveži izbiro kategorij.
  - Datoteke: `frontend-fm/src/components/goals/`, `frontend-fm/src/WorkspaceScreen.tsx`, `frontend-fm/src/components/README.md`
  - Preverjanje: `npm run lint`, `npm run build`.
- [x] **T07 – Playwright test toka**
  - Izid: `tests/goals.spec.ts` (dodaj z napako, uredi, izbira pri aktivnosti, izbriši).
  - Datoteke: `frontend-fm/tests/`
  - Preverjanje: `npm run test:e2e:isolated`.
- [x] **T08 – Dokumentacija in ročno preverjanje** (ročni pregled s Playwright MCP 5. 12. 2026: dodajanje, urejanje, izbira pri aktivnosti in brisanje delujejo; konzola brez nepričakovanih napak)
  - Izid: navodila `docs/17-lastne-kategorije.md`, povezava v README, tabela paketov v `backend-fm/README.md`, posodobljen `docs/07-pregled-projekta.md`; ročni pregled toka s Playwright MCP.
  - Datoteke: `docs/`, `README.md`, `backend-fm/README.md`
  - Preverjanje: povezave obstajajo; tok deluje v brskalniku.
