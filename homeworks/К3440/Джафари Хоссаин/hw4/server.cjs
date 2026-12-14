const jsonServer = require("json-server");
const auth = require("json-server-auth");
const { copyFileSync, existsSync } = require("node:fs");
const path = require("node:path");

const database = path.join(__dirname, "db.auth.local.json");
if (!existsSync(database)) {
  copyFileSync(path.join(__dirname, "db.seed.json"), database);
}

const app = jsonServer.create();
const router = jsonServer.router(database);
app.db = router.db;

// Serve only the pages and styles needed by the browser.
app.get("/", (request, response) => response.sendFile(path.join(__dirname, "index.html")));
app.get("/:page(index|search|workout|profile|blog|login|register).html", (request, response) => {
  response.sendFile(path.join(__dirname, request.params.page + ".html"));
});
app.get("/css/styles.css", (request, response) => response.sendFile(path.join(__dirname, "css/styles.css")));
app.get("/assets/sprite.svg", (request, response) => {
  response.sendFile(path.join(__dirname, "assets/sprite.svg"));
});
app.get("/js/app.js", (request, response) => response.sendFile(path.join(__dirname, "js/app.js")));

// 444: read-only catalogue. 600: only the account owner can read or write.
app.use(auth.rewriter({
  workouts: 444,
  levels: 444,
  "workout-types": 444,
  "training-plans": 444,
  posts: 444,
  users: 600,
}));
app.use(auth);

// The profile can save progress, but cannot change account credentials here.
app.patch("/users/:id", (request, response, next) => {
  const completed = request.body.completed;
  const workouts = app.db.get("workouts").value();
  if (!Array.isArray(completed) || completed.some((id) => !workouts.some((workout) => workout.id === id))) {
    response.status(400).json("Некорректный список тренировок.");
    return;
  }
  request.body = { completed: [...new Set(completed)] };
  next();
});
app.all("/users/:id?", (request, response, next) => {
  if (!request.params.id || !["GET", "PATCH"].includes(request.method)) {
    response.sendStatus(405);
    return;
  }
  next();
});

router.render = (request, response) => {
  const data = response.locals.data;
  if (request.path.startsWith("/users/") && data && !Array.isArray(data)) {
    const { id, name, email, completed } = data;
    response.json({ id, name, email, completed: completed || [] });
    return;
  }
  response.json(data);
};
app.use(router);

if (require.main === module) {
  app.listen(8080, "127.0.0.1", () => console.log("Fitness Platform: http://127.0.0.1:8080"));
}
module.exports = app;
