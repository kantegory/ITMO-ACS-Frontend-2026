const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { createServer } = require('../server.cjs')
test('API: чтение, вход, регистрация, права владельца и сохранение', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prigotovili-api-'))
  const file = path.join(dir, 'db.json')
  fs.copyFileSync(path.join(__dirname, '../db.seed.json'), file)
  const server = createServer(file).listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  const base = 'http://127.0.0.1:' + server.address().port
  const req = async (url, method = 'GET', body, token) => {
    const res = await fetch(base + url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: await res.json() }
  }
  try {
    assert.equal((await req('/recipes')).body.length, 4)
    assert.equal((await req('/ingredients')).body.length, 205)
    assert.equal((await req('/users')).status, 401)
    assert.equal((await req('/db')).status, 404)
    assert.equal(
      (
        await req('/recipes', 'POST', {
          title: 'Нет доступа',
          authorId: 3,
          userId: 3,
          steps: [],
        })
      ).status,
      401,
    )
    assert.equal(
      (
        await req('/login', 'POST', {
          email: 'demo@prigotovili.local',
          password: 'wrong',
        })
      ).status,
      400,
    )
    const login = await req('/login', 'POST', {
      email: 'demo@prigotovili.local',
      password: 'gotovim123',
    })
    assert.equal(login.status, 200)
    assert.ok(login.body.accessToken)
    assert.equal(login.body.user.password, undefined)
    const token = login.body.accessToken
    const registration = await req('/register', 'POST', {
      email: 'test@example.com',
      password: 'test1234',
      name: 'Тест',
    })
    assert.equal(registration.status, 201)
    const other = registration.body.accessToken
    const r = {
      id: 100,
      title: 'Тестовый рецепт',
      authorId: 3,
      userId: 3,
      steps: [{ title: 'Шаг', text: 'Готовить' }],
    }
    assert.equal((await req('/recipes', 'POST', r, token)).status, 201)
    assert.equal(
      (await req('/recipes/100', 'PATCH', { title: 'Чужая правка' }, other))
        .status,
      403,
    )
    assert.equal(
      (await req('/recipes/100', 'PATCH', { userId: 4 }, token)).status,
      403,
    )
    assert.equal(
      (await req('/recipes/100', 'PATCH', { title: 'Мой рецепт' }, token))
        .status,
      200,
    )
    assert.equal(
      (
        await req(
          '/comments',
          'POST',
          {
            recipeId: 100,
            userId: 3,
            text: 'Получилось',
            date: new Date().toISOString(),
          },
          token,
        )
      ).status,
      201,
    )
    assert.equal(
      (await req('/social/3', 'PATCH', { saved: [100] }, token)).status,
      200,
    )
    assert.equal(
      (await req('/social/3', 'PATCH', { saved: [] }, other)).status,
      403,
    )
    const saved = JSON.parse(fs.readFileSync(file, 'utf8'))
    assert.equal(saved.recipes.find((x) => x.id === 100).title, 'Мой рецепт')
    assert.deepEqual(saved.social.find((x) => x.id === 3).saved, [100])
  } finally {
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
