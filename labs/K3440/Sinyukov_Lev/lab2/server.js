const jsonServer = require('json-server');
const crypto = require('node:crypto');
const path = require('node:path');

const server = jsonServer.create();
const router = jsonServer.router(process.env.DB_FILE || path.join(__dirname, 'db.json'));
const db = router.db;
const port = Number(process.env.PORT) || 3000;

server.use(jsonServer.defaults({ static: path.join(__dirname, 'public') }));
server.use(jsonServer.bodyParser);

const fail = (res, status, message) => res.status(status).json({ error: message });
const publicUser = user => ({ id: user.id, name: user.name, email: user.email, phone: user.phone || '' });
const emailKey = value => String(value || '').trim().toLowerCase();
const validPhone = value => !value || /^[+0-9()\-\s]{10,20}$/.test(value);
const hashPassword = (password, salt) => crypto.scryptSync(password, salt, 64).toString('hex');

function authorize(req, res) {
  const token = (req.get('authorization') || '').match(/^Bearer (\S+)$/)?.[1];
  const session = db.get('sessions').find({ token }).value();
  const user = session && db.get('users').find({ id: session.userId }).value();
  if (!user) fail(res, 401, 'Войдите в аккаунт.');
  return user;
}

server.post('/api/auth/register', (req, res) => {
  req.body ||= {};
  const name = String(req.body.name || '').trim();
  const email = emailKey(req.body.email);
  const password = req.body.password;
  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || typeof password !== 'string' || password.length < 6) {
    return fail(res, 400, 'Проверьте имя, почту и пароль (не менее 6 символов).');
  }
  if (db.get('users').find({ email }).value()) return fail(res, 409, 'Пользователь с такой почтой уже существует.');
  const salt = crypto.randomBytes(16).toString('hex');
  const user = { id: crypto.randomUUID(), name, email, phone: '', salt, passwordHash: hashPassword(password, salt) };
  db.get('users').push(user).write();
  const token = crypto.randomBytes(32).toString('hex');
  db.get('sessions').push({ token, userId: user.id }).write();
  res.status(201).json({ token, user: publicUser(user) });
});

server.post('/api/auth/login', (req, res) => {
  req.body ||= {};
  const user = db.get('users').find({ email: emailKey(req.body.email) }).value();
  const password = req.body.password;
  if (!user || typeof password !== 'string') return fail(res, 401, 'Неверная почта или пароль.');
  const actual = Buffer.from(hashPassword(password, user.salt), 'hex');
  const expected = Buffer.from(user.passwordHash, 'hex');
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
    return fail(res, 401, 'Неверная почта или пароль.');
  }
  const token = crypto.randomBytes(32).toString('hex');
  db.get('sessions').push({ token, userId: user.id }).write();
  res.json({ token, user: publicUser(user) });
});

server.get('/api/auth/me', (req, res) => {
  const user = authorize(req, res);
  if (user) res.json(publicUser(user));
});

server.post('/api/auth/logout', (req, res) => {
  const token = (req.get('authorization') || '').match(/^Bearer (\S+)$/)?.[1];
  if (token) db.get('sessions').remove({ token }).write();
  res.status(204).end();
});

server.patch('/api/profile', (req, res) => {
  const user = authorize(req, res);
  if (!user) return;
  req.body ||= {};
  const name = String(req.body.name || '').trim();
  const email = emailKey(req.body.email);
  const phone = String(req.body.phone || '').trim();
  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || !validPhone(phone)) return fail(res, 400, 'Проверьте личные данные.');
  const existing = db.get('users').find({ email }).value();
  if (existing && existing.id !== user.id) return fail(res, 409, 'Почта уже занята.');
  const updated = db.get('users').find({ id: user.id }).assign({ name, email, phone }).write();
  res.json(publicUser(updated));
});

server.get('/api/bookings', (req, res) => {
  const user = authorize(req, res);
  if (user) res.json(db.get('bookings').filter({ userId: user.id }).value());
});

server.post('/api/bookings', (req, res) => {
  const user = authorize(req, res);
  if (!user) return;
  req.body ||= {};
  const { place, date, time, guests } = req.body;
  const name = String(req.body.name || '').trim();
  const phone = String(req.body.phone || '').trim();
  const dateTime = new Date(`${date}T${time}:00`);
  if (!db.get('restaurants').find({ id: place }).value() || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !/^\d{2}:\d{2}$/.test(time) || Number.isNaN(dateTime.getTime()) || dateTime <= new Date() ||
    !Number.isInteger(guests) || guests < 1 || guests > 6 || name.length < 2 || !phone || !validPhone(phone)) {
    return fail(res, 400, 'Проверьте дату, время и контактные данные.');
  }
  const booking = { id: crypto.randomUUID(), userId: user.id, place, date, time, guests, name, phone, status: 'upcoming' };
  db.get('bookings').push(booking).write();
  res.status(201).json(booking);
});

server.patch('/api/bookings/:id', (req, res) => {
  const user = authorize(req, res);
  if (!user) return;
  const booking = db.get('bookings').find({ id: req.params.id, userId: user.id }).value();
  if (!booking) return fail(res, 404, 'Бронирование не найдено.');
  if (req.body?.status !== 'cancelled' || booking.status === 'cancelled' ||
    new Date(`${booking.date}T${booking.time}:00`) < new Date()) return fail(res, 400, 'Можно только отменить действующее бронирование.');
  const updated = db.get('bookings').find({ id: booking.id }).assign({ status: 'cancelled' }).write();
  res.json(updated);
});

server.get('/api/restaurants', (req, res) => {
  const cuisines = (Array.isArray(req.query.cuisine) ? req.query.cuisine : [req.query.cuisine]).filter(Boolean);
  const location = String(req.query.location || '');
  const query = String(req.query.q || '').trim().toLocaleLowerCase('ru');
  const price = req.query.maxPrice;
  if (price !== undefined && (typeof price !== 'string' || !/^\d+$/.test(price))) {
    return fail(res, 400, 'Некорректный фильтр цены.');
  }
  const maxPrice = price === undefined ? Infinity : Number(price);
  const results = db.get('restaurants').value().filter(place =>
    (!cuisines.length || cuisines.includes(place.cuisine)) &&
    (!location || place.location === location) &&
    place.price <= maxPrice &&
    (!query || `${place.name} ${place.cuisine}`.toLocaleLowerCase('ru').includes(query))
  );
  res.json(results);
});

server.use('/api', (req, res, next) => {
  if (req.method === 'GET' && /^\/restaurants(?:\/[\w-]+)?\/?$/.test(req.path)) return next();
  return fail(res, 404, 'Адрес API не найден.');
});
server.use('/api', router);

if (require.main === module) server.listen(port, () => console.log(`RESERVA: http://localhost:${port}`));
module.exports = server;
