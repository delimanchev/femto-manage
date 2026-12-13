# Navodila za agente – FemtoManage

Spletna aplikacija za beleženje porabe časa: Spring Boot backend, React frontend, PostgreSQL (Supabase). Z uporabnikom komuniciraj v slovenščini.

## Ukazi

Backend (iz `backend-fm/`, Java 21, Maven wrapper; `mvnw` v Gitu nima pravice za izvajanje, zato ga kliči z `bash`):

```sh
bash ./mvnw test                 # vsi testi (H2, profil test)
bash ./mvnw -B package -DskipTests   # gradnja JAR
bash ./mvnw -B org.apache.maven.plugins:maven-checkstyle-plugin:3.6.0:check -Dcheckstyle.config.location=config/checkstyle.xml   # lint
```

Frontend (iz `frontend-fm/`, Node 22):

```sh
npm ci                     # namestitev
npm run dev                # razvojni strežnik (Vite, proxy /api → localhost:8080)
npm run lint               # ESLint
npm run build              # TypeScript preverjanje + Vite gradnja
npm run test:e2e:isolated  # Playwright testi z izoliranim H2 backendom; skripta kliče ./mvnw, zato lokalno prej
                           # chmod +x ../backend-fm/mvnw in po testih chmod -x (CI to naredi sam)
```

Celotna aplikacija (iz korena): `docker compose up --build` → frontend <http://localhost:5173>, backend <http://localhost:8080>. Potrebuje `.env` s Supabase podatki (glej `.env.example`).

## Struktura

| Pot | Vsebina |
|---|---|
| `backend-fm/src/main/java/.../backendfm/api/<sklop>` | kontrolerji in DTO-ji (`record Input`), skupne napake v `api/error` |
| `.../engine/<sklop>` | storitve s poslovno logiko |
| `.../persistence/<entiteta>` | JPA entitete in repozitoriji |
| `.../config`, `.../bootstrap` | varnost (seja + CSRF), zagonska opravila |
| `backend-fm/src/main/resources/db/migration/common` | Flyway migracije za vse baze; `postgresql/` samo za PostgreSQL (RLS zaščita) |
| `backend-fm/src/test/java/...` | testi po paketih vstopnih točk (`api/<sklop>/*Tests.java`, MockMvc) |
| `frontend-fm/src/api/` | HTTP dostop do backenda |
| `frontend-fm/src/components/<zaslon>/` | komponente zaslonov; `ui/` osnovne komponente brez domenske logike |
| `frontend-fm/tests/` | Playwright testi (`*.spec.ts`) |
| `docs/` | specifikacija, podatkovni model, navodila funkcionalnosti, `adr/`, `specs/` |
| `.claude/skills/` | ponovljivi postopki za agenta |
| `mcp-server/` | MCP strežnik (TypeScript), ki agentu odpre API backenda; glej `mcp-server/README.md` |

Podrobneje: `backend-fm/README.md`, `frontend-fm/src/components/README.md`.

## Dokumentacija – kdaj jo prebrati

- **Pred vsako funkcionalnostjo:** uporabniško zgodbo v `docs/05-uporabniske-zgodbe.md` in podatkovni model `docs/03-podatkovni-model.md`.
- **Pred arhitekturno spremembo:** kazalo `docs/adr/README.md` in povezane ADR-je. Sprejetih ADR-jev ne prepisuj; nov ADR z `Nadomešča`/`Dopolnjuje` (skill `pisanje-adr`).
- **Nova funkcionalnost:** specifikacijski tok v `docs/specs/NNN-ime/` (skill `specifikacijski-tok`).
- **Stanje projekta:** `docs/07-pregled-projekta.md` (kaj je in kaj ni implementirano).
- Če dokumentacija odgovora nima, izberi rešitev, skladno s projektom, in jo zabeleži v ustreznem `.md`. Vprašaj, kadar nejasnost bistveno spremeni vedenje.

## Konvencije kodiranja

