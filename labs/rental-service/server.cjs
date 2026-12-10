const fs = require('node:fs');
const path = require('node:path');
const jsonServer = require('json-server');
const auth = require('json-server-auth');

const dbFile = path.join(__dirname, 'db.json');
try {
    fs.copyFileSync(path.join(__dirname, 'db.seed.json'), dbFile, fs.constants.COPYFILE_EXCL);
} catch (error) {
    if (error.code !== 'EEXIST') throw error;
}

const app = jsonServer.create();
const router = jsonServer.router(dbFile);
app.db = router.db;
const pendingRegistrations = new Set();

const pages = ['index.html', 'login.html', 'register.html', 'cabinet.html', 'property.html'];
for (const file of [...pages, 'css/style.css', 'js/main.js', 'js/theme.js']) {
    app.get('/' + file, (req, res) => res.sendFile(path.join(__dirname, file)));
}
const assets = {
    '/vendor/bootstrap/css/bootstrap.min.css': 'bootstrap/dist/css/bootstrap.min.css',
    '/vendor/bootstrap/js/bootstrap.bundle.min.js': 'bootstrap/dist/js/bootstrap.bundle.min.js',
    '/vendor/bootstrap-icons/bootstrap-icons.min.css': 'bootstrap-icons/font/bootstrap-icons.min.css',
    '/vendor/bootstrap-icons/fonts/bootstrap-icons.woff': 'bootstrap-icons/font/fonts/bootstrap-icons.woff',
    '/vendor/bootstrap-icons/fonts/bootstrap-icons.woff2': 'bootstrap-icons/font/fonts/bootstrap-icons.woff2'
};
for (const [url, file] of Object.entries(assets)) {
    app.get(url, (req, res) => res.sendFile(require.resolve(file)));
}
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.use(jsonServer.bodyParser);
app.use((req, res, next) => {
    const route = req.path;
    const method = req.method;
    const query = req.query;
    // Expose only the routes used by the application. In particular, do not
    // expose JSON Server's /db route or relation expansion on the public API.
    if (method === 'GET' && /^\/properties(?:\/\d+)?$/.test(route)) {
        req.url = route;
        req.query = {};
        return next();
    }
    if (method === 'POST' && (route === '/login' || route === '/register')) {
        const { name, email, password, phone } = req.body || {};
        if (typeof email !== 'string' || !/^\S+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            typeof password !== 'string' || password.length < 6 || Buffer.byteLength(password) > 72 ||
            (route === '/register' && (typeof name !== 'string' || !name.trim()))) {
            return res.status(400).json('Проверьте имя, почту и пароль.');
        }
        req.body = { email: email.trim().toLowerCase(), password };
        req.query = {};
        if (route === '/register') {
            const key = req.body.email;
            if (pendingRegistrations.has(key)) {
                return res.status(409).json('Регистрация этого адреса уже выполняется.');
            }
            pendingRegistrations.add(key);
            res.once('finish', () => pendingRegistrations.delete(key));
            res.once('close', () => pendingRegistrations.delete(key));
            req.body.name = name.trim();
            if (typeof phone === 'string' && phone.trim()) req.body.phone = phone.trim();
        }
        req.url = route;
        return next();
    }
    if (route === '/messages' && (method === 'GET' || method === 'POST')) {
        const propertyId = method === 'GET' ? query.propertyId : req.body?.propertyId;
        const property = router.db.get('properties').find({ id: Number(propertyId) }).value();
        if (!property) return res.status(404).json('Объект не найден.');
        if (method === 'POST') {
            const text = req.body.text;
            if (typeof text !== 'string' || !text.trim() || text.length > 2000) {
                return res.status(400).json('Введите сообщение длиной от 1 до 2000 символов.');
            }
            req.body = { text: text.trim(), propertyId: property.id, from: 'me', time: new Date().toISOString() };
        }
        req.propertyId = property.id;
        req.query = {};
        req.url = '/660/messages';
        return next();
    }
    if (method === 'GET' && ['/me', '/rentals', '/deals'].includes(route)) {
        req.query = {};
        req.url = '/440' + route;
        return next();
    }
    res.status(404).json('Маршрут не найден.');
});

app.use(auth);
app.use((req, res, next) => {
    if (!req.claims) return next();
    const userId = Number(req.claims.sub);
    const user = router.db.get('users').find({ id: userId }).value();
    if (!user) return res.status(401).json('Войдите в аккаунт.');
    if (req.path === '/me') return res.json({ id: user.id, email: user.email, name: user.name });
    if (req.method === 'POST') {
        req.body.userId = userId;
    } else {
        const params = new URLSearchParams({ userId });
        if (req.path === '/messages') params.set('propertyId', req.propertyId);
        req.url = req.path + '?' + params;
        // Express parsed the original query before the guards rewrote the URL.
        req.query = Object.fromEntries(params);
    }
    next();
});
app.use(router);

const port = Number(process.env.PORT || 3000);
app.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
