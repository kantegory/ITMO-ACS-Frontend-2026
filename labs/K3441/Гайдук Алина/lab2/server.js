import { constants, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import jsonServer from "json-server";
import auth from "json-server-auth";

const directory = fileURLToPath(new URL(".", import.meta.url));
const database = fileURLToPath(new URL("db.local.json", import.meta.url));
try {
  copyFileSync(new URL("db.json", import.meta.url), database, constants.COPYFILE_EXCL);
} catch (error) {
  if (error.code !== "EEXIST") throw error;
}

const app = jsonServer.create();
const router = jsonServer.router(database);
app.db = router.db;

const pages = ["index.html", "recipe.html", "profile.html", "login.html", "register.html"];
app.get("/", (_req, res) => res.sendFile("index.html", { root: directory }));
for (const page of pages) {
  app.get(`/${page}`, (_req, res) => res.sendFile(page, { root: directory }));
}
app.get("/assets/*", (req, res) => {
  res.sendFile(req.params[0], { root: fileURLToPath(new URL("assets/", import.meta.url)) });
});

const resourcePath = /^\/(recipes|posts|comments|likes|saved|follows)(?:\/(\d+))?\/?$/;
const privateResources = new Set(["saved", "follows"]);
const authoredResources = new Set(["recipes", "posts", "comments"]);

function prepareRequest(req, res, next) {
  if (req.method === "GET" && req.path === "/me") {
    res.set("Cache-Control", "no-store");
    req.url = `/660${req.url}`;
    return next();
  }

  const isPost = req.method === "POST";
  if (isPost && (!req.body || typeof req.body !== "object" || Array.isArray(req.body))) {
    return res.status(400).json("Ожидается объект JSON.");
  }

  if (isPost && (req.path === "/register" || req.path === "/login")) {
    const { email, password, name } = req.body;
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json("Укажите email и пароль.");
    }
    req.body = { email: email.trim().toLowerCase(), password };
    if (req.path === "/register" && typeof name === "string" && name.trim()) {
      req.body.name = name.trim();
    }
    return next();
  }

  const match = req.path.match(resourcePath);
  if (!match) return res.status(404).json("Ресурс не найден.");
  const [, resource, id] = match;
  const isGet = req.method === "GET";
  if (!isGet && !(isPost && !id) && !(req.method === "DELETE" && id)) {
    return res.status(405).json("Метод не поддерживается.");
  }

  res.locals.resource = resource;
  res.locals.id = id;
  delete req.query._embed;
  delete req.query._expand;
  delete req.headers["x-http-method-override"];

  if (!isGet || privateResources.has(resource)) {
    // Правило 660 в json-server-auth проверяет токен и заполняет req.claims.
    req.url = `/660${req.url}`;
  }
  next();
}

function applyOwner(req, res, next) {
  if (!req.claims) return next();

  const userId = Number(req.claims.sub);
  const user = router.db.get("users").getById(userId).value();
  if (!user) return res.status(401).json("Пользователь не найден.");
  const name = user.name ?? user.email.split("@")[0];

  if (req.path === "/me") {
    return res.json({ id: user.id, email: user.email, name });
  }

  const { resource, id } = res.locals;
  if (req.method === "POST") {
    delete req.body.id;
    req.body.userId = userId;
    if (authoredResources.has(resource)) req.body.author = name;
  } else if (id) {
    const record = router.db.get(resource).getById(Number(id)).value();
    if (!record) return res.status(404).json("Запись не найдена.");
    if (record.userId !== userId) return res.status(403).json("Нет доступа к записи.");
  } else {
    req.query.userId = String(userId);
  }

  next();
}

app.use("/api", jsonServer.bodyParser, prepareRequest, auth, applyOwner, router);

const server = app.listen(Number(process.env.PORT ?? 3000), "127.0.0.1", () => {
  console.log(`http://127.0.0.1:${server.address().port}/`);
});
