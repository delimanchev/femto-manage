import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import type { FemtoConfig } from './config.js'
import { FemtoApiError, type FemtoClient } from './femtoClient.js'
import { createActivityInput, createActivityShape, createOwnCategoryInput, dayInput, todayIn } from './schemas.js'

type Category = { id: string; code: string; name: string; active: boolean; own: boolean; dailyGoalMinutes: number | null }
type DailyJournal = {
  date: string
  zone: string
  activities: { id: string; title: string; categoryName: string; startAt: string; endAt: string; durationMinutes: number }[]
  totals: { categoryId: string; name: string; minutes: number }[]
}

const json = (data: unknown): CallToolResult => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] })

function failure(error: unknown): CallToolResult {
  if (!(error instanceof FemtoApiError)) throw error
  const lines = [error.message]
  for (const [field, message] of Object.entries(error.fields)) lines.push(`- ${field}: ${message}`)
  if (error.overlaps.length) {
    lines.push('Prekrivanje z obstoječimi aktivnostmi:')
    for (const overlap of error.overlaps) lines.push(`- ${overlap.title} (${overlap.startAt} – ${overlap.endAt})`)
    lines.push('Vprašaj uporabnika; če prekrivanje potrdi, ponovi klic s confirmOverlap: true.')
  }
  return { isError: true, content: [{ type: 'text', text: lines.join('\n') }] }
}

async function guarded(action: () => Promise<CallToolResult>): Promise<CallToolResult> {
  try {
    return await action()
  } catch (error) {
    return failure(error)
  }
}

export function registerTools(server: McpServer, client: FemtoClient, config: FemtoConfig) {
  const dayPath = (date: string | undefined, timeZone: string | undefined) => {
    const zone = timeZone ?? config.defaultTimeZone
    return `/api/journal/day?date=${date ?? todayIn(zone)}&zone=${encodeURIComponent(zone)}`
  }

  server.registerTool('list_categories', {
    title: 'Seznam kategorij',
    description: 'Vrne aktivne kategorije agentovega računa: skupne (own: false) in lastne z dnevnim ciljem (own: true). '
      + 'ID kategorije potrebuješ za create_activity.',
    annotations: { readOnlyHint: true },
  }, () => guarded(async () => json(await client.request<Category[]>('GET', '/api/categories'))))

  server.registerTool('get_day_overview', {
    title: 'Pregled dneva',
    description: 'Vrne potrjene aktivnosti izbranega dne in seštevek minut po kategorijah. '
      + 'Aktivnosti čez polnoč so razdeljene po dnevih.',
    inputSchema: dayInput,
    annotations: { readOnlyHint: true },
  }, ({ date, timeZone }) => guarded(async () => json(await client.request<DailyJournal>('GET', dayPath(date, timeZone)))))

  server.registerTool('get_goal_progress', {
    title: 'Napredek dnevnih ciljev',
    description: 'Za vsako lastno kategorijo vrne dnevni cilj, dosežene minute in delež v odstotkih za izbrani dan '
      + 'ter povprečje averagePercent (enako kot kartica »Ravnovesje dneva«; brez ciljev je null).',
    inputSchema: dayInput,
    annotations: { readOnlyHint: true },
  }, ({ date, timeZone }) => guarded(async () => {
    const [own, journal] = await Promise.all([
      client.request<Category[]>('GET', '/api/own-categories'),
      client.request<DailyJournal>('GET', dayPath(date, timeZone)),
    ])
    const minutes = new Map(journal.totals.map(total => [total.categoryId, total.minutes]))
    const categories = own.map(category => {
      const achieved = minutes.get(category.id) ?? 0
      const goal = category.dailyGoalMinutes ?? 0
      return { id: category.id, name: category.name, goalMinutes: goal, minutes: achieved, percent: goal ? Math.round(achieved / goal * 100) : 0 }
    })
    // Same rule as the home screen: an exceeded goal counts for at most 100 %.
    const capped = categories.reduce((sum, category) => sum + Math.min(category.percent, 100), 0)
    return json({
      date: journal.date,
      zone: journal.zone,
      averagePercent: categories.length ? Math.round(capped / categories.length) : null,
      categories,
    })
  }))

  server.registerTool('create_own_category', {
    title: 'Ustvari lastno kategorijo',
    description: 'Ustvari lastno kategorijo agentovega računa z imenom in dnevnim ciljem v minutah. '
      + 'Pred klicem z list_categories preveri, ali kategorija s tem imenom že obstaja (backend dvojnikov ne zavrne).',
    inputSchema: createOwnCategoryInput,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  }, input => guarded(async () => json(await client.request<Category>('POST', '/api/own-categories', input))))

  server.registerTool('create_activity', {
    title: 'Zabeleži aktivnost',
    description: 'Shrani potrjeno aktivnost v dnevnik agentovega računa. Čas mora biti ISO 8601 z odmikom, konec po začetku. '
      + 'Ob prekrivanju z obstoječimi aktivnostmi vrne napako s seznamom prekrivanj; confirmOverlap: true uporabi samo po potrditvi uporabnika.',
    inputSchema: createActivityShape,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  }, input => guarded(async () => {
    const parsed = createActivityInput.safeParse(input)
    if (!parsed.success) {
      return { isError: true, content: [{ type: 'text', text: parsed.error.issues.map(issue => `- ${issue.path.join('.')}: ${issue.message}`).join('\n') }] }
    }
    return json(await client.request('POST', '/api/activities', { ...parsed.data, source: 'MANUAL' }))
  }))
}
