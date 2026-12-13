# Pregled doseganja ciljev (US-17)

Specifikacija, načrt in naloge: [docs/specs/002-pregled-doseganja-ciljev/](specs/002-pregled-doseganja-ciljev/spec.md). Cilje uporabnik nastavi po [navodilih za US-16](17-lastne-kategorije.md).

## Uporaba

Kartica **Ravnovesje dneva** na domačem zaslonu za vsako lastno kategorijo prikaže današnje minute, dnevni cilj in delež cilja. Pri 3–8 kategorijah je nad seznamom še radar. Gumb **Vsi cilji** odpre zaslon »Cilji & kategorije«.

## Pravila

- Štejejo današnje potrjene aktivnosti po pravilih [dnevnega pregleda](13-dnevna-casovnica.md), tudi pri razdelitvi čez polnoč.
- Delež je `dosežene minute / cilj`, zaokrožen na celo število. Besedilo pokaže tudi vrednost nad 100 %, radar in vrstica napredka pa sta omejena na 100 %.
- V povprečju vsaka kategorija šteje največ 100 %. Deleži 150 %, 50 % in 0 % dajo 50 %.
- Skupne kategorije nimajo ciljev, zato jih kartica ne prikazuje.
- Podatki se naložijo ob vsakem prikazu domačega zaslona.

## Izvedba

Frontend uporablja obstoječa `GET /api/own-categories` in `GET /api/journal/day`; backend ni spremenjen. Izračun je v `frontend-fm/src/components/goals/goalProgress.ts`, kartica pa v `frontend-fm/src/components/home/daily-balance/`.

## Preverjanje

`frontend-fm/tests/home-goals.spec.ts` (`npm run test:e2e:isolated`).
