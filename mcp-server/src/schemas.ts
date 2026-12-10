import { z } from 'zod'

const isTimeZone = (zone: string) => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone })
    return true
  } catch {
    return false
  }
}

export const dayInput = {
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Datum mora biti v obliki YYYY-MM-DD.').optional()
    .describe('Dan v obliki YYYY-MM-DD. Privzeto danes v izbranem časovnem pasu.'),
  timeZone: z.string().refine(isTimeZone, 'Neznan časovni pas (uporabi IANA ime, npr. Europe/Ljubljana).').optional()
    .describe('IANA časovni pas, npr. Europe/Ljubljana. Privzeto FEMTO_TIME_ZONE.'),
}

export const createOwnCategoryInput = {
  name: z.string().trim().min(1, 'Ime je obvezno.').max(100, 'Ime ima največ 100 znakov.')
    .describe('Ime lastne kategorije, npr. »Branje«.'),
  dailyGoalMinutes: z.number().int('Cilj mora biti celo število minut.').min(1).max(1440)
    .describe('Dnevni cilj v minutah, od 1 do 1440.'),
}

const offsetDateTime = z.iso.datetime({ offset: true, message: 'Čas mora biti ISO 8601 z odmikom, npr. 2026-12-10T09:00:00+01:00.' })

export const createActivityShape = {
  title: z.string().trim().min(1, 'Naziv je obvezen.').max(200, 'Naziv ima največ 200 znakov.')
    .describe('Naziv aktivnosti.'),
  startAt: offsetDateTime.describe('Začetek, ISO 8601 z odmikom časovnega pasu.'),
  endAt: offsetDateTime.describe('Konec, ISO 8601 z odmikom; mora biti po začetku.'),
  categoryId: z.uuid('categoryId mora biti UUID iz orodja list_categories.')
    .describe('ID kategorije iz orodja list_categories (skupna ali lastna).'),
  description: z.string().max(2000, 'Opis ima največ 2000 znakov.').optional().describe('Neobvezen opis.'),
  confirmOverlap: z.boolean().default(false)
    .describe('Nastavi na true samo, če je uporabnik izrecno potrdil prekrivanje z obstoječimi aktivnostmi.'),
}

export const createActivityInput = z.object(createActivityShape)
  .refine(input => Date.parse(input.endAt) > Date.parse(input.startAt), { message: 'Konec mora biti po začetku.', path: ['endAt'] })

export const todayIn = (timeZone: string, now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
