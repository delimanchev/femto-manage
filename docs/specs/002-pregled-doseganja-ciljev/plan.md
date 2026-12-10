# Tehnični načrt: pregled doseganja ciljev na domačem zaslonu

Specifikacija: [spec.md](spec.md) · Zgodba: US-17 · Stanje: potrjeno

## Obstoječe stanje

- `frontend-fm/src/components/home/DailyBalance.tsx` riše radar iz props `categories: Category[]`, kjer je `Category` terka `[ime, cilj, doseženo]` iz `src/types.ts`. Koti so fiksni (`i * Math.PI / 3`), zato radar deluje samo za točno 6 kategorij. Napis »63 % povprečno« je fiksen.
- `WorkspaceScreen.tsx` podaja konstanto `cats` z vzorčnimi podatki.
- Hook `components/goals/useOwnCategories.ts` (US-16) že naloži lastne kategorije (`GET /api/own-categories`) in današnje seštevke (`GET /api/journal/day`, enaka pravila kot dnevni pregled, vključno s polnočjo).
- Domači zaslon se ob vrnitvi nanj (`screen === 'home'`) na novo izriše, zato se ob ponovnem prikazu naložijo tudi njegovi podatki.
- `tests/ui-fixes.spec.ts` meri razmike med karticami v `.home-cards .grid`, zato mora `DailyBalance` vedno ostati ena kartica (`section.panel`), tudi v praznem stanju in ob napaki.

## Odločitev

Backend ne potrebuje sprememb: vsi podatki že obstajajo. Izračun deležev je čista funkcija na frontendu, ki jo uporabljata domači zaslon in zaslon ciljev. Nov ADR ni potreben (lokalna implementacijska izbira).

Obravnavana alternativa: nova končna točka `GET /api/goals/progress`. Zavrnjena, ker bi podvajala obstoječa podatka in povečala obseg brez koristi za uporabnika.

## Spremembe po plasteh

### Podatkovna baza in backend

Brez sprememb.

### Frontend

| Datoteka | Sprememba |
|---|---|
| `src/components/goals/goalProgress.ts` (nov) | čista funkcija `goalProgress(categories, minutesToday)` → `[{id, name, goalMinutes, minutes, percent}]` in `averagePercent(items)` (vsaka kategorija največ 100 %) |
| `src/components/goals/useOwnCategories.ts` | brez spremembe vedenja; ostane skupni vir podatkov |
| `src/components/goals/category-list/CategoryGoalItem.tsx` | delež prek `goalProgress`, da sta oba zaslona enaka |
| `src/components/home/daily-balance/DailyBalance.tsx` (premik iz `home/`) | vedno `section.panel`; stanja: nalaganje, napaka s »Poskusi znova«, prazno stanje z gumbom »Nastavi kategorije in cilje«, prikaz; povprečje iz `averagePercent` |
| `src/components/home/daily-balance/GoalRadar.tsx` (nov) | radar za N ≥ 3 kategorij: kot `2π·i/N`, polmer `min(percent, 100)`, oznaka »ime · N %« |
| `src/components/home/daily-balance/GoalBars.tsx` (nov) | za 1–2 kategoriji vodoravne vrstice z deležem (radar bi bil izrojen) |
| `src/WorkspaceScreen.tsx` | `<DailyBalance onViewGoals />` brez props `categories`; odstrani konstanto `cats`. Prazno stanje in »Vsi cilji« uporabljata isti `onViewGoals`, ker odpreta isti zaslon (popravek med implementacijo) |
| `src/types.ts` | odstrani terko `Category` |
| `src/components/README.md` | opis `home/daily-balance/` in skupne funkcije `goalProgress` |

Domači zaslon podatke dobi z `useOwnCategories()`, zato FR-8 velja brez dodatnega osveževanja: po shranjeni aktivnosti ali cilju se aplikacija vrne na drug zaslon, ob vrnitvi domov pa se podatki naložijo znova.

## Povezava zahtev in sprememb

| Zahteva | Sprememba |
|---|---|
| FR-1, AC-1 | `DailyBalance` + `useOwnCategories` |
| FR-2, FR-3, AC-2, AC-3 | `goalProgress` (minute iz dnevnega pregleda / cilj, privzeto 0) |
| FR-4 | `GoalRadar` omeji polmer, oznaka pokaže dejanski odstotek |
| FR-5 | `averagePercent` |
| FR-6, AC-3 | prazno stanje v `DailyBalance` z gumbom na zaslon ciljev |
| FR-7, AC-4 | obstoječi gumb »Vsi cilji« (`onViewGoals`) |
| FR-8, AC-4 | ponovni izris domačega zaslona naloži sveže podatke |
| FR-9 | `GoalBars` za 1–2 kategoriji, `GoalRadar` za 3 in več |
| AC-5 | odstranjena `cats`, terka `Category` in fiksni napis |

## Testna strategija

**Playwright** `tests/home-goals.spec.ts` (izoliran backend, nov uporabnik):

1. brez kategorij: prazno stanje, gumb odpre »Cilji & kategorije«, ni napisa »63 %«,
2. kategorija s ciljem 60 min in aktivnost 1 h (prek API-ja) → domov: »100 %«,
3. druga kategorija s ciljem 120 min in 1 h → »50 %«; tretja brez aktivnosti → »0 %«; radar je prikazan (3 kategorije); povprečje »50 %«,
4. sprememba cilja na zaslonu ciljev (60 → 120 min) → domov: delež se posodobi,
5. »Vsi cilji« odpre seznam.

`ui-fixes.spec.ts` (razmiki kartic) in `goals.spec.ts` morata ostati zelena. Backend testi se ne spremenijo, vseeno jih zaženem kot regresijo.

Frontend nima ogrodja za enotske teste, zato `goalProgress` preverjam prek e2e scenarijev 2–3. Uvedba Vitest bi bila nepovezana sprememba.

Ročni pregled s Playwright MCP na domačem zaslonu.

## Tveganja

- Dolga imena pri veliko kategorijah se prekrivajo → oznake skrajšam z `…` (največ 14 znakov), polno ime ostane v `<title>` za dostopnost.
- Sprememba strukture `DailyBalance` lahko pokvari razmike v `ui-fixes.spec.ts` → kartica ostane en element `section.panel` v vseh stanjih.
