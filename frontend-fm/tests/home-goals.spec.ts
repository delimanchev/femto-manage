import { test, expect, type Page } from '@playwright/test'

const todayAt = (hour: number) => {
  const date = new Date()
  date.setHours(hour, 0, 0, 0)
  return date.toISOString()
}

async function api(page: Page, method: 'POST' | 'PUT', path: string, data: unknown) {
  const csrf = await (await page.request.get('/api/auth/csrf')).json()
  const response = await page.request.fetch(`/api/${path}`, { method, headers: { [csrf.headerName]: csrf.token }, data })
  expect(response.ok(), `${method} ${path}`).toBeTruthy()
  return response.json()
}

async function categoryWithActivity(page: Page, name: string, goal: number, hour?: number) {
  const category = await api(page, 'POST', 'own-categories', { name, dailyGoalMinutes: goal })
  if (hour !== undefined) {
    await api(page, 'POST', 'activities', { title: name, startAt: todayAt(hour), endAt: todayAt(hour + 1), categoryId: category.id, confirmOverlap: false })
  }
}

test('home balance shows real goal progress, empty state and updates after changes', async ({ page }, testInfo) => {
  const email = `home-goals-${crypto.randomUUID()}@example.com`
  const csrf = await (await page.request.get('/api/auth/csrf')).json()
  await page.request.post('/api/auth/register', { headers: { [csrf.headerName]: csrf.token }, data: { email, password: 'long-password-123' } })
  await page.goto('/')
  await page.getByLabel('E-pošta').fill(email)
  await page.getByLabel('Geslo', { exact: true }).fill('long-password-123')
  await page.getByRole('button', { name: 'Prijava' }).click()

  const balance = page.getByRole('region', { name: 'Ravnovesje dneva' })
  await expect(balance.getByText('Še nimaš kategorij z dnevnimi cilji.')).toBeVisible()
  await expect(page.getByText(/63\s?% povprečno/)).toHaveCount(0)
  await balance.getByRole('button', { name: 'Nastavi kategorije in cilje' }).click()
  await expect(page.getByRole('heading', { name: 'Cilji & kategorije.', exact: true })).toBeVisible()

  await categoryWithActivity(page, 'Plezanje', 60, 1)
  await page.getByRole('button', { name: 'Domov', exact: true }).click()
  await expect(balance.getByText('Plezanje · 100 %')).toBeVisible()
  await expect(balance.getByText('100% povprečno')).toBeVisible()

  await categoryWithActivity(page, 'Branje', 120, 2)
  await categoryWithActivity(page, 'Joga', 30)
  await page.getByRole('button', { name: 'Cilji', exact: true }).click()
  await page.getByRole('button', { name: 'Domov', exact: true }).click()
  await expect(balance.getByRole('img', { name: 'Doseganje dnevnih ciljev po kategorijah' })).toBeVisible()
  await expect(balance.getByText('Branje · 50 %')).toBeVisible()
  await expect(balance.getByText('Joga · 0 %')).toBeVisible()
  await expect(balance.getByText('50% povprečno')).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('home-goals.png'), fullPage: true })

  await balance.getByRole('button', { name: /Vsi cilji/ }).click()
  await expect(page.getByRole('article', { name: 'Plezanje' })).toBeVisible()
  await page.getByRole('button', { name: 'Uredi Plezanje' }).click()
  await page.getByLabel('Dnevni cilj (minute)').fill('120')
  await page.getByRole('button', { name: 'Shrani kategorijo' }).click()
  await page.getByRole('button', { name: 'Domov', exact: true }).click()
  await expect(balance.getByText('Plezanje · 50 %')).toBeVisible()
  await expect(balance.getByText('33% povprečno')).toBeVisible()
})
