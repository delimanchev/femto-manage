# Specifikacija: pregled doseganja ciljev na domačem zaslonu

- **Uporabniška zgodba:** US-17 – Pregled doseganja ciljev ([docs/05-uporabniske-zgodbe.md](../../05-uporabniske-zgodbe.md))
- **Funkcionalnost:** FR-16 [MVP] ([docs/02-funkcionalnosti-in-obseg.md](../../02-funkcionalnosti-in-obseg.md))
- **Stanje:** potrjeno

## Zgodba

Kot uporabnik želim na domačem zaslonu videti dnevni napredek vsake kategorije glede na njen cilj, da lahko presodim, katerim področjem moram nameniti več časa.

## Izhodišče

Kartica »Ravnovesje dneva« na domačem zaslonu vsem uporabnikom prikazuje istih šest vzorčnih kategorij in stalno besedilo »63% povprečno«. Prave lastne kategorije s cilji in današnjimi minutami so po US-16 že na zaslonu »Cilji & kategorije«.

## Obseg

**V obsegu:**

- kartica »Ravnovesje dneva« s pravimi lastnimi kategorijami in današnjim časom,
- diagram in seznam z deležem cilja za vsako kategorijo ter povprečje dneva,
- prazno stanje, nalaganje in napaka s ponovnim poskusom,
- enak izračun deleža na domačem zaslonu in na zaslonu ciljev.

**Izven obsega:**

- cilji za skupne kategorije (odločitev iz [specifikacije 001](../001-lastne-kategorije-in-cilji/spec.md)),
- pregled za pretekle dni, tedenski trendi in obvestila,
- urejanje ciljev neposredno na domačem zaslonu,
- kartica »Dan v treh dejanjih«.

## Funkcionalne zahteve

- **FR-1:** Kartica prikaže vsako aktivno lastno kategorijo z imenom, doseženimi in ciljnimi minutami ter deležem cilja v odstotkih.
- **FR-2:** Doseženi čas je današnji seštevek potrjenih aktivnosti po pravilih dnevnega pregleda (lokalni dan, razdelitev čez polnoč).
- **FR-3:** Delež je doseženi čas / cilj, zaokrožen na celo število. Besedilo pokaže tudi vrednost nad 100 %, oblika diagrama pa je omejena na 100 %.
- **FR-4:** Povprečje dneva je povprečje deležev vseh prikazanih kategorij; posamezna kategorija prispeva največ 100 %, da presežen cilj ne skrije zanemarjenega.
- **FR-5:** Brez lastnih kategorij kartica namesto diagrama prikaže prazno stanje z gumbom za nastavitev ciljev.
- **FR-6:** Gumb »Vsi cilji« odpre seznam kategorij s cilji in napredkom.
- **FR-7:** Po spremembi aktivnosti ali cilja domači zaslon ob vrnitvi nanj prikaže nove vrednosti brez osveževanja strani.
- **FR-8:** Med nalaganjem in ob napaki kartica ne prikazuje ničel ali praznega stanja, ampak stanje nalaganja oziroma napako z gumbom »Poskusi znova«.

## Merila sprejemljivosti

- **AC-1** (US-17/1): Za vsako lastno kategorijo kartica prikaže ime, »dosežene / ciljne min« in delež. Aktivnosti drugih dni ne štejejo.
- **AC-2** (US-17/2): 60 min aktivnosti pri cilju 60 min pokaže 100 %, 60 min pri cilju 120 min pa 50 %.
- **AC-3** (US-17/3): Kategorija brez današnjih aktivnosti pokaže 0 %. Uporabnik brez lastnih kategorij vidi prazno stanje, gumb v njem odpre zaslon ciljev.
- **AC-4** (US-17/4): Po spremembi cilja s 120 na 60 min ali po dodani aktivnosti se delež na domačem zaslonu spremeni brez osvežitve strani. »Vsi cilji« odpre zaslon »Cilji & kategorije«.
- **AC-5:** Povprečje pri deležih 150 %, 50 % in 0 % je 50 %.
- **AC-6:** Ob neuspešnem nalaganju kartica prikaže napako; »Poskusi znova« po odpravljeni napaki prikaže podatke.
- **AC-7:** Vzorčnih kategorij in besedila »63% povprečno« ni več.

## Robni primeri in napake

- Ena ali dve kategoriji: radar nima ploskve, zato zadošča seznam z vrsticami napredka.
- Več kot osem kategorij: oznake radarja bi se prekrivale, zato se prikaže samo seznam.
- Dolgo ime (do 100 znakov) ne sme razširiti kartice ali biti odrezano brez znaka za skrajšanje; celotno ime ostane dostopno.
- Presežen cilj (npr. 150 %) ne sme segati iz diagrama.
- Diagram ne sme biti edini nosilec podatkov; seznam podaja iste vrednosti kot besedilo.

## Odprta vprašanja in predpostavke

- **Predpostavka:** »kategorija z nastavljenim ciljem« pomeni lastno kategorijo, ker skupne nimajo ciljev.
- **Predpostavka:** povprečje ni uteženo z dolžino cilja; vsako področje je enako pomembno.
