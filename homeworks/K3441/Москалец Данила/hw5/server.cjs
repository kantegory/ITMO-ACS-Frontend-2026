const fs = require("node:fs");
const path = require("node:path");
const jsonServer = require("json-server");

const database = path.join(__dirname, "data.json");
if (!fs.existsSync(database)) {
    fs.copyFileSync(path.join(__dirname, "db.json"), database);
}

const app = jsonServer.create();
app.use(jsonServer.bodyParser);
app.use(jsonServer.router(database));
app.listen(3002, "127.0.0.1", () => {
    console.log("API: http://127.0.0.1:3002/notes");
});
