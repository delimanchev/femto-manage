# Lastne kategorije in dnevni cilji (US-16)

Specifikacija, načrt in naloge: [docs/specs/001-lastne-kategorije-in-cilji/](specs/001-lastne-kategorije-in-cilji/spec.md). Arhitekturna odločitev: [ADR 012](adr/012-ADR-lastne-kategorije-v-tabeli-category.md).

## Uporaba

Na zaslonu **Cilji** uporabnik doda kategorijo z imenom in dnevnim ciljem v minutah, jo ureja ali izbriše. Ob vsaki kategoriji je današnji napredek: dosežene minute iz potrjenih aktivnosti (po pravilih dnevnega pregleda) in delež cilja. Lastne kategorije so takoj na voljo pri vnosu in urejanju aktivnosti.

## API

Vse poti zahtevajo prijavo; `POST`, `PUT` in `DELETE` tudi CSRF žeton.

| Metoda | Pot | Telo | Odgovor |
|---|---|---|---|
| GET | `/api/own-categories` | – | `200` `[{id, code, name, active, dailyGoalMinutes, own}]`, po imenu |
| POST | `/api/own-categories` | `{name, dailyGoalMinutes}` | `201` · `400` s `fields.name` / `fields.dailyGoalMinutes` |
| PUT | `/api/own-categories/{id}` | `{name, dailyGoalMinutes}` | `200` · `400` · `404` |
| DELETE | `/api/own-categories/{id}` | – | `204` · `404` |
| GET | `/api/categories` | – | aktivne skupne in aktivne lastne kategorije prijavljenega uporabnika |

Pravila: ime 1–100 znakov (obrezano), cilj celo število 1–1440. Tuja, skupna ali že izbrisana kategorija vrne `404`.

## Posebnosti

- **Brisanje je mehko** (`active = false`). Pretekle aktivnosti ohranijo kategorijo in njeno ime, nova aktivnost z njo pa je zavrnjena (`fields.categoryId`). Seštevek izbrisane kategorije ni več v dnevnem pregledu, aktivnost pa ostane v časovnici.
- Lastna kategorija ima tehnično kodo `OWN-<uuid>`, ki je uporabnik ne vidi.
- **Kategorije za uporabnika vedno beri prek `CategoryRepository.findAccessible(owner)`.** Splošna poizvedba vseh aktivnih kategorij je odstranjena, ker bi razkrila tuje kategorije.
- AI besedilni vnos in kontekstni predlog uporabljata samo skupne kategorije (`findSharedActive()`).
- Radar »Ravnovesje dneva« na domačem zaslonu prikazuje te kategorije in današnji delež cilja (US-17, [specifikacija 002](specs/002-pregled-doseganja-ciljev/spec.md)). Za 3 in več kategorij je radar, za 1–2 vrstice. Delež nad 100 % je izpisan, oblika pa omejena na 100 %. Povprečje šteje vsako kategorijo največ 100 %. Izračun je v `frontend-fm/src/components/goals/goalProgress.ts`.

## Preverjanje

- Backend: `api/category/OwnCategoryTests.java`.
- Frontend: `frontend-fm/tests/goals.spec.ts` (`npm run test:e2e:isolated`).
