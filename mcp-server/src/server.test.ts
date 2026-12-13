import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { ConfigError, readConfig, type FemtoConfig } from './config.js'
import { FemtoApiError, FemtoClient } from './femtoClient.js'
import { registerResources } from './resources.js'
import { registerTools } from './tools.js'

const config: FemtoConfig = { apiUrl: 'http://backend', email: 'agent@example.com', password: 'skrivnost', defaultTimeZone: 'Europe/Ljubljana' }
const CATEGORY_ID = '11111111-1111-4111-8111-111111111111'

type Call = { method: string; path: string; headers: Record<string, string>; body?: unknown }

/** Fake backend: session cookie on login, rotating CSRF token, scripted responses per "METHOD path". */
function fakeBackend(routes: Record<string, (call: Call) => { status: number; body?: unknown }>) {
  const calls: Call[] = []
  let session = 0
  const fetchImpl = (async (url: string, init: RequestInit) => {
    const path = url.replace(config.apiUrl, '')
    const call: Call = { method: init.method ?? 'GET', path, headers: init.headers as Record<string, string>, body: init.body ? JSON.parse(init.body as string) : undefined }
    calls.push(call)
    const key = `${call.method} ${path.split('?')[0]}`
    const headers = new Headers({ 'Content-Type': 'application/json' })
    if (key === 'GET /api/auth/csrf') {
      return new Response(JSON.stringify({ headerName: 'X-XSRF-TOKEN', token: `csrf-${session}` }), { headers })
    }
    if (key === 'POST /api/auth/login') {
      if (call.body && (call.body as { password: string }).password !== config.password) return new Response('{}', { status: 401, headers })
      session += 1
      headers.append('Set-Cookie', `JSESSIONID=s${session}; Path=/; HttpOnly`)
      return new Response(JSON.stringify({ email: config.email }), { headers })
    }
    const route = routes[key]
    if (!route) return new Response('{}', { status: 404, headers })
    const result = route(call)
    return new Response(result.body === undefined ? null : JSON.stringify(result.body), { status: result.status, headers })
  }) as typeof fetch
  return { calls, fetchImpl }
}

async function connect(client: FemtoClient) {
  const server = new McpServer({ name: 'test', version: '0.0.0' })
  registerTools(server, client, config)
  registerResources(server, client)
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
  await server.connect(serverTransport)
  const mcp = new Client({ name: 'test-client', version: '0.0.0' })
  await mcp.connect(clientTransport)
  return mcp
}

const text = (result: Awaited<ReturnType<Client['callTool']>>) => (result.content as { text: string }[])[0].text

describe('readConfig', () => {
  it('zahteva poverilnice agenta', () => {
    assert.throws(() => readConfig({}), ConfigError)
    assert.throws(() => readConfig({ FEMTO_AGENT_EMAIL: 'a@b.si', FEMTO_AGENT_PASSWORD: ' ' }), /FEMTO_AGENT_PASSWORD/)
  })

  it('uporabi privzete vrednosti in odreže končno poševnico', () => {
    const result = readConfig({ FEMTO_AGENT_EMAIL: 'a@b.si', FEMTO_AGENT_PASSWORD: 'x', FEMTO_API_URL: 'https://api.example.com/' })
    assert.equal(result.apiUrl, 'https://api.example.com')
    assert.equal(result.defaultTimeZone, 'Europe/Ljubljana')
    assert.throws(() => readConfig({ FEMTO_AGENT_EMAIL: 'a@b.si', FEMTO_AGENT_PASSWORD: 'x', FEMTO_API_URL: 'ftp://x' }), ConfigError)
  })
})

describe('FemtoClient', () => {
  it('se prijavi, pošlje sejo in CSRF žeton nove seje', async () => {
    const backend = fakeBackend({ 'POST /api/own-categories': () => ({ status: 201, body: { id: CATEGORY_ID } }) })
    await new FemtoClient(config, backend.fetchImpl).request('POST', '/api/own-categories', { name: 'Branje', dailyGoalMinutes: 30 })
    const post = backend.calls.at(-1)!
    assert.equal(post.headers.Cookie, 'JSESSIONID=s1')
    assert.equal(post.headers['X-XSRF-TOKEN'], 'csrf-1')
  })

  it('se ob 401 (potekla seja) prijavi znova enkrat', async () => {
    let first = true
    const backend = fakeBackend({
      'GET /api/categories': () => {
        if (first) { first = false; return { status: 401, body: { message: 'Neprijavljen.' } } }
        return { status: 200, body: [] }
      },
    })
    assert.deepEqual(await new FemtoClient(config, backend.fetchImpl).request('GET', '/api/categories'), [])
    assert.equal(backend.calls.filter(call => call.path === '/api/auth/login').length, 2)
  })

  it('ob vzporednih zahtevah deli eno prijavo, tudi po poteku seje', async () => {
    let expired = false
    const route = (call: Call) => expired && call.headers.Cookie === 'JSESSIONID=s1'
      ? { status: 401, body: {} } : { status: 200, body: [] }
    const backend = fakeBackend({ 'GET /api/categories': route, 'GET /api/own-categories': route })
    const client = new FemtoClient(config, backend.fetchImpl)
    const both = () => Promise.all([client.request('GET', '/api/categories'), client.request('GET', '/api/own-categories')])
    const logins = () => backend.calls.filter(call => call.path === '/api/auth/login').length
    await both()
    assert.equal(logins(), 1)
    expired = true
    await both()
    assert.equal(logins(), 2)
  })

  it('jasno sporoči napačne poverilnice', async () => {
    const backend = fakeBackend({})
    const client = new FemtoClient({ ...config, password: 'napačno' }, backend.fetchImpl)
    await assert.rejects(client.request('GET', '/api/categories'), (error: FemtoApiError) => /Prijava agentovega računa/.test(error.message))
  })
})

