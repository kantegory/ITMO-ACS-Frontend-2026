const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

test('catalog, authorization, booking ownership and cancellation', async () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'reserva-lab2-'));
  process.env.DB_FILE = path.join(temp, 'db.json');
  fs.copyFileSync(path.join(__dirname, 'db.json'), process.env.DB_FILE);
  const server = require('./server');
  const listener = server.listen(0);
  await new Promise(resolve => listener.once('listening', resolve));
  const base = `http://127.0.0.1:${listener.address().port}`;
  const call = async (route, method = 'GET', body, token) => {
    const response = await fetch(`${base}${route}`, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
    return { status: response.status, data: response.status === 204 ? null : await response.json() };
  };
  try {
    assert.equal((await fetch(`${base}/index.html`)).status, 200);
    assert.equal((await fetch(`${base}/db.json`)).status, 404);
    const catalog = await call('/api/restaurants');
    assert.equal(catalog.status, 200);
    assert.equal(catalog.data.length, 4);
    assert.equal((await call('/api/restaurants/leaves')).data.name, 'Листва');
    const filtered = async entries => (await call(`/api/restaurants?${new URLSearchParams(entries)}`)).data.map(item => item.id);
    assert.deepEqual(await filtered([['cuisine', 'Европейская']]), ['supper', 'mint']);
    assert.deepEqual(await filtered([['cuisine', 'Европейская'], ['cuisine', 'Авторская']]), ['leaves', 'supper', 'mint']);
    assert.deepEqual(await filtered([['location', 'Центр'], ['maxPrice', '1500'], ['q', 'МЯ']]), ['mint']);
    assert.equal((await call('/api/restaurants?q=nonexistent')).data.length, 0);
    assert.equal((await call('/api/restaurants?maxPrice=bad')).status, 400);
    assert.equal((await call('/api/bookings')).status, 401);
    assert.equal((await call('/api/users')).status, 404);
    const alice = await call('/api/auth/register', 'POST', { name: 'Алиса', email: 'alice@example.com', password: 'secret1' });
    assert.equal(alice.status, 201);
    assert.equal(alice.data.user.passwordHash, undefined);
    const bob = await call('/api/auth/register', 'POST', { name: 'Борис', email: 'bob@example.com', password: 'secret2' });
    assert.equal(bob.status, 201);
    assert.equal((await call('/api/auth/register', 'POST', { name: 'Алиса', email: 'ALICE@example.com', password: 'secret1' })).status, 409);
    assert.equal((await call('/api/auth/login', 'POST', { email: 'alice@example.com', password: 'wrong' })).status, 401);
    const login = await call('/api/auth/login', 'POST', { email: 'alice@example.com', password: 'secret1' });
    assert.equal(login.status, 200);
    const profile = await call('/api/profile', 'PATCH', { name: 'Алиса Л.', email: 'alice@example.com', phone: '+79991234567' }, alice.data.token);
    assert.equal(profile.data.name, 'Алиса Л.');
    assert.equal((await call('/api/auth/me', 'GET', null, alice.data.token)).data.phone, '+79991234567');
    const date = new Date(Date.now() + 86400000 * 3);
    const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const booking = await call('/api/bookings', 'POST', { place: 'leaves', date: day, time: '19:00', guests: 2, name: 'Алиса', phone: '+79991234567' }, alice.data.token);
    assert.equal(booking.status, 201);
    assert.equal((await call('/api/bookings', 'GET', null, bob.data.token)).data.length, 0);
    assert.equal((await call(`/api/bookings/${booking.data.id}`, 'PATCH', { status: 'cancelled' }, bob.data.token)).status, 404);
    assert.equal((await call(`/api/bookings/${booking.data.id}`, 'PATCH', { status: 'cancelled' }, alice.data.token)).status, 200);
    assert.equal((await call('/api/bookings', 'GET', null, alice.data.token)).data[0].status, 'cancelled');
    await call('/api/auth/logout', 'POST', null, alice.data.token);
    assert.equal((await call('/api/auth/me', 'GET', null, alice.data.token)).status, 401);
  } finally {
    await new Promise(resolve => listener.close(resolve));
    fs.rmSync(temp, { recursive: true, force: true });
    delete process.env.DB_FILE;
  }
});
