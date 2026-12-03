# FemtoManage

[![CI/CD](https://github.com/delimanchev/femto-manage/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/delimanchev/femto-manage/actions/workflows/ci-cd.yml)

Nameščena aplikacija: <https://femto-manage-frontend.onrender.com>

Brezplačni Render servisi po neaktivnosti zaspijo, zato prvi obisk lahko traja okoli minute.

Za lokalni zagon z Docker Compose:

1. Kopiraj `.env.example` v `.env` in vnesi Supabase povezovalne podatke.
2. V korenu repozitorija zaženi:

   ```sh
   docker compose up --build
   ```

3. Odpri frontend na <http://localhost:5173>. Backend API je na <http://localhost:8080>.

Compose zažene frontend in backend v skupnem omrežju. Frontend posreduje klice `/api` backendu, ki se poveže na Supabase PostgreSQL. Zaustavitev: `docker compose down`. Za ponovni zagon brez ponovne gradnje uporabi `docker compose up`.

V korenskem `.env` obvezno nastavi `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` in `SPRING_DATASOURCE_SSLMODE=require`. Supabase podatkovna baza mora biti dosegljiva iz Docker okolja.

Več o projektu je v mapi [`docs/`](docs/).

Ročni vnos in urejanje potrjenih aktivnosti sta opisana v [navodilih za US-01](docs/09-rocni-vnos.md).

Izrecni razvojni ukaz za testne kraje in aktivnosti je opisan v [navodilih za razvojne podatke](docs/11-razvojni-testni-podatki.md).

Prepoznavanje znanega kraja je opisano v [navodilih za US-03](docs/12-prepoznavanje-kraja.md).

Dnevna časovnica in API sta opisana v [navodilih za US-06](docs/13-dnevna-casovnica.md).

Kontekstni predlog aktivnosti je opisan v [navodilih za US-04](docs/14-kontekstni-predlog.md).

Besedilni vnos in strežniška konfiguracija AI sta opisana v [navodilih za US-05](docs/15-besedilni-vnos.md).

Deljenje posnetkov in preklic dostopa sta opisana v [navodilih za US-07](docs/16-deljenje-povzetkov.md).

Registracija in API sta opisana v [navodilih za avtentikacijo](docs/08-avtentikacija.md).

## CI/CD cevovod

Cevovod [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) se zažene ob vsakem pull requestu v `main` in ob vsakem pushu na `main`.

1. **lint** preveri frontend z ESLint (`frontend-fm/eslint.config.js`) in backend s Checkstyle (`backend-fm/config/checkstyle.xml`).
2. **build** zgradi frontend (`dist/`) in backend (`.jar`) ter ju shrani kot artefakt `application-build`. Odvisnosti npm in Maven so predpomnjene. Ob pushu na `main` iz artefaktov zgradi produkcijski Docker sliki in ju objavi v GitHub Container Registry.
3. **test** zažene backend teste z JaCoCo pokritostjo in Playwright teste frontenda. Poročila shrani kot artefakt `test-and-coverage-reports`.
4. **deploy** se izvede samo ob pushu na `main` in samo, če so `lint`, `build` in `test` uspešni. Teče v okolju `production`, prenese artefakt iz joba `build` in prek Render deploy hookov (GitHub Secrets) namesti sliki z oznako commita. Aplikacije ne gradi ponovno.

Veja `main` je zaščitena: spremembe gredo samo prek pull requesta, `lint`, `build` in `test` pa so obvezna preverjanja.

Na Renderju frontend teče na Nginxu, ki zahteve `/api` posreduje backendu na naslovu iz okoljske spremenljivke `BACKEND_URL`. Backend se poveže na Supabase PostgreSQL prek spremenljivk `SPRING_DATASOURCE_*`.
