# FemtoManage MCP strežnik

MCP strežnik (uradni [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk), prenos stdio), prek katerega kodirni agent bere in zapisuje podatke FemtoManage. Ne dostopa do baze, ampak kliče obstoječi REST API backenda (`/api/...`) z **ločenim računom agenta**: prijavi se z običajno prijavo (seja `JSESSIONID` + CSRF žeton), zato velja ista avtorizacija kot v aplikaciji. Agent vidi samo podatke svojega računa.

## Zagon

Potrebuje Node 22 in dosegljiv backend (lokalno `docker compose up` ali `bash ./mvnw spring-boot:run`, ali produkcijski URL).

1. V aplikaciji registriraj **nov račun samo za agenta** (ne uporabljaj osebnega).
2. Ustvari `mcp-server/.env` (Git ga ignorira, gesla nikoli ne commitaj):

   ```sh
   FEMTO_API_URL=http://localhost:8080      # privzeto http://localhost:8080
   FEMTO_AGENT_EMAIL=agent@example.com      # obvezno
   FEMTO_AGENT_PASSWORD=...                 # obvezno
   FEMTO_TIME_ZONE=Europe/Ljubljana         # privzeti časovni pas
   ```

   Namesto datoteke lahko spremenljivke nastaviš tudi v okolju. Brez `FEMTO_AGENT_EMAIL` ali `FEMTO_AGENT_PASSWORD` se strežnik ne zažene in to izpiše na stderr.
3. Zgradi:

   ```sh
   cd mcp-server
   npm ci
   npm run build
   ```

4. Claude Code strežnik zažene sam iz korenske `.mcp.json` (`node --env-file-if-exists=mcp-server/.env mcp-server/dist/index.js`). Ob prvem zagonu odobri strežnik `femto`, v seji ga preveriš z `/mcp`. Ročni zagon: `npm start`.

Preverjanje: `npm run lint` (TypeScript) in `npm test` (enotski testi z `node:test`, lažnim backendom in MCP odjemalcem v pomnilniku).

## Orodja

| Orodje | Vrsta | Argumenti | Kaj naredi |
|---|---|---|---|
| `list_categories` | branje | – | Aktivne kategorije: skupne (`own: false`) in lastne z dnevnim ciljem. Vrne `id` za `create_activity`. |
| `get_day_overview` | branje | `date?` (YYYY-MM-DD), `timeZone?` (IANA) | Aktivnosti dneva in seštevki minut po kategorijah (`GET /api/journal/day`). |
| `get_goal_progress` | branje | `date?`, `timeZone?` | Za vsako lastno kategorijo cilj, dosežene minute in delež v %, enako kot radar na domačem zaslonu. |
| `create_own_category` | pisanje | `name` (1–100), `dailyGoalMinutes` (celo število 1–1440) | Ustvari lastno kategorijo (`POST /api/own-categories`). |
| `create_activity` | pisanje | `title` (1–200), `startAt`, `endAt` (ISO 8601 z odmikom), `categoryId` (UUID), `description?` (≤ 2000), `confirmOverlap?` | Shrani potrjeno aktivnost (`POST /api/activities`). |

Validacija: argumente preveri shema zod že v strežniku, na primer obliko datuma, veljaven časovni pas, UUID, meje dolžin in to, da je konec po začetku. Neveljaven klic vrne `isError` z razlogom in ne pokliče backenda. Napake backenda vrne kot `isError` s slovenskim sporočilom in polji. Ob prekrivanju aktivnosti vrne seznam prekrivanj in navodilo, da agent `confirmOverlap: true` uporabi šele po potrditvi uporabnika. Ko seja poteče (npr. po ponovnem zagonu backenda), se strežnik enkrat znova prijavi.

## Viri

| URI | Vsebina |
|---|---|
| `femto://data-model` | Markdown: kategorije, aktivnosti, izračun deleža cilja in pravila za agenta. |
| `femto://categories` | JSON: trenutne kategorije računa agenta. |

## Primer uporabe z agentom

Poziv v Claude Code:

> Ustvari mi kategorijo Branje s ciljem 30 minut, zabeleži današnje branje od 18:00 do 18:45 in mi povej, kako sem s cilji.

Agent pokliče:

1. `list_categories`, da preveri, ali Branje že obstaja,
2. `create_own_category` z `{ "name": "Branje", "dailyGoalMinutes": 30 }`, ki vrne `id`,
3. `create_activity` z `{ "title": "Branje", "startAt": "2026-12-10T18:00:00+01:00", "endAt": "2026-12-10T18:45:00+01:00", "categoryId": "<id>" }`,
4. `get_goal_progress`, ki vrne `Branje: 45/30 min, 150 %`.

Ob ponovnem klicu z istim časom orodje `create_activity` vrne napako »Aktivnost se prekriva.« s seznamom prekrivanj. Agent mora nato vprašati uporabnika, preden pošlje `confirmOverlap: true`.

## Struktura

| Datoteka | Vsebina |
|---|---|
| `src/index.ts` | vstopna točka: konfiguracija, registracija, stdio prenos (diagnostika samo na stderr) |
| `src/config.ts` | branje in preverjanje okoljskih spremenljivk |
| `src/femtoClient.ts` | HTTP odjemalec: prijava, piškotek seje, CSRF, ponovna prijava ob 401 |
| `src/schemas.ts` | sheme zod za argumente orodij |
| `src/tools.ts`, `src/resources.ts` | orodja in viri |
| `src/server.test.ts` | enotski testi |
