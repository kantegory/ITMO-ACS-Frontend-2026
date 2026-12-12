// Бэкенд «Столика»: json-server + json-server-auth, запущенные из кода, а не из командной строки,
// чтобы добавить серверную логику. Вся фильтрация и сортировка ресторанов — здесь, клиент только
// передаёт параметры в адресе запроса.

const path = require('node:path');
const jsonServer = require('json-server');
const auth = require('json-server-auth');

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? 'localhost';

const app = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const { db } = router;

// ---------- Рейтинг ресторанов ----------

// Рейтинг хранится прямо в ресторане (rating — средняя оценка, reviewsCount — число отзывов),
// поэтому json-server может по нему фильтровать (rating_gte=4.5) и сортировать (_sort=rating).
// Сервер пересчитывает его сам: при старте и после каждого изменения отзывов
function updateRatings() {
  const reviews = db.get('reviews').value();
  let changed = false;

  db.get('restaurants').value().forEach((restaurant) => {
    const own = reviews.filter((review) => review.restaurantId === restaurant.id);
    const sum = own.reduce((acc, review) => acc + review.rating, 0);
    const rating = own.length ? Math.round((sum / own.length) * 10) / 10 : 0;

    if (restaurant.rating !== rating || restaurant.reviewsCount !== own.length) {
      restaurant.rating = rating;
      restaurant.reviewsCount = own.length;
      changed = true;
    }
  });

  if (changed) db.write();
}

// Ответ json-server отправляется в router.render: после POST/PATCH/DELETE отзыва пересчитываем
// рейтинг до отправки ответа, чтобы следующий запрос клиента уже получил новые значения
router.render = (req, res) => {
  if (req.method !== 'GET' && req.path.startsWith('/reviews')) updateRatings();
  res.jsonp(res.locals.data);
};

// ---------- Фильтр по особенностям ----------

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Особенности ресторана — массив: features: ["terrace", "kids"]. Найти в нём значение json-server
// умеет только регулярным выражением (features_like), а несколько значений одного параметра
// объединяет через «ИЛИ». Фильтру нужно «И» (и веранда, и детское меню), поэтому параметры
// ?feature=terrace&feature=kids превращаются в одну регулярку с опережающими проверками:
// (?=.*\bterrace\b)(?=.*\bkids\b) — строка «terrace,kids,music» должна содержать каждое слово
function restaurantFeatures(req, res, next) {
  if (req.method === 'GET' && req.path === '/restaurants' && req.query.feature) {
    const features = [].concat(req.query.feature);
    delete req.query.feature;
    req.query.features_like = features.map((feature) => `(?=.*\\b${escapeRegExp(feature)}\\b)`).join('');
  }
  next();
}

// ---------- Сборка сервера ----------

// json-server-auth берёт базу у приложения
app.db = db;

// Порядок тот же, что у `json-server db.json -m json-server-auth -r routes.json`:
// раздача сайта из public/, правила доступа, авторизация, своя логика, затем сам json-server
app.use(jsonServer.defaults({ static: path.join(__dirname, 'public') }));
app.use(jsonServer.rewriter(require('./routes.json')));
app.use(auth);
app.use(restaurantFeatures);
app.use(router);

updateRatings();

app.listen(PORT, HOST, () => {
  console.log(`Столик: сайт и API на http://${HOST}:${PORT}`);
});
