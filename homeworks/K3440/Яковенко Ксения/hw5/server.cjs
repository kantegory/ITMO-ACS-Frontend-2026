const jsonServer = require('json-server')
const path = require('node:path')

function createApiServer(database = path.join(__dirname, 'db.json')) {
  const app = jsonServer.create()
  app.use(jsonServer.defaults({ static: path.join(__dirname, 'public'), logger: false }))
  app.use(jsonServer.bodyParser)
  app.use((req, res, next) => {
    if (req.path !== '/notes') return res.status(404).json({ message: 'Маршрут не найден' })
    if (!['GET', 'POST'].includes(req.method)) return res.status(405).json({ message: 'Метод не поддерживается' })
    if (req.method === 'POST') {
      const { name, text } = req.body
      if (typeof name !== 'string' || !name.trim() || name.trim().length > 80 ||
          typeof text !== 'string' || !text.trim() || text.trim().length > 2000) {
        return res.status(400).json({ message: 'Укажите название до 80 символов и текст до 2000 символов.' })
      }
      // В мануале все заметки создаются от учебного пользователя 1.
      req.body = { name: name.trim(), text: text.trim(), userId: 1 }
    }
    next()
  })
  app.use(jsonServer.router(database))
  return app
}

if (require.main === module) {
  const port = Number(process.env.HW5_API_PORT || 3002)
  createApiServer().listen(port, '127.0.0.1', () => console.log('API: http://127.0.0.1:' + port))
}
module.exports = { createApiServer }

