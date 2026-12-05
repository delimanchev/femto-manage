---
name: pisanje-adr
description: Postopek za zapis arhitekturne odločitve (ADR) v docs/adr po predlogi projekta FemtoManage, vključno s številčenjem, povezavami Nadomešča/Dopolnjuje in posodobitvijo kazala. Uporabi, kadar naloga uvede ali spremeni tehnologijo, knjižnico, podatkovni model na ravni arhitekture, način avtentikacije, integracijo z zunanjim sistemom ali strukturo repozitorija.
---

# Pisanje ADR

## Kdaj ADR in kdaj ne

- **Da:** izbira med več arhitekturnimi možnostmi z dolgoročnimi posledicami (nova knjižnica ali storitev, sprememba sheme, ki vpliva na več sklopov, varnostni model, deploy).
- **Ne:** lokalna implementacijska izbira (ime razreda, oblika komponente). Tako izbiro zabeleži v navodilih funkcionalnosti v `docs/`.

## Koraki

1. Preberi `docs/adr/README.md` in vse ADR-je, ki se dotikajo teme. Ugotovi, ali nova odločitev obstoječo **nadomešča** ali **dopolnjuje**.
2. Določi naslednjo prosto številko (zadnja v kazalu + 1, tri mesta: `012`).
3. Ustvari `docs/adr/NNN-ADR-kratko-ime-odlocitve.md` (male črke, vezaji, brez šumnikov v imenu datoteke).
4. Vsebino napiši po `docs/adr/adr-template.md`:
   - naslov povzame problem in rešitev,
   - če gre za spremembo, **pred** razdelkom »Kontekst in opredelitev problema« dodaj vrstico
     `Nadomešča: [NNN Naslov](NNN-ADR-ime.md)` ali `Dopolnjuje: [NNN Naslov](NNN-ADR-ime.md)`,
   - **Kontekst:** 2–4 stavki, povezava na uporabniško zgodbo ali spec (`docs/specs/...`) in issue/PR, če je znan,
   - **Obravnavane možnosti:** vsaj dve realni možnosti,
   - **Sprejeta odločitev:** izbrana možnost in utemeljitev glede na kriterije projekta (preprostost, obstoječi sklad Spring/React/PostgreSQL, varnost podatkov uporabnika),
   - **Posledice:** pozitivne in negativne.
5. V tabelo kazala `docs/adr/README.md` dodaj vrstico `| NNN | [Naslov](datoteka.md) |`, pri spremembi z dodatkom `, dopolnjuje NNN` ali `, nadomešča NNN`.
6. **Sprejetega ADR-ja nikoli ne urejaj** – tudi pri napaki napiši nov ADR.

## Preverjanje

- Povezave v ADR in kazalu kažejo na obstoječe datoteke (`ls docs/adr`).
- Besedilo je v slovenščini, brez vsebine predloge v zavitih oklepajih.
