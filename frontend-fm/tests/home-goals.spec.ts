import { test, expect, type Page } from '@playwright/test'

test.use({ timezoneId: 'Europe/Ljubljana' })

async function write(page: Page, path: string, data: unknown, method = 'POST') {
  const csrf = await (await page.request.get('/api/auth/csrf')).json()
  const response = await page.request.fetch(`/api/${path}`, { method, headers: { [csrf.headerName]: csrf.token }, data })
  expect(response.ok()).toBe(true)
  return response.json()
}

async function login(page: Page) {
  await page.clock.setFixedTime(new Date('2026-11-12T12:00:00Z'))
  const email = `home-goals-${crypto.randomUUID()}@example.com`
  await write(page, 'auth/register', { email, password: 'long-password-123' })
  await page.goto('/')
  await page.getByLabel('E-pošta').fill(email)
  await page.getByLabel('Geslo', { exact: true }).fill('long-password-123')
  await page.getByRole('button', { name: 'Prijava' }).click()
  await expect(card(page)).toBeVisible()
}

const card = (page: Page) => page.getByRole('region', { name: 'Ravnovesje dneva' })
const goal = (page: Page, name: string) => card(page).getByRole('listitem').filter({ hasText: name })
const open = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
const addGoal = (page: Page, name: string, dailyGoalMinutes: number) => write(page, 'own-categories', { name, dailyGoalMinutes })
const addActivity = (page: Page, categoryId: string, startAt: string, endAt: string) =>
  write(page, 'activities', { title: 'Aktivnost', categoryId, startAt, endAt })

test('shows an empty state that opens the goals screen instead of sample data', async ({ page }) => {
  await login(page)
  await expect(card(page).getByText('Še nimaš kategorij z dnevnim ciljem.')).toBeVisible()
  await expect(card(page).getByText(/povprečno|Osebna rast/)).toHaveCount(0)
  await card(page).getByRole('button', { name: 'Nastavi cilje' }).click()
  await expect(page.getByRole('heading', { name: 'Cilji & kategorije.' })).toBeVisible()
})

test('shows today progress per goal and caps each goal in the average', async ({ page }, testInfo) => {
  await login(page)
  const learning = await addGoal(page, 'Učenje', 60)
  const sport = await addGoal(page, 'Šport', 120)
  const reading = await addGoal(page, 'Branje', 30)
  await addActivity(page, learning.id, '2026-11-12T07:00:00Z', '2026-11-12T08:30:00Z')
  await addActivity(page, sport.id, '2026-11-12T09:00:00Z', '2026-11-12T10:00:00Z')
  await addActivity(page, reading.id, '2026-11-11T09:00:00Z', '2026-11-11T10:00:00Z')
  await page.reload()

  await expect(goal(page, 'Učenje')).toContainText('90 / 60 min')
  await expect(goal(page, 'Učenje')).toContainText('150%')
  await expect(goal(page, 'Šport')).toContainText('60 / 120 min')
  await expect(goal(page, 'Šport')).toContainText('50%')
  await expect(goal(page, 'Branje')).toContainText('0 / 30 min')
  await expect(goal(page, 'Branje')).toContainText('0%')
  await expect(card(page).getByText('50% povprečno')).toBeVisible()
  await expect(card(page).getByTestId('goal-radar')).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('home-light.png'), fullPage: true })
  await page.evaluate(() => localStorage.setItem('femto-theme', 'dark'))
  await page.reload()
  await expect(card(page).getByTestId('goal-radar')).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('home-dark.png'), fullPage: true })
})

test('reflects a changed goal and a new activity without a page reload', async ({ page }) => {
  await login(page)
  const learning = await addGoal(page, 'Učenje', 120)
  await addActivity(page, learning.id, '2026-11-12T07:00:00Z', '2026-11-12T08:00:00Z')
  await page.reload()
  await expect(goal(page, 'Učenje')).toContainText('50%')

  await card(page).getByRole('button', { name: /Vsi cilji/ }).click()
  await expect(page.getByRole('article', { name: 'Učenje' }).getByText('50%')).toBeVisible()
  await page.getByRole('button', { name: 'Uredi Učenje' }).click()
  await page.getByLabel('Dnevni cilj (minute)').fill('60')
  await page.getByRole('button', { name: 'Shrani kategorijo' }).click()
  await expect(page.getByRole('article', { name: 'Učenje' }).getByText('100%')).toBeVisible()
  await open(page, 'Domov')
  await expect(goal(page, 'Učenje')).toContainText('100%')

  await open(page, 'Koledar')
  await page.getByRole('button', { name: /Dodaj aktivnost/ }).click()
  await page.getByLabel('Naziv').fill('Popoldansko učenje')
  await page.getByLabel('Začetek').fill('2026-11-12T10:00')
  await page.getByLabel('Konec').fill('2026-11-12T10:30')
  await page.getByLabel('Kategorija').selectOption({ label: 'Učenje' })
  await page.getByRole('button', { name: 'Potrdi aktivnost' }).click()
  await expect(page.getByText('Aktivnost shranjena')).toBeVisible()
  await open(page, 'Domov')
  await expect(goal(page, 'Učenje')).toContainText('90 / 60 min')
  await expect(goal(page, 'Učenje')).toContainText('150%')
})

test('shows a loading failure and recovers on retry', async ({ page }) => {
  await login(page)
  await addGoal(page, 'Učenje', 60)
  await page.route('**/api/own-categories', route => route.fulfill({ status: 500, json: {} }))
  await page.reload()
  await expect(card(page).getByRole('alert')).toContainText('Ciljev ni bilo mogoče naložiti.')
  await expect(card(page).getByText('Še nimaš kategorij')).toHaveCount(0)
  await page.unroute('**/api/own-categories')
  await card(page).getByRole('button', { name: 'Poskusi znova' }).click()
  await expect(goal(page, 'Učenje')).toContainText('0 / 60 min')
})

test('replaces the radar with the list for too few or too many goals and fits long names', async ({ page }, testInfo) => {
  await login(page)
  const longName = 'Zelo dolgo ime kategorije '.repeat(4).slice(0, 100).trim()
  await addGoal(page, longName, 60)
  await page.reload()
  await expect(goal(page, longName)).toBeVisible()
  await expect(card(page).getByTestId('goal-radar')).toHaveCount(0)

  for (let index = 1; index <= 7; index++) await addGoal(page, `Ustvarjanje ${index}`, 60)
  await page.reload()
  await expect(card(page).getByRole('listitem')).toHaveCount(8)
  await expect(card(page).getByTestId('goal-radar')).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('home-eight.png'), fullPage: true })

  await addGoal(page, 'Deveta', 60)
  await page.reload()
  await expect(card(page).getByRole('listitem')).toHaveCount(9)
  await expect(card(page).getByTestId('goal-radar')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})
