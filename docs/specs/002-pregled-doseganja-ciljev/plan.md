# Tehnični načrt: pregled doseganja ciljev na domačem zaslonu

Specifikacija: [spec.md](spec.md) · Zgodba: US-17 · Stanje: potrjeno

## Obstoječe stanje

- `WorkspaceScreen.tsx` hrani konstanto `cats` in jo poda komponenti `home/DailyBalance.tsx`. Ta riše radar s fiksnim kotom 60°, torej pravilno samo za šest kategorij.
- `goals/useOwnCategories.ts` že naloži lastne kategorije (`GET /api/own-categories`) in današnje seštevke (`GET /api/journal/day`) ter pozna nalaganje, napako in `reload`.
- `CategoryGoalItem.tsx` delež računa sam: `Math.round(minutesToday / dailyGoalMinutes * 100)`.
- Domači zaslon se ob preklopu zaslona znova vstavi v drevo, zato hook ob vrnitvi sam ponovno naloži podatke (FR-7).

## Spremembe po plasteh

### Podatkovna baza

Brez sprememb in brez migracije.

### Backend (persistence, engine, api)

Brez sprememb. Seštevek že upošteva potrjene aktivnosti, lokalni dan in razdelitev čez polnoč; pokrivajo ga obstoječi testi. Nov ADR ni potreben, ker ni nove tehnologije, modela ali integracije.

### Frontend (api, komponente)

| Datoteka | Sprememba |
|---|---|
| `components/goals/goalProgress.ts` (nova) | `goalPercent(minutes, goal)` in `averagePercent(percents)` z omejitvijo 100 % na kategorijo |
| `components/goals/category-list/CategoryGoalItem.tsx` | uporabi `goalPercent` |
| `components/home/daily-balance/DailyBalance.tsx` (premaknjena) | uporabi `useOwnCategories`; stanja nalaganje, napaka, prazno, podatki; edini prop `onViewGoals` |
| `components/home/daily-balance/GoalRadar.tsx` (nova) | SVG radar za 3–8 kategorij, kot `2π / n`, polmer največ 100 %; skrajšane oznake, `aria-hidden` |
| `components/home/daily-balance/GoalProgressList.tsx` (nova) | vedno viden seznam: ime, minute / cilj, delež, vrstica napredka |
| `components/home/daily-balance/DailyBalance.module.css` (nova) | slogi kartice; barve iz obstoječih spremenljivk zaradi temne teme |
| `WorkspaceScreen.tsx`, `types.ts` | odstranjena konstanta `cats` in tip `Category` |

## API

Brez novih ali spremenjenih poti. Uporabljeni sta:

| Metoda | Pot | Telo | Odgovor |
|---|---|---|---|
| GET | `/api/own-categories` | – | lastne kategorije z `dailyGoalMinutes` |
| GET | `/api/journal/day?date&zone` | – | `totals[]` z minutami po kategorijah |

## Povezava zahtev in sprememb

| Zahteva | Sprememba |
|---|---|
| FR-1, AC-1 | `GoalProgressList`, `GoalRadar` |
| FR-2 | obstoječi `GET /api/journal/day` prek `useOwnCategories` |
| FR-3, AC-2 | `goalPercent`, omejitev polmera in širine vrstice |
| FR-4, AC-5 | `averagePercent` |
| FR-5, AC-3 | prazno stanje v `DailyBalance` |
| FR-6, FR-7, AC-4 | `onViewGoals`, ponovno nalaganje ob vstavitvi |
| FR-8, AC-6 | `loading`, `error` in `reload` iz hooka |
| AC-7 | odstranitev `cats` in stalnega besedila |

## Testna strategija

Playwright `tests/home-goals.spec.ts` (namizje in mobilno, izoliran H2 backend):

1. prazno stanje in gumb na zaslon ciljev,
2. trije cilji z deleži 150 %, 50 % in 0 %, povprečje 50 %, včerajšnja aktivnost ne šteje,
3. sprememba cilja in nova aktivnost posodobita delež brez osvežitve; »Vsi cilji«,
4. napaka API-ja (`page.route`) in uspešen ponovni poskus,
5. prikaz z 1 in 9 kategorijami ter 100 znakov dolgim imenom: brez radarja in brez vodoravnega drsenja.

Obstoječi `goals.spec.ts` in `ui-fixes.spec.ts` ostaneta zelena. Posnetke zaslona (svetla in temna tema) pregledam, ker testi ne zaznajo odrezanih oznak.

## Tveganja in odločitve

- **Odrezane oznake radarja** so bile napaka prejšnje izvedbe. Zato radar nosi samo kratke oznake, popolni podatki pa so v seznamu.
- **Radar ali samo seznam:** radar ostane, ker zgodba zahteva diagram in je že del videza kartice. Pod 3 in nad 8 kategorijami ni berljiv, zato ga nadomesti seznam z vrsticami napredka.
- **Domači zaslon in produkcijska baza:** `docker compose` uporablja pravi Supabase, zato ročno preverjam z izoliranim H2 backendom. Opozorilo dodam v `AGENTS.md`, skupaj s pravilom o pregledu posnetkov; obe dopolnitvi sta bili z razveljavitvijo PR 12 izgubljeni.
