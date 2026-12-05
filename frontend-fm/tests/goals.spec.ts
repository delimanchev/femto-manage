import { test, expect } from '@playwright/test'

test('manages own categories with daily goals and offers them for new activities', async ({ page }, testInfo) => {
  const email = `goals-${crypto.randomUUID()}@example.com`
  const csrf = await (await page.request.get('/api/auth/csrf')).json()
  await page.request.post('/api/auth/register', { headers: { [csrf.headerName]: csrf.token }, data: { email, password: 'long-password-123' } })
  await page.goto('/')
  await page.getByLabel('E-pošta').fill(email)
  await page.getByLabel('Geslo', { exact: true }).fill('long-password-123')
  await page.getByRole('button', { name: 'Prijava' }).click()

  await page.getByRole('button', { name: 'Cilji', exact: true }).click()
  await expect(page.getByText('Še nimaš kategorij')).toBeVisible()

  await page.getByRole('button', { name: /Dodaj kategorijo/ }).click()
  await page.getByLabel('Dnevni cilj (minute)').fill('0')
  await page.getByRole('button', { name: 'Shrani kategorijo' }).click()
  await expect(page.getByText('Ime je obvezno.')).toBeVisible()
  await expect(page.getByText(/Dnevni cilj mora biti celo število/)).toBeVisible()

  await page.getByLabel('Ime kategorije').fill('Plezanje')
  await page.getByLabel('Dnevni cilj (minute)').fill('45')
  await page.getByRole('button', { name: 'Shrani kategorijo' }).click()
  const item = page.getByRole('article', { name: 'Plezanje' })
  await expect(item.getByText('45 min dnevno')).toBeVisible()
  await expect(item.getByText('0 / 45 min')).toBeVisible()

  await page.getByRole('button', { name: 'Uredi Plezanje' }).click()
  await page.getByLabel('Dnevni cilj (minute)').fill('90')
  await page.getByRole('button', { name: 'Shrani kategorijo' }).click()
  await expect(item.getByText('90 min dnevno')).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Cilji', exact: true }).click()
  await expect(page.getByRole('article', { name: 'Plezanje' }).getByText('90 min dnevno')).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('goals.png'), fullPage: true })

  await page.getByRole('button', { name: 'Koledar', exact: true }).click()
  await page.getByRole('button', { name: /Dodaj aktivnost/ }).click()
  await expect(page.getByLabel('Kategorija').getByRole('option', { name: 'Plezanje' })).toHaveCount(1)
  await page.getByRole('button', { name: 'Prekliči' }).click()

  await page.getByRole('button', { name: 'Cilji', exact: true }).click()
  await page.getByRole('button', { name: 'Izbriši Plezanje' }).click()
  await page.getByRole('button', { name: 'Potrdi brisanje' }).click()
  await expect(page.getByText('Še nimaš kategorij')).toBeVisible()

  await page.getByRole('button', { name: 'Koledar', exact: true }).click()
  await page.getByRole('button', { name: /Dodaj aktivnost/ }).click()
  await expect(page.getByLabel('Kategorija').getByRole('option', { name: 'Plezanje' })).toHaveCount(0)
})
