# Naloge: pregled doseganja ciljev na domačem zaslonu

Načrt: [plan.md](plan.md)

- [x] **T01 – Skupni izračun deležev**
  - Izid: `goals/goalProgress.ts` (`goalProgress`, `averagePercent`); `CategoryGoalItem` uporablja isti izračun.
  - Datoteke: `frontend-fm/src/components/goals/`
  - Preverjanje: `npm run lint`, `npm run build`.
- [x] **T02 – Diagram na domačem zaslonu s pravimi podatki**
  - Izid: `home/daily-balance/` (`DailyBalance`, `GoalRadar`, `GoalBars`) s stanji nalaganje, napaka, prazno, prikaz; `WorkspaceScreen` brez `cats`; `types.ts` brez terke `Category`.
  - Datoteke: `frontend-fm/src/components/home/`, `frontend-fm/src/WorkspaceScreen.tsx`, `frontend-fm/src/types.ts`, `frontend-fm/src/components/README.md`
  - Preverjanje: `npm run lint`, `npm run build`.
- [x] **T03 – Playwright test**
  - Izid: `tests/home-goals.spec.ts` s scenariji 1–5 iz načrta; `ui-fixes.spec.ts` in `goals.spec.ts` ostaneta zelena.
  - Datoteke: `frontend-fm/tests/`
  - Preverjanje: `npm run test:e2e:isolated`, backend `bash ./mvnw test` kot regresija.
- [x] **T04 – Dokumentacija in ročni pregled** (Playwright MCP 10. 12. 2026 na izoliranem H2: Učenje 150 %, Šport 50 %, Branje 0 %, povprečje 50 %; po spremembi cilja Šport na 30 min 100 % in povprečje 67 %)
  - Izid: posodobljeni `docs/17-lastne-kategorije.md` (radar), `docs/07-pregled-projekta.md` (US-17); ročni pregled domačega zaslona s Playwright MCP.
  - Datoteke: `docs/`
  - Preverjanje: povezave obstajajo; tok deluje v brskalniku.
