const fs = require("node:fs");
const path = require("node:path");
const jsonServer = require("json-server");
const auth = require("json-server-auth");

const database = path.join(__dirname, "data.json");
if (!fs.existsSync(database)) {
    fs.copyFileSync(path.join(__dirname, "db.json"), database);
}

const app = jsonServer.create();
const api = jsonServer.create();
const router = jsonServer.router(database);
api.db = router.db;

const methods = new Map([
    ["/services", ["GET"]],
    ["/register", ["POST"]],
    ["/login", ["POST"]],
    ["/me", ["GET"]],
    ["/requests", ["GET", "POST"]]
]);
const registeringEmails = new Set();

api.use((req, res, next) => {
    if (!methods.get(req.path)?.includes(req.method)) {
        return res.status(404).json("Маршрут не найден.");
    }
    next();
});

api.use(jsonServer.bodyParser);

api.post(["/register", "/login"], (req, res, next) => {
    const { email, password, firstName, lastName } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json("Введите почту и пароль.");
    }
    if (Buffer.byteLength(password) > 72) {
        return res.status(400).json("Пароль должен занимать не более 72 байт.");
    }

    req.body = { email: email.trim().toLowerCase(), password };
    if (req.path === "/register") {
        if (typeof firstName !== "string" || !firstName.trim() || firstName.trim().length > 64 ||
            typeof lastName !== "string" || !lastName.trim() || lastName.trim().length > 64) {
            return res.status(400).json("Введите имя и фамилию длиной до 64 символов.");
        }
        req.body.firstName = firstName.trim();
        req.body.lastName = lastName.trim();

        const address = req.body.email;
        if (registeringEmails.has(address)) {
            return res.status(409).json("Регистрация с этой почтой уже выполняется.");
        }
        registeringEmails.add(address);
        const releaseEmail = () => {
            registeringEmails.delete(address);
            res.off("finish", releaseEmail);
            res.off("close", releaseEmail);
        };
        res.once("finish", releaseEmail);
        res.once("close", releaseEmail);
    }
    next();
});

api.use(auth.rewriter({ me: 660, requests: 660 }));
api.use(auth);

api.get("/services", (req, res, next) => {
    const filters = ["q", "category", "price_lte", "discount_gte"];
    req.query = Object.fromEntries(filters
        .filter(key => typeof req.query[key] === "string")
        .map(key => [key, req.query[key]]));
    next();
});

api.get("/me", (req, res) => {
    const user = router.db.get("users").find({ id: Number(req.claims.sub) }).value();
    if (!user) {
        return res.status(401).json("Войдите в аккаунт.");
    }

    const { id, email, firstName, lastName } = user;
    res.json({ id, email, firstName, lastName });
});

api.get("/requests", (req, res) => {
    const requests = router.db.get("requests")
        .filter({ userId: Number(req.claims.sub) })
        .sortBy("id")
        .reverse()
        .value();

    const services = router.db.get("services");
    res.json(requests.map(request => ({
        ...request,
        service: services.find({ id: request.serviceId }).value()
    })));
});

api.post("/requests", (req, res, next) => {
    const { serviceId, description = "" } = req.body || {};
    if (!router.db.get("services").find({ id: serviceId }).value()) {
        return res.status(400).json("Услуга не найдена.");
    }
    if (typeof description !== "string" || description.length > 2048) {
        return res.status(400).json("Комментарий должен содержать не более 2048 символов.");
    }

    req.body = {
        userId: Number(req.claims.sub),
        serviceId,
        status: "На рассмотрении",
        description: description.trim()
    };
    next();
});

api.use(router);
app.use(jsonServer.defaults({ static: path.join(__dirname, "public"), noCors: true }));
app.use("/api", api);

const port = process.env.PORT || 3001;
app.listen(Number(port), "127.0.0.1", () => {
    console.log("Sangel: http://127.0.0.1:" + port);
});
