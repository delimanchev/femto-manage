# Naloge: pregled doseganja ciljev na domačem zaslonu

Načrt: [plan.md](plan.md)

- [x] **T01 – Skupni izračun deležev**
  - Izid: `goalPercent` in `averagePercent`; zaslon ciljev uporablja skupni izračun.
  - Datoteke: `frontend-fm/src/components/goals/goalProgress.ts`, `category-list/CategoryGoalItem.tsx`
  - Preverjanje: `npm run lint`, `npm run build`.
- [x] **T02 – Kartica »Ravnovesje dneva« s pravimi podatki**
  - Izid: `DailyBalance` s stanji, `GoalRadar`, `GoalProgressList`; odstranjeni `cats` in tip `Category`.
  - Datoteke: `frontend-fm/src/components/home/daily-balance/`, `WorkspaceScreen.tsx`, `types.ts`, `components/README.md`
  - Preverjanje: `npm run lint`, `npm run build`.
- [ ] **T03 – Playwright testi**
  - Izid: `home-goals.spec.ts` s petimi scenariji iz načrta; pregledani posnetki v svetli in temni temi.
  - Datoteke: `frontend-fm/tests/`
  - Preverjanje: `npm run test:e2e:isolated`.
- [ ] **T04 – Dokumentacija in navodila agentu**
  - Izid: navodila funkcionalnosti, stanje US-17 v pregledu projekta, dopolnjen `AGENTS.md`.
  - Datoteke: `docs/`, `README.md`, `AGENTS.md`
  - Preverjanje: povezave obstajajo.
