const { copyFileSync, constants, existsSync } = require('node:fs');
const { extname, join } = require('node:path');
const { randomBytes, randomUUID, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const jsonServer = require('json-server');

const deriveKey = promisify(scrypt);
const database = process.env.BOOKING_DB || join(__dirname, 'db.local.json');
try {
  copyFileSync(join(__dirname, 'db.seed.json'), database, constants.COPYFILE_EXCL);
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
}

const server = jsonServer.create();
const router = jsonServer.router(database);
const db = router.db;
const sessions = new Map();
const sessionLifetime = 8 * 60 * 60 * 1000;
const cookieName = 'za_stolom_session';
const cookieOptions = { httpOnly: true, sameSite: 'strict', path: '/api' };

server.disable('x-powered-by');
server.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
server.use('/api', jsonServer.bodyParser);

function sessionToken(req) {
  return (req.headers.cookie || '').split(/;\s*/)
    .find(cookie => cookie.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
}

function publicProfile({ id, name, email }) {
  return { id, name, email };
}

function openSession(req, res, user) {
  const now = Date.now();
  for (const [token, session] of sessions) {
    if (session.expires <= now) sessions.delete(token);
  }
  sessions.delete(sessionToken(req));
  const token = randomBytes(32).toString('hex');
  sessions.set(token, { userId: user.id, expires: now + sessionLifetime });
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: sessionLifetime });
}

function requireUser(req, res, next) {
  const token = sessionToken(req);
  const session = sessions.get(token);
  const user = session?.expires > Date.now() ? db.get('users').find({ id: session.userId }).value() : null;
  if (!user) {
    sessions.delete(token);
    return res.status(401).json({ message: 'Войдите в аккаунт.' });
  }
  req.user = user;
  next();
}

function readCredentials(body) {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  return { email, password };
}

server.post('/api/auth/register', async (req, res, next) => {
  const body = req.body ?? {};
  const { email, password } = readCredentials(body);
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (name.length < 2 || name.length > 60 || email.length > 120 || !/^[^\s@]+@[^\s@]+$/.test(email)
      || password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: 'Проверьте имя, адрес почты и пароль.' });
  }

  try {
    const salt = randomBytes(16).toString('hex');
    const digest = await deriveKey(password, salt, 64);
    const users = db.get('users');
    if (users.find({ email }).value()) {
      return res.status(409).json({ message: 'Аккаунт с этой почтой уже существует.' });
    }
    const user = { id: randomUUID(), name, email, salt, digest: digest.toString('hex') };
    users.push(user).write();
    openSession(req, res, user);
    res.status(201).json(publicProfile(user));
  } catch (error) {
    next(error);
  }
});

server.post('/api/auth/login', async (req, res, next) => {
  const { email, password } = readCredentials(req.body ?? {});
  const user = db.get('users').find({ email }).value();
  if (!user || !password || password.length > 128) {
    return res.status(401).json({ message: 'Неверная почта или пароль.' });
  }

  try {
    const digest = await deriveKey(password, user.salt, 64);
    if (!timingSafeEqual(digest, Buffer.from(user.digest, 'hex'))) {
      return res.status(401).json({ message: 'Неверная почта или пароль.' });
    }
    openSession(req, res, user);
    res.json(publicProfile(user));
  } catch (error) {
    next(error);
  }
});

server.get('/api/auth/me', requireUser, (req, res) => res.json(publicProfile(req.user)));
server.post('/api/auth/logout', (req, res) => {
  sessions.delete(sessionToken(req));
  res.clearCookie(cookieName, cookieOptions).sendStatus(204);
});

function validVisit(date, time, restaurant) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)
      || typeof time !== 'string' || !/^\d{2}:(00|30)$/.test(time)) return false;
  const day = new Date(date + 'T00:00:00Z');
  const visit = new Date(`${date}T${time}:00+03:00`);
  const hour = Number(time.slice(0, 2));
  return visit > Date.now() && day.toISOString().slice(0, 10) === date
    && hour >= restaurant.opens && hour < restaurant.closes;
}

function bookingDetails({ id, restaurantId, date, time, guests }) {
  const restaurant = db.get('restaurants').find({ id: restaurantId }).value();
  return { id, restaurantId, restaurantName: restaurant?.name ?? 'Ресторан', date, time, guests };
}

server.get('/api/bookings', requireUser, (req, res) => {
  const history = db.get('bookings').filter({ userId: req.user.id }).value()
    .map(bookingDetails)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  res.json(history);
});

server.post('/api/bookings', requireUser, (req, res) => {
  const { restaurantId, date, time, guests } = req.body ?? {};
  const restaurant = db.get('restaurants').find(item => item.id === restaurantId).value();
  if (!restaurant) return res.status(404).json({ message: 'Ресторан не найден.' });
  if (!validVisit(date, time, restaurant) || !Number.isInteger(guests) || guests < 1 || guests > 6) {
    return res.status(400).json({ message: 'Выберите дату, время и количество гостей для предстоящего визита.' });
  }

  const bookings = db.get('bookings');
  const visit = { userId: req.user.id, restaurantId, date, time };
  if (bookings.find(visit).value()) {
    return res.status(409).json({ message: 'У вас уже есть бронирование на это время в этом ресторане.' });
  }

  const booking = { id: randomUUID(), ...visit, guests };
  bookings.push(booking).write();
  res.status(201).json(bookingDetails(booking));
});

// Открываем REST-роутер JSON Server только на чтение каталога.
server.use('/api', (req, res, next) => {
  if (req.method === 'GET' && /^\/restaurants(?:\/[a-z0-9-]+)?\/?$/.test(req.path)) {
    if (Object.keys(req.query).length) {
      return res.status(400).json({ message: 'У этого маршрута нет параметров запроса.' });
    }
    return router(req, res, next);
  }
  res.status(404).json({ message: 'Маршрут API не найден.' });
});

server.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.status === 400 || error.status === 413) {
    return res.status(error.status).json({ message: 'Не удалось прочитать данные запроса.' });
  }
  console.error(error);
  res.status(500).json({ message: 'Ошибка сервера. Попробуйте ещё раз.' });
});

if (require.main === module) {
  const dist = join(__dirname, 'dist');
  const index = join(dist, 'index.html');
  if (!existsSync(index)) {
    console.error('Сначала соберите приложение командой npm run build.');
    process.exit(1);
  }

  server.use(jsonServer.defaults({ static: dist, noCors: true, logger: false }));
  server.get('*', (req, res, next) => {
    const extension = extname(req.path);
    if ((extension && extension !== '.html') || !req.accepts('html')) return next();
    res.sendFile(index);
  });

  const port = Number(process.env.PORT ?? 3000);
  const listener = server.listen(port, '127.0.0.1', () => {
    console.log(`«За столом» — http://127.0.0.1:${listener.address().port}/`);
  });
}

module.exports = server;
