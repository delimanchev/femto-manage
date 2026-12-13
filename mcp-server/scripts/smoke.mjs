// Runs the built server over stdio against the isolated H2 backend, with a throwaway agent account.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

// Fixed to the isolated test backend, so the script can never write into a real database.
const apiUrl = 'http://127.0.0.1:8081'
const email = `agent-${randomUUID()}@example.test`
const password = randomUUID()

const csrfResponse = await fetch(`${apiUrl}/api/auth/csrf`)
const csrf = await csrfResponse.json()
const registered = await fetch(`${apiUrl}/api/auth/register`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    [csrf.headerName]: csrf.token,
    Cookie: csrfResponse.headers.getSetCookie().map(cookie => cookie.split(';')[0]).join('; '),
  },
  body: JSON.stringify({ email, password }),
})
assert.equal(registered.status, 201)

const mcp = new Client({ name: 'smoke', version: '1.0.0' })
await mcp.connect(new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL('../dist/index.js', import.meta.url))],
  env: { FEMTO_API_URL: apiUrl, FEMTO_AGENT_EMAIL: email, FEMTO_AGENT_PASSWORD: password },
}))

const call = async (name, args = {}) => {
  const result = await mcp.callTool({ name, arguments: args })
  console.log(`\n> ${name} ${JSON.stringify(args)}\n${result.content[0].text}`)
  return result
}
const data = result => {
  assert.ok(!result.isError, result.content[0].text)
  return JSON.parse(result.content[0].text)
}

try {
  const date = '2026-12-10'
  assert.deepEqual(data(await call('get_goal_progress', { date })).categories, [])
  assert.ok(data(await call('list_categories')).every(category => !category.own))
  const category = data(await call('create_own_category', { name: 'Branje', dailyGoalMinutes: 30 }))
  const activity = { title: 'Branje knjige', categoryId: category.id, startAt: `${date}T18:00:00+01:00`, endAt: `${date}T18:45:00+01:00` }
  data(await call('create_activity', activity))
  const overlap = await call('create_activity', activity)
  assert.ok(overlap.isError && overlap.content[0].text.includes('confirmOverlap'))
  assert.equal(data(await call('get_day_overview', { date })).activities.length, 1)
  const progress = data(await call('get_goal_progress', { date }))
  assert.equal(progress.categories[0].percent, 150)
  assert.equal(progress.averagePercent, 100)
  for (const uri of ['femto://data-model', 'femto://categories']) {
    assert.ok((await mcp.readResource({ uri })).contents[0].text.includes('dailyGoalMinutes'))
  }
  console.log('\nVsa orodja in vira delujejo.')
} finally {
  await mcp.close()
}