describe('MCP orodja in viri', () => {
  it('objavi orodja z opisi in shemami ter vire', async () => {
    const mcp = await connect(new FemtoClient(config, fakeBackend({}).fetchImpl))
    const { tools } = await mcp.listTools()
    assert.deepEqual(tools.map(tool => tool.name).sort(),
      ['create_activity', 'create_own_category', 'get_day_overview', 'get_goal_progress', 'list_categories'])
    for (const tool of tools) assert.ok(tool.description && tool.inputSchema)
    const { resources } = await mcp.listResources()
    assert.deepEqual(resources.map(resource => resource.uri).sort(), ['femto://categories', 'femto://data-model'])
    const model = await mcp.readResource({ uri: 'femto://data-model' })
    assert.match((model.contents[0] as { text: string }).text, /dailyGoalMinutes/)
  })

  it('get_goal_progress združi cilje in minute dneva', async () => {
    const backend = fakeBackend({
      'GET /api/own-categories': () => ({ status: 200, body: [{ id: CATEGORY_ID, name: 'Branje', dailyGoalMinutes: 30, own: true }] }),
      'GET /api/journal/day': () => ({ status: 200, body: { date: '2026-12-10', zone: 'Europe/Ljubljana', activities: [], totals: [{ categoryId: CATEGORY_ID, name: 'Branje', minutes: 45 }] } }),
    })
    const mcp = await connect(new FemtoClient(config, backend.fetchImpl))
    const result = await mcp.callTool({ name: 'get_goal_progress', arguments: { date: '2026-12-10' } })
    assert.equal(JSON.parse(text(result)).categories[0].percent, 150)
    assert.ok(backend.calls.some(call => call.path === '/api/journal/day?date=2026-12-10&zone=Europe%2FLjubljana'))
  })

  it('get_goal_progress v povprečju omeji preseženi cilj na 100 %', async () => {
    const goals = [['a', 60, 90], ['b', 120, 60], ['c', 30, 0]] as const
    const backend = fakeBackend({
      'GET /api/own-categories': () => ({ status: 200, body: goals.map(([id, goal]) => ({ id, name: id, dailyGoalMinutes: goal, own: true })) }),
      'GET /api/journal/day': () => ({ status: 200, body: { date: '2026-12-10', zone: 'Europe/Ljubljana', activities: [], totals: goals.map(([categoryId, , minutes]) => ({ categoryId, name: categoryId, minutes })) } }),
    })
    const mcp = await connect(new FemtoClient(config, backend.fetchImpl))
    const progress = JSON.parse(text(await mcp.callTool({ name: 'get_goal_progress', arguments: {} })))
    assert.deepEqual(progress.categories.map((category: { percent: number }) => category.percent), [150, 50, 0])
    assert.equal(progress.averagePercent, 50)
  })

  it('get_day_overview zavrne neobstoječ datum brez klica backenda', async () => {
    const backend = fakeBackend({})
    const mcp = await connect(new FemtoClient(config, backend.fetchImpl))
    const result = await mcp.callTool({ name: 'get_day_overview', arguments: { date: '2026-02-31' } })
    assert.equal(result.isError, true)
    assert.equal(backend.calls.length, 0)
  })

  it('create_own_category zavrne neveljaven cilj brez klica backenda', async () => {
    const backend = fakeBackend({})
    const mcp = await connect(new FemtoClient(config, backend.fetchImpl))
    const result = await mcp.callTool({ name: 'create_own_category', arguments: { name: 'Branje', dailyGoalMinutes: 2000 } })
    assert.equal(result.isError, true)
    assert.equal(backend.calls.length, 0)
  })

  it('create_activity preveri vrstni red časov in sporoči prekrivanje', async () => {
    const backend = fakeBackend({
      'POST /api/activities': () => ({ status: 400, body: { message: 'Aktivnost se prekriva.', overlaps: [{ title: 'Sestanek', startAt: '2026-12-10T18:00:00+01:00', endAt: '2026-12-10T19:00:00+01:00' }] } }),
    })
    const mcp = await connect(new FemtoClient(config, backend.fetchImpl))
    const base = { title: 'Branje', categoryId: CATEGORY_ID }

    const reversed = await mcp.callTool({ name: 'create_activity', arguments: { ...base, startAt: '2026-12-10T19:00:00+01:00', endAt: '2026-12-10T18:00:00+01:00' } })
    assert.equal(reversed.isError, true)
    assert.match(text(reversed), /Konec mora biti po začetku/)
    assert.equal(backend.calls.length, 0)

    const overlapping = await mcp.callTool({ name: 'create_activity', arguments: { ...base, startAt: '2026-12-10T18:00:00+01:00', endAt: '2026-12-10T18:30:00+01:00' } })
    assert.equal(overlapping.isError, true)
    assert.match(text(overlapping), /Sestanek[\s\S]*confirmOverlap: true/)
    const post = backend.calls.find(call => call.path === '/api/activities')!
    assert.deepEqual(post.body, { ...base, startAt: '2026-12-10T18:00:00+01:00', endAt: '2026-12-10T18:30:00+01:00', confirmOverlap: false, source: 'MANUAL' })
  })
})
