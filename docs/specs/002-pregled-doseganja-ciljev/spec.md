# Specifikacija: pregled doseganja ciljev na domačem zaslonu

- **Uporabniška zgodba:** US-17 – Pregled doseganja ciljev ([docs/05-uporabniske-zgodbe.md](../../05-uporabniske-zgodbe.md))
- **Funkcionalnost:** FR-16 [MVP] ([docs/02-funkcionalnosti-in-obseg.md](../../02-funkcionalnosti-in-obseg.md))
- **Odvisnost:** US-16 ([specifikacija 001](../001-lastne-kategorije-in-cilji/spec.md)), že implementirana
- **Stanje:** osnutek za pregled

## Zgodba

Kot uporabnik želim na domačem zaslonu videti dnevni napredek vsake kategorije glede na njen cilj, da lahko presodim, katerim področjem moram nameniti več časa.

## Izhodišče

Diagram »Ravnovesje dneva« na domačem zaslonu prikazuje šest fiksnih vzorčnih kategorij in nespremenljiv napis »63 % povprečno«. Uporabnikove lastne kategorije z dnevnimi cilji in današnji seštevki potrjenih aktivnosti so po US-16 že na voljo prek API-ja in se prikazujejo na zaslonu »Cilji & kategorije«.

## Obseg

**V obsegu:**

- diagram na domačem zaslonu s pravimi lastnimi kategorijami, cilji in današnjimi doseženimi minutami,
- delež cilja za vsako kategorijo in povprečni delež,
- prazno stanje, kadar uporabnik nima kategorij s cilji,
- posodobitev prikaza po spremembi aktivnosti ali cilja.

**Izven obsega:**

- spremembe backenda ali podatkovnega modela,
- cilji za skupne kategorije (odločitev pri US-16),
- pregled za pretekle dneve ali tedenski pregled.

## Funkcionalne zahteve

- **FR-1:** Diagram prikaže vsako aktivno lastno kategorijo prijavljenega uporabnika z imenom in deležem doseganja dnevnega cilja.
- **FR-2:** Delež kategorije je današnji doseženi čas potrjenih aktivnosti te kategorije, deljen z njenim dnevnim ciljem, po enakih pravilih kot dnevni pregled (vključno z delitvijo aktivnosti čez polnoč). Prikazan je v odstotkih, zaokroženo na celo število.
- **FR-3:** Kategorija brez današnjih aktivnosti ima delež 0 %.
- **FR-4:** Delež nad 100 % je prikazan kot številka (npr. 150 %), oblika diagrama pa je omejena na 100 %.
- **FR-5:** Ob diagramu je povprečni delež vseh prikazanih kategorij, pri čemer vsaka kategorija prispeva največ 100 %.
- **FR-6:** Če uporabnik nima kategorij s cilji, zaslon namesto diagrama prikaže prazno stanje z gumbom za nastavitev kategorij in ciljev, ki odpre zaslon »Cilji & kategorije«.
- **FR-7:** Gumb ob diagramu (»Vsi cilji«) odpre zaslon »Cilji & kategorije« s seznamom kategorij, ciljev in napredka.
- **FR-8:** Po spremembi potrjenih aktivnosti ali dnevnega cilja domači zaslon ob naslednjem prikazu pokaže posodobljen napredek brez ponovnega nalaganja strani.
- **FR-9:** Diagram je berljiv tudi pri eni ali dveh kategorijah.

## Merila sprejemljivosti

Merila 1–4 so iz US-17, razčlenjena v preverljive trditve.

- **AC-1:** Za vsako lastno kategorijo s ciljem je na domačem zaslonu prikazano ime in delež doseženega dnevnega časa. Upoštevane so samo potrjene aktivnosti današnjega dne.
- **AC-2:** Ena ura aktivnosti v kategoriji s ciljem 60 minut pomeni 100 %. Ena ura v kategoriji s ciljem 120 minut pomeni 50 %.
- **AC-3:** Kategorija brez današnjih aktivnosti kaže 0 %. Uporabnik brez kategorij vidi prazno stanje z gumbom, ki odpre zaslon ciljev.
- **AC-4:** Po dodani aktivnosti ali spremenjenem cilju domači zaslon pokaže nov delež. Gumb »Vsi cilji« odpre seznam kategorij s cilji in napredkom.
- **AC-5:** Vzorčnih podatkov (fiksne kategorije, »63 % povprečno«) ni več na domačem zaslonu.

## Robni primeri in napake

- Ena ali dve kategoriji: prikaz ne sme biti izrojen (npr. prazen ali zložen v črto).
- Veliko kategorij (npr. 8 ali več): imena ostanejo berljiva.
- Aktivnost čez polnoč se šteje samo z delom, ki pade v današnji dan.
- Izbrisana kategorija se ne prikaže.
- Napaka pri nalaganju: prikaže se sporočilo z možnostjo ponovnega poskusa, ostali deli domačega zaslona delujejo naprej.

## Odprta vprašanja in predpostavke

- **Predpostavka:** povprečje omejuje vsako kategorijo na 100 %, da ena presežena kategorija ne skrije zaostanka drugih.
- **Predpostavka:** »današnji dan« je po časovnem pasu brskalnika, kot pri dnevnem pregledu.
