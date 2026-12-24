const fs = require('node:fs');
const jsonServer = require('json-server');
const auth = require('json-server-auth');

if (!fs.existsSync('local-db.json')) {
  fs.copyFileSync('db.json', 'local-db.json');
}

const app = jsonServer.create();
const api = jsonServer.create();
const router = jsonServer.router('local-db.json');
const port = process.env.PORT || 3000;

api.db = router.db;
api.use(jsonServer.bodyParser);
api.use((req, res, next) => {
  const reading = req.method === 'GET';
  const writing = req.method === 'POST';
  const restaurantPath = req.path === '/restaurants'
    || (req.path.startsWith('/restaurants/') && req.path.split('/').length === 3);
  if ((reading && restaurantPath)
    || ((reading || writing) && req.path === '/bookings')
    || (writing && (req.path === '/login' || req.path === '/register'))) {
    next();
  } else {
    res.sendStatus(404);
  }
});
api.use(auth.rewriter({ restaurants: 444, bookings: 660 }));
api.use(auth);

api.get('/bookings', (req, res) => {
  const bookings = api.db.get('bookings').value();
  res.json(bookings.filter(booking => String(booking.userId) === req.claims.sub));
});

api.post('/bookings', (req, res, next) => {
  const { restaurantId, date, time, guests } = req.body;
  const restaurant = api.db.get('restaurants').find({ id: restaurantId }).value();
  const startsAt = typeof date === 'string' && typeof time === 'string'
    ? new Date(date + 'T' + time)
    : new Date(NaN);
  const validTime = typeof time === 'string' && time.length === 5
    && (time.endsWith(':00') || time.endsWith(':30'))
    && time >= '12:00' && time <= '21:30';
  if (!restaurant || !validTime || !(startsAt > new Date())
    || date !== startsAt.toLocaleDateString('sv-SE')
    || !Number.isInteger(guests) || guests < 1 || guests > 8) {
    res.status(400).json('Проверьте ресторан, дату, время и число гостей.');
    return;
  }
  req.body = {
    userId: Number(req.claims.sub),
    restaurantId,
    restaurantName: restaurant.name,
    date,
    time,
    guests,
  };
  next();
});

api.use(router);
app.use('/api', api);
app.use(jsonServer.defaults({ static: 'public' }));

app.listen(port, '127.0.0.1', () => {
  console.log('Столик: http://127.0.0.1:' + port);
});
