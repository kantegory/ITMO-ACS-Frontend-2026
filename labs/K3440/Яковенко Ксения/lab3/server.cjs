// Учебный API: JSON Server хранит ресурсы, json-server-auth проверяет JWT.
const path = require('node:path')
const jsonServer = require('json-server')
const auth = require('json-server-auth')
function createServer(database = path.join(__dirname, 'db.json')) {
  const app = jsonServer.create()
  const router = jsonServer.router(database)
  app.db = router.db
  app.use(
    jsonServer.defaults({
      static: path.join(__dirname, 'public-api'),
      logger: false,
    }),
  )
  app.use(jsonServer.bodyParser)
  // Не разрешаем обходить правила через служебные URL /644/... и вложенные ресурсы.
  app.use((req, res, next) => {
    const parts = req.path.split('/').filter(Boolean)
    if (
      /^\d+$/.test(parts[0]) ||
      parts.length > 2 ||
      req.query._embed ||
      req.query._expand
    )
      return res.status(403).json({ message: 'Маршрут запрещён' })
    if (['PUT', 'DELETE'].includes(req.method))
      return res.status(405).json({ message: 'Используйте POST или PATCH' })
    const [resource, id] = parts
    if (
      ![
        'users',
        'profiles',
        'recipes',
        'comments',
        'social',
        'ingredients',
        'login',
        'register',
        'signup',
        'signin',
      ].includes(resource)
    )
      return res.status(404).json({ message: 'Маршрут не найден' })
    if (req.method === 'POST' && ['profiles', 'social'].includes(resource)) {
      if (String(req.body.id) !== String(req.body.userId))
        return res
          .status(400)
          .json({ message: 'ID профиля должен совпадать с владельцем' })
      if (app.db.get(resource).find({ id: req.body.id }).value())
        return res.status(409).json({ message: 'Запись уже существует' })
    }
    if (
      req.method === 'PATCH' &&
      ['recipes', 'comments', 'profiles', 'social'].includes(resource)
    ) {
      const old = app.db
        .get(resource)
        .find((x) => String(x.id) === id)
        .value()
      if (!old) return res.status(404).json({ message: 'Запись не найдена' })
      if (
        ['id', 'userId', 'authorId'].some(
          (key) =>
            key in req.body && String(req.body[key]) !== String(old[key]),
        )
      )
        return res.status(403).json({ message: 'Нельзя менять владельца' })
    }
    if (
      resource === 'recipes' &&
      req.method === 'POST' &&
      (String(req.body.authorId) !== String(req.body.userId) ||
        !req.body.title ||
        !Array.isArray(req.body.steps))
    )
      return res.status(400).json({ message: 'Некорректный рецепт' })
    if (
      resource === 'comments' &&
      req.method === 'POST' &&
      (!req.body.text?.trim() ||
        !app.db
          .get('recipes')
          .find({ id: Number(req.body.recipeId) })
          .value())
    )
      return res.status(400).json({ message: 'Некорректный комментарий' })
    next()
  })
  app.use(
    auth.rewriter({
      users: 600,
      profiles: 644,
      recipes: 644,
      comments: 644,
      social: 644,
      ingredients: 444,
    }),
  )
  app.use(auth)
  app.use(router)
  return app
}
if (require.main === module)
  createServer().listen(
    Number(process.env.LAB3_API_PORT || 3004),
    '127.0.0.1',
    () =>
      console.log(
        'Приготовили: http://127.0.0.1:' + (process.env.LAB3_API_PORT || 3004),
      ),
  )
module.exports = { createServer }
