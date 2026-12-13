# Organizacija komponent

- `ui/`: osnovne komponente za uporabo na različnih zaslonih, brez domenske logike.
- `ui/buttons/`: gumbi in njihovi slogi; `TextButton` je besedilni gumb.
- `home/`: sestavljene komponente domačega zaslona, ki uporabljajo osnovne UI komponente.
- `home/daily-balance/`: kartica »Ravnovesje dneva« (US-17): `DailyBalance` upravlja stanja in bere podatke s hookom `goals/useOwnCategories`, `GoalRadar` riše diagram za 3–8 kategorij, `GoalProgressList` vedno poda vrednosti kot besedilo. Deleže računa `goals/goalProgress.ts`, skupaj z zaslonom ciljev.
- `auth/`: obrazca registracije in prijave ter hook za trenutno sejo; HTTP dostop je v `src/api/auth.ts`.
- `activity/`: vrhnja zaslona vnosa in urejanja ter skupni obrazec za ročni vnos, popravek potrjene aktivnosti in pregled kontekstnega oziroma besedilnega osnutka.
- `calendar/ActivityDetailsDialog`: pomične podrobnosti dejanske aktivnosti z nalaganjem in akcijo za urejanje; odpirajo se iz dostopnega bloka na časovnici.
- `calendar/`: dnevna časovnica; `reflection/` upravlja zasebno refleksijo, `sharing/` pa predogled, seznam in preklic delitev. HTTP dostop je v `src/api/activities.ts` in `src/api/summaries.ts`.
- `settings/`: zaslon nastavitev in enoten izbor teme.
- `goals/`: zaslon »Cilji & kategorije« (US-16): `GoalsScreen` sestavlja hook `useOwnCategories` (lastne kategorije in današnji seštevki), obrazec `CategoryGoalForm` in seznam `category-list/`. HTTP dostop je v `src/api/categories.ts`.

Sloge osnovnih komponent hranimo ob komponenti v datoteki `*.module.css`.
Podatke in dejanja jim posredujemo prek props; navigacijo in stanje zaslona upravlja nadrejena komponenta.
