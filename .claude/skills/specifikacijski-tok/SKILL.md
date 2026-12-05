---
name: specifikacijski-tok
description: Specifikacijski tok za razvoj nove funkcionalnosti v FemtoManage – spec.md (zahteve in merila), plan.md (tehnični načrt), tasks.md (naloge) v docs/specs/NNN-ime/, nato implementacija po nalogah s testi. Uporabi, ko uporabnik naroči novo uporabniško zgodbo ali večjo funkcionalnost, ki zajema več plasti (baza, API, frontend).
---

# Specifikacijski tok

Mapa: `docs/specs/NNN-kratko-ime/` (NNN = naslednja prosta številka, tri mesta). Predloge so v `templates/` ob tem skillu.

## Faza 1 – spec.md (KAJ in ZAKAJ)

1. Preberi uporabniško zgodbo v `docs/05-uporabniske-zgodbe.md`, funkcionalnost v `docs/02-funkcionalnosti-in-obseg.md`, model v `docs/03-podatkovni-model.md` in stanje v `docs/07-pregled-projekta.md`.
2. Preveri dejansko kodo: kaj od zgodbe že obstaja (backend, frontend, testi).
3. Napiši `spec.md` po `templates/spec.md`: zgodba, obseg in izven obsega, funkcionalne zahteve (FR-n), merila sprejemljivosti kot preverljive trditve (AC-n), robni primeri, odprta vprašanja.
4. V spec ne piši tehničnih rešitev.

## Faza 2 – plan.md (KAKO)

1. Po `templates/plan.md`: spremembe po plasteh (migracija, entiteta, storitev, API z metodami/potmi/statusi, frontend komponente in API modul), testna strategija, tveganja.
2. Uporabi obstoječe vzorce: za API skill `dodaj-api-koncno-tocko`, za arhitekturno odločitev skill `pisanje-adr`.
3. Vsako zahtevo FR-n poveži s spremembo v načrtu.
4. **Ustavi se in uporabnika prosi za pregled načrta.** Nadaljuj šele po potrditvi ali popravkih; popravke vnesi v `plan.md`.

## Faza 3 – tasks.md

1. Po `templates/tasks.md`: zaporedne naloge `T01`, `T02` … z jasnim izidom, prizadetimi datotekami in preverjanjem.
2. Vrstni red: baza → storitev in API s testi → frontend API modul → komponente → e2e test → dokumentacija.
3. Vsaka naloga je dovolj majhna za en commit.

## Faza 4 – implementacija

1. Naloge izvajaj po vrsti; ob koncu naloge jo v `tasks.md` označi `[x]`.
2. Po vsaki nalogi zaženi preverjanja iz `AGENTS.md` za prizadeti del in commitaj.
3. Če med delom odkriješ odstopanje od načrta, posodobi `plan.md` in to omeni uporabniku.

## Faza 5 – predaja in PR

- V opis PR: povezava na `docs/specs/NNN-.../`, izpolnjenost meril AC-n, uporabljeno orodje in model, koliko popravkov agenta je bilo potrebnih in kaj je bilo zato dodano v `AGENTS.md` ali skille.
- Posodobi `docs/07-pregled-projekta.md` ali navodila funkcionalnosti, če se je stanje spremenilo.
