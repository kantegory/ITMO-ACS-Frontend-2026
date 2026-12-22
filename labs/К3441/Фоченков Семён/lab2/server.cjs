const jsonServer = require('json-server')
const { randomBytes, scryptSync, timingSafeEqual } = require('node:crypto')
const { resolve } = require('node:path')
const app = jsonServer.create()
const path = name => resolve(__dirname, '..', name)
const users = new Map()
const sessions = new Map()
function createUser(name, password) {
  const salt = randomBytes(16)
  users.set(name, { salt, hash: scryptSync(password, salt, 32) })
}
createUser('demo', 'demo-2026')
app.use(jsonServer.bodyParser)
app.get('/', (req, res) => res.redirect('/lab1/'))
app.get('/bootstrap.css', (req, res) => res.sendFile(path('node_modules/bootstrap/dist/css/bootstrap.min.css')))
app.get('/sample.json', (req, res) => res.json(require('./models.json').models))
for (const [url, folder] of [['/lab1','lab1'], ['/shared','shared'], ['/app','lab3/dist']]) {
  app.use(url, jsonServer.defaults({ static: path(folder), logger: false, noCors: true, bodyParser: false }))
}
app.get('/lab2/', (req, res) => res.sendFile(path('lab1/index.html')))
app.post(['/api/login', '/api/register'], (req, res) => {
  const {name, password} = req.body || {}
  if (typeof name !== 'string' || !/^[a-zA-Z0-9_-]{3,20}$/.test(name) ||
      typeof password !== 'string' || password.length < 8 || password.length > 100) {
    return res.status(400).json({error:'Проверьте псевдоним и длину пароля.'})
  }
  if (req.path.endsWith('register')) {
    if (users.has(name)) return res.status(409).json({error:'Псевдоним уже занят.'})
    createUser(name, password)
  }
  const user = users.get(name)
  if (!user || !timingSafeEqual(user.hash, scryptSync(password,user.salt,32))) {
    return res.status(401).json({error:'Неверный псевдоним или пароль.'})
  }
  const token = randomBytes(32).toString('hex')
  sessions.set(token, name)
  res.cookie('sid',token,{httpOnly:true,sameSite:'strict',path:'/api'})
  res.json({name})
})
app.use('/api', (req,res,next) => {
  res.set('Cache-Control', 'no-store')
  const token = req.headers.cookie?.match(/(?:^|; *)sid=([a-f0-9]+)/)?.[1]
  if (!sessions.has(token)) return res.status(401).json({error:'Войдите в учебную учётную запись.'})
  if (req.path === '/me' && req.method === 'GET') return res.json({name:sessions.get(token)})
  if (req.path === '/logout' && req.method === 'POST') {
    sessions.delete(token)
    return res.clearCookie('sid',{path:'/api'}).sendStatus(204)
  }
  if (req.method !== 'GET' || req.path !== '/models') return res.sendStatus(404)
  next()
})
app.use('/api', jsonServer.router(require('./models.json')))
const port = Number(process.env.PORT || 4176)
app.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + '/lab1/   /lab2/   /app/'))
