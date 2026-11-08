import assert from 'node:assert/strict'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

// Run against the local app started with npm start. The database is restored in finally.
const root = new URL('../', import.meta.url)
const database = new URL('.data/db.json', root)
const original = await readFile(database, 'utf8')
const initialNotes = JSON.parse(original).notes
const screenshotDirectory = new URL('screenshots/', root)
await mkdir(screenshotDirectory, { recursive: true })
await mkdir(new URL('evidence/', root), { recursive: true })
const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({ viewport: { width: 1440, height: 1150 }, deviceScaleFactor: 1 })
const page = await context.newPage()
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
const capture = (name, locator) => (locator ?? page).screenshot({ path: fileURLToPath(new URL(name, screenshotDirectory)), ...(locator ? {} : { fullPage: true }) })
const checks = []

try {
  await page.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle' })
  await page.locator('article').first().waitFor()
  assert.equal(await page.locator('article').count(), initialNotes.length)
  await capture('01-notes-page-desktop.png')
  await capture('02-note-card-component.png', page.locator('article').first())
  await capture('03-note-form-component.png', page.locator('.editor-panel'))
  checks.push('mounted GET renders the real API notes and NoteCard props')

  const name = 'Хрустящий хлеб к ужину'
  const text = 'Сбрызнуть хлеб водой и прогреть 7 минут при 180 °C. Подать с оливковым маслом.'
  await page.getByLabel('Название', { exact: false }).fill(name)
  await page.getByLabel('Что стоит запомнить', { exact: false }).fill(text)
  await capture('04-note-form-filled.png', page.locator('.editor-panel'))
  const post = page.waitForResponse((response) => response.url() === 'http://localhost:3000/notes' && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'Сохранить заметку' }).click()
  assert.equal((await post).status(), 201)
  await page.getByRole('heading', { name, exact: true }).waitFor()
  assert.equal(await page.locator('#note-name').inputValue(), '')
  assert.equal(await page.locator('#note-text').inputValue(), '')
  assert.equal(await page.locator('article').count(), initialNotes.length + 1)
  await capture('05-created-note-and-reset.png')
  checks.push('real POST 201 followed by GET renders the created note and clears both inputs')

  await page.getByRole('button', { name: 'Сохранить заметку' }).click()
  await page.locator('[data-testid="validation-error"]').waitFor()
  const notesAfterEmptySubmit = await (await fetch('http://localhost:3000/notes')).json()
  assert.equal(notesAfterEmptySubmit.length, initialNotes.length + 1)
  checks.push('empty second submission does not reuse the cleared reactive model or create a duplicate')

  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('heading', { name, exact: true }).waitFor()
  const cached = await page.evaluate(() => JSON.parse(localStorage.getItem('lozhka_hw5_notes')))
  assert.equal(cached.notes.length, initialNotes.length + 1)
  await context.route('http://localhost:3000/notes', (route) => route.abort('connectionrefused'))
  await page.reload({ waitUntil: 'networkidle' })
  await page.locator('[data-testid="load-error"]').waitFor()
  assert.equal(await page.locator('article').count(), initialNotes.length + 1)
  assert.equal(await page.locator('[data-testid="empty-state"]').count(), 0)
  await capture('06-offline-cached-notes.png')
  checks.push('after reload, Pinia persistence keeps cards visible when API requests are blocked')
  await context.unroute('http://localhost:3000/notes')
  await page.getByRole('button', { name: 'Попробовать снова' }).click()
  await page.locator('[data-testid="load-error"]').waitFor({ state: 'hidden' })
  checks.push('retry recovers the real API list')

  await writeFile(database, JSON.stringify({ notes: [] }, null, 2) + '\n')
  await page.reload({ waitUntil: 'networkidle' })
  await page.locator('[data-testid="empty-state"]').waitFor()
  assert.equal(await page.locator('article').count(), 0)
  await capture('07-empty-state.png')
  checks.push('real GET [] displays the empty state and replaces the cached list')

  await writeFile(database, original)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.reload({ waitUntil: 'networkidle' })
  await page.locator('article').first().waitFor()
  const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  assert.equal(hasOverflow, false)
  await capture('08-notes-page-mobile.png')
  checks.push('390px mobile viewport has no horizontal overflow')
  assert.deepEqual(errors, [])
  checks.push('no uncaught browser JavaScript errors')
  const result = { checkedAt: new Date().toISOString(), browser: `Chromium ${browser.version()}`, baseURL: 'http://127.0.0.1:8080/', viewport: { desktop: '1440×1150', mobile: '390×844' }, checks, screenshots: 8, pageErrors: errors, note: 'Offline scenario blocks API requests in Playwright; empty state uses a temporary empty local database. Original database restored.' }
  await writeFile(new URL('evidence/browser-check.json', root), JSON.stringify(result, null, 2) + '\n')
  console.log(JSON.stringify(result, null, 2))
} finally {
  await writeFile(database, original)
  await browser.close()
}
