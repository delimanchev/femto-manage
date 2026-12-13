import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { FemtoClient } from './femtoClient.js'

export const DATA_MODEL = `# FemtoManage – podatkovni model za agenta

## Kategorija
- Skupna kategorija (own: false): enaka za vse uporabnike, nima dnevnega cilja.
- Lastna kategorija (own: true): pripada agentovemu računu, ima ime (1–100 znakov)
  in dnevni cilj dailyGoalMinutes (1–1440 minut).

## Aktivnost
- Potrjen zapis porabe časa: title (1–200), startAt in endAt (ISO 8601 z odmikom, konec po začetku),
  categoryId (skupna ali lastna kategorija), neobvezen description (do 2000 znakov).
- Aktivnosti se ne smejo prekrivati brez potrditve uporabnika (confirmOverlap: true).
- Aktivnost čez polnoč se v dnevnem pregledu razdeli po dnevih.

## Dnevni cilji
- Delež cilja = minute aktivnosti v lastni kategoriji ta dan / dailyGoalMinutes · 100 (lahko preseže 100 %).
- Domači zaslon prikaže te deleže v kartici »Ravnovesje dneva«. V povprečju vsaka kategorija šteje največ 100 %.

## Pravila za agenta
- Pred create_activity pridobi categoryId z list_categories.
- Backend ne preprečuje dveh lastnih kategorij z enakim imenom: pred create_own_category preveri, ali kategorija že obstaja.
- Časovni pas: privzeto Europe/Ljubljana (FEMTO_TIME_ZONE), čase pošiljaj z ustreznim odmikom.
- Pisanje (create_*) izvajaj samo, kadar to uporabnik zahteva.
`

export function registerResources(server: McpServer, client: FemtoClient) {
  server.registerResource('data-model', 'femto://data-model', {
    title: 'Podatkovni model FemtoManage',
    description: 'Entitete, omejitve in pravila, ki jih mora agent upoštevati pri klicih orodij.',
    mimeType: 'text/markdown',
  }, uri => ({ contents: [{ uri: uri.href, mimeType: 'text/markdown', text: DATA_MODEL }] }))

  server.registerResource('categories', 'femto://categories', {
    title: 'Kategorije agentovega računa',
    description: 'Trenutne aktivne kategorije (skupne in lastne z dnevnimi cilji) kot JSON.',
    mimeType: 'application/json',
  }, async uri => ({
    contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(await client.request('GET', '/api/categories'), null, 2) }],
  }))
}