- **Java:** paket `si.um.feri.riris.backendfm`; razred aplikacije ostane v korenu. Vhod kot `record Input` v kontrolerju z Jakarta validacijo in slovenskimi sporočili. Napake kot `ResponseStatusException` s slovenskim sporočilom. Lastništvo: tuj vir vrne `404`, ne `403`.
- **Testi backenda:** `@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("test")`, MockMvc z `user(email)` in `csrf()`. Pokrij uspeh, validacijo, neprijavljenega (`401`) in tujega uporabnika.
- **Migracije:** nova datoteka `V<naslednja>__opis.sql` v `common/`; za novo tabelo še RLS zaščita v `postgresql/`. Obstoječih migracij nikoli ne spreminjaj.
- **TypeScript/React:** funkcijske komponente, tipizirani props, stanje v komponenti ali hooku, ki ga potrebuje. Sloge osnovnih komponent v `*.module.css`. Zaslon sestavljaj iz komponent, ne v `App.tsx`.
- **Imena:** opisna, angleška v kodi (`CategoryService`, `useCategories`), besedila za uporabnika v slovenščini. Komentarji samo za razloge in omejitve.
- Uporabi obstoječe vzorce in knjižnice; nepovezane prenove ne vključuj.

## Pred oddajo spremembe

Agent mora pred commitom ali PR sam zagnati preverjanja za vsak spremenjen del:

1. backend: Checkstyle lint in `bash ./mvnw test`,
2. frontend: `npm run lint` in `npm run build`, pri spremembi toka še `npm run test:e2e:isolated`,
3. MCP strežnik (iz `mcp-server/`): `npm run lint` in `npm test`.

Po spremembi videza poglej še posnetke zaslona (`frontend-fm/test-results/` ali Playwright MCP) na namizju in mobilno. Zeleni testi ne zaznajo odrezanih ali prekritih oznak.

Za ročno preverjanje uporabi izoliran H2 backend, ne `docker compose`: ta se poveže na produkcijski Supabase, zato vanj zapiše testne podatke in porablja omejeno število povezav.

Napak ne prikrivaj z izklapljanjem pravil ali brisanjem testov. Če preverjanja ni mogoče zagnati, jasno napiši, kaj ostaja nepreverjeno.

## Brez izrecne potrditve uporabnika ne spreminjaj

- `.github/workflows/` (CI/CD in deploy),
- obstoječih migracij v `backend-fm/src/main/resources/db/migration/` (novo migracijo dodaj samo, če jo zahteva naloga, in jo omeni),
- `.env`, `.env.example`, `compose.yaml`, `Dockerfile*`, `frontend-fm/nginx.conf.template`, `backend-fm/src/main/resources/application.properties`,
- `.claude/settings.json` in `.mcp.json`,
- sprejetih ADR-jev v `docs/adr/`.

## Varnostne omejitve

Nastavljene v `.claude/settings.json`:

- **Zavrnjeno:** branje in urejanje `.env` in `.env.*` (razen `.env.example`), `*.pem`, `*.key`, `~/.ssh`; ukazi `rm -rf`, `git push --force`, `git reset --hard`, `git clean -f`, `sudo`, `curl … | sh`.
- **Vpraša za potrditev:** urejanje `.github/workflows/**`, migracij, `.claude/settings.json`, `.mcp.json`; `git push`.
- **Hook:** po vsakem urejanju `.ts`/`.tsx` v `frontend-fm/` samodejno zažene ESLint na tej datoteki (`.claude/hooks/lint-changed-file.mjs`). Napake vrne agentu, da jih popravi.

Skrivnosti (gesla, ključi, tokeni) nikoli ne zapisuj v kodo, konfiguracijo ali commit.

## MCP

`.mcp.json` vsebuje:

- **playwright** (`@playwright/mcp`) za ročno preverjanje toka v brskalniku na `http://localhost:5173`. Ne potrebuje tokenov.
- **femto** (`mcp-server/`): orodja za kategorije, aktivnosti in napredek ciljev prek API-ja z ločenim računom agenta. Pred uporabo zaženi `npm ci && npm run build` v `mcp-server/`. Poverilnice so v `mcp-server/.env`, ki ga agent ne bere. Orodja `create_*` kliči samo na izrecno zahtevo uporabnika, `confirmOverlap: true` pa samo po njegovi potrditvi.

## Git

- Vsaka funkcionalnost na svoji veji `feat/kratko-ime`, v `main` samo prek PR. CI (lint, build, test) mora biti zelen.
- Majhni zaključeni commiti (backend, nato frontend, nato dokumentacija). Sporočilo: `#N opis` samo za resnično številko GitHub issue (v forku `delimanchev/femto-manage` so issues izklopljeni). Oznaka zgodbe ni issue: piši `US-16 opis`, ne `#16`.
- V commit samo spremembe naloge; nikoli `.env`. Push, PR in merge samo, kadar jih uporabnik naroči.
- Ob predaji navedi vejo, commite, rezultate preverjanj in odprte točke.
