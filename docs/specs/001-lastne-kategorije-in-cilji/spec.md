# Specifikacija: lastne kategorije in dnevni cilji

- **Uporabniška zgodba:** US-16 – Upravljanje lastnih kategorij in ciljev ([docs/05-uporabniske-zgodbe.md](../../05-uporabniske-zgodbe.md))
- **Funkcionalnost:** FR-15 [MVP] ([docs/02-funkcionalnosti-in-obseg.md](../../02-funkcionalnosti-in-obseg.md))
- **Stanje:** osnutek za pregled

## Zgodba

Kot uporabnik želim upravljati svoje kategorije in njihove dnevne časovne cilje, da lahko spremljam porabo časa glede na svoje prioritete.

## Izhodišče

Po [pregledu projekta](../../07-pregled-projekta.md) je US-16 implementirana samo kot frontend vzorec. Zaslon »Cilji & kategorije« prikazuje fiksen seznam iz `WorkspaceScreen.tsx` in ničesar ne shrani. Backend pozna samo skupne kategorije (tabela `category` brez lastnika in cilja), ki jih vrača `GET /api/categories`.

## Obseg

**V obsegu:**

- trajno shranjevanje lastnih kategorij uporabnika z imenom in dnevnim ciljem v minutah,
- API za seznam, dodajanje, urejanje in brisanje lastnih kategorij,
- uporaba lastnih kategorij pri vnosu in urejanju lastnih aktivnosti ter v dnevnem pregledu,
- zaslon »Cilji & kategorije« s pravimi podatki: seznam z današnjim napredkom (dosežene minute / cilj), obrazec za dodajanje in urejanje, brisanje.

**Izven obsega:**

- skrbniško upravljanje skupnih kategorij (US-15),
- diagram doseganja ciljev na domačem zaslonu (radar) z vsemi pravili US-17. Ta spec zagotovi podatke in napredek na zaslonu ciljev, na katere se bo US-17 oprla,
- cilji za skupne kategorije,
- prevzem lastnih kategorij v AI besedilni vnos (US-05) in kontekstni predlog (US-04); ta ostaneta pri skupnih kategorijah.

## Funkcionalne zahteve

- **FR-1:** Prijavljen uporabnik lahko ustvari lastno kategorijo z imenom (1–100 znakov, brez samih presledkov) in dnevnim ciljem v minutah (celo število, večje od 0, največ 1440).
- **FR-2:** Uporabnik vidi seznam svojih aktivnih lastnih kategorij, urejen po imenu, z dnevnim ciljem.
- **FR-3:** Uporabnik lahko spremeni ime in dnevni cilj svoje kategorije z enakimi pravili kot pri ustvarjanju.
- **FR-4:** Uporabnik lahko izbriše svojo kategorijo. Kategorija ni več na voljo za nove aktivnosti, obstoječe aktivnosti z njo pa ostanejo shranjene in še naprej prikazujejo njeno ime.
- **FR-5:** Seznam kategorij za vnos aktivnosti vsebuje aktivne skupne kategorije in aktivne lastne kategorije prijavljenega uporabnika, nikoli kategorij drugih uporabnikov.
- **FR-6:** Shranjevanje aktivnosti z izbrisano ali tujo lastno kategorijo je zavrnjeno z validacijsko napako polja `categoryId`.
- **FR-7:** Dnevni pregled (seštevki po kategorijah) vključuje uporabnikove lastne kategorije.
- **FR-8:** Drug uporabnik lastne kategorije ne more brati, urejati ali izbrisati niti prek API-ja.
- **FR-9:** Zaslon »Cilji & kategorije« ob vsaki lastni kategoriji prikaže današnje dosežene minute in delež cilja iz potrjenih aktivnosti po pravilih dnevnega pregleda.

## Merila sprejemljivosti

Merila 1–4 so iz US-16, razčlenjena v preverljive trditve.

- **AC-1:** Uporabnik lahko doda kategorijo z imenom in dnevnim ciljem in jo nato vidi v seznamu. Prazno ime ali cilj ≤ 0 prepreči shranjevanje, prikaže se razlog ob polju, API vrne `400` z napako polja.
- **AC-2:** Po spremembi imena ali cilja seznam in današnji napredek (delež cilja) takoj prikažeta novo vrednost. Po ponovnem nalaganju strani je sprememba ohranjena.
- **AC-3:** Po izbrisu kategorija izgine s seznama in iz izbire kategorij pri novi aktivnosti. Obstoječa aktivnost s to kategorijo ostane v časovnici z enakim imenom kategorije.
- **AC-4:** Lastna kategorija je na voljo pri vnosu lastne aktivnosti. Drug uporabnik pri `GET`, `PUT` in `DELETE` tuje kategorije dobi `404` in je ne vidi v svojem seznamu kategorij.
- **AC-5:** Neprijavljen klic API-ja vrne `401`. Spreminjajoč klic brez CSRF žetona je zavrnjen.
- **AC-6:** Skupne kategorije prek API-ja lastnih kategorij ni mogoče urejati ali izbrisati.

## Robni primeri in napake

- Ime iz samih presledkov se obravnava kot prazno, ime se shrani obrezano.
- Cilj ni celo število, je manjši od 1, večji od 1440 ali manjka → `400`.
- Urejanje ali brisanje že izbrisane kategorije → `404`.
- Aktivnost, ki je že shranjena z zdaj izbrisano kategorijo, je mogoče urejati brez spremembe kategorije (enako kot obstoječe pravilo za neaktivne skupne kategorije).
- Napaka strežnika ali povezave na zaslonu prikaže sporočilo in ohrani vnesene podatke v obrazcu.

## Odprta vprašanja in predpostavke

- **Predpostavka:** podvojeno ime med lastnimi kategorijami ni prepovedano, ker zgodba tega ne zahteva.
- **Predpostavka:** zgornja meja cilja je 1440 minut (en dan).
- **Vprašanje za pregled:** ali naj uporabnik nastavi cilj tudi za skupne kategorije? Ta spec to izključuje, glej [plan.md](plan.md).
