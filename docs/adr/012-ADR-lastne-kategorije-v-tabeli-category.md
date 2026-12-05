# 012 – Lastne kategorije in dnevni cilji v tabeli category

Dopolnjuje: [002 – Relacijska podatkovna baza PostgreSQL](002-ADR-relacijska-baza.md)

## Kontekst in opredelitev problema

Uporabniška zgodba US-16 zahteva, da uporabnik ustvari lastne kategorije z dnevnim časovnim ciljem in jih uporablja pri vnosu aktivnosti ([specifikacija](../specs/001-lastne-kategorije-in-cilji/spec.md)). Doslej so bile vse kategorije skupne v tabeli `category`, aktivnost pa jo referencira z obveznim `activity.category_id`. Odločiti je treba, kje shraniti lastne kategorije, da ostanejo dnevni pregled, deljeni povzetki in pravila aktivnosti enotni ter da uporabnik nikoli ne vidi tujih kategorij.

## Obravnavane možnosti

* Razširitev tabele `category` z lastnikom (`user_id`, NULL za skupne) in dnevnim ciljem (`daily_goal_minutes`)
* Ločena tabela `user_category` z dodatno referenco v aktivnosti
* Tabela ciljev nad skupnimi kategorijami brez lastnih kategorij

## Sprejeta odločitev

Izbrana možnost: »Razširitev tabele `category` z lastnikom in dnevnim ciljem«, ker obstoječi tuji ključ `activity.category_id`, dnevni pregled in posnetki povzetkov delujejo brez sprememb, aktivnost ostane z eno referenco kategorije, rešitev pa ostaja v obstoječem skladu Spring Data JPA in Flyway. Ločena tabela bi zahtevala dve izbirni referenci ali polimorfno povezavo v aktivnosti in spremembe vseh poročil. Tabela ciljev ne izpolni zahteve po lastnih kategorijah.

Pravila:

* `user_id IS NULL` pomeni skupno kategorijo; lastna kategorija mora imeti cilj med 1 in 1440 minut (omejitvi `CHECK` v bazi).
* Lastna kategorija dobi generirano enolično kodo `OWN-<uuid>`, ker je `code` obvezen in enoličen.
* Brisanje lastne kategorije je mehko (`active = false`), zato pretekle aktivnosti ohranijo kategorijo.
* Vse poizvedbe kategorij za uporabnika gredo prek poizvedbe, omejene na skupne in uporabnikove lastne kategorije. Splošna poizvedba vseh aktivnih kategorij se odstrani.

### Posledice

* Pozitivno, ker se aktivnosti, seštevki dneva in deljeni posnetki ne spremenijo, migracija pa samo doda stolpce.
* Pozitivno, ker omejitve v bazi varujejo cilj in obvezen cilj lastne kategorije tudi mimo aplikacije.
* Negativno, ker mora vsaka nova poizvedba nad `category` izrecno upoštevati lastnika, sicer bi razkrila tuje kategorije. To pokrivajo testi lastništva.
* Negativno, ker lastne kategorije nosijo tehnično kodo brez pomena za uporabnika; AI osnutki in kontekstni predlogi zato še naprej uporabljajo samo skupne kategorije.
