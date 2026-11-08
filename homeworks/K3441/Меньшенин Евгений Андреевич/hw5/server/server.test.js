import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createNotesServer } from './app.js'

const cleanups = []
afterEach(async () => { for (const cleanup of cleanups.splice(0).reverse()) await cleanup() })

async function setup(initial = []) {
  const directory = await mkdtemp(join(tmpdir(), 'lozhka-notes-test-'))
  cleanups.push(() => rm(directory, { recursive: true, force: true }))
  const file = join(directory, 'db.json')
  await writeFile(file, JSON.stringify({ notes: initial }))
  const server = createNotesServer({ file })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  cleanups.push(() => new Promise((resolve) => server.close(resolve)))
  return { url: `http://127.0.0.1:${server.address().port}/notes`, file }
}

test('GET /notes returns JSON and browser CORS headers', async () => {
  const note = { id: '1', name: 'Завтрак', text: 'Сырники', userId: 1 }
  const { url } = await setup([note])
  const response = await fetch(url)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), [note])
  assert.equal(response.headers.get('access-control-allow-origin'), '*')
})

test('POST /notes validates, assigns id, persists to disk and appears in GET', async () => {
  const { url, file } = await setup()
  const note = { name: '  Тесто  ', text: '  Охладить перед выпечкой.  ', userId: 1 }
  const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(note) })
  assert.equal(response.status, 201)
  const created = await response.json()
  assert.ok(created.id)
  assert.equal(created.name, 'Тесто')
  assert.equal(created.text, 'Охладить перед выпечкой.')
  assert.equal(created.userId, 1)
  assert.deepEqual((await (await fetch(url)).json()), [created])
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')).notes, [created])
})

test('invalid and malformed POST requests do not change the data', async () => {
  const { url } = await setup()
  for (const body of ['{', JSON.stringify({ name: ' ', text: 'draft' }), JSON.stringify({ name: 'x', text: '' })]) {
    const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
    assert.equal(response.status, 400)
  }
  assert.deepEqual(await (await fetch(url)).json(), [])
})
