const express = require("express");
const os = require("os");
const path = require("path");
const metrics = require("prom-client");
const { createStore } = require("./db");

const PORT = process.env.PORT || 3000;
const info = {
  title: process.env.APP_TITLE || "Cats vs Dogs",
  env: process.env.APP_ENV || "local",
  version: process.env.APP_VERSION || "dev",
  host: os.hostname(),
};

const app = express();
const store = createStore();

metrics.collectDefaultMetrics();
const requests = new metrics.Counter({
  name: "http_requests_total",
  help: "Total HTTP requests",
  labelNames: ["method", "status"],
});

app.use((req, res, next) => {
  res.on("finish", () => requests.inc({ method: req.method, status: res.statusCode }));
  next();
});
app.use(express.static(path.join(__dirname, "public")));

const results = async () => ({
  ...info,
  cats: await store.count("cats"),
  dogs: await store.count("dogs"),
});

app.get("/api/votes", async (req, res) => res.json(await results()));

app.post("/api/votes/:animal", async (req, res) => {
  const { animal } = req.params;
  if (!["cats", "dogs"].includes(animal)) {
    return res.status(400).json({ error: "vote for cats or dogs" });
  }
  await store.add(animal);
  res.status(201).json(await results());
});

// health = process is alive, ready = database is reachable too
app.get("/health", (req, res) => res.json({ status: "ok", version: info.version }));
app.get("/ready", async (req, res) => {
  try {
    await store.ping();
    res.json({ status: "ready" });
  } catch {
    res.status(503).json({ status: "database unavailable" });
  }
});

app.get("/metrics", async (req, res) => {
  res.type(metrics.register.contentType).send(await metrics.register.metrics());
});

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ error: "something went wrong" });
});

if (require.main === module) {
  const server = app.listen(PORT, () => console.log(`${info.title} ${info.version} on port ${PORT}`));
  process.on("SIGTERM", () => server.close(() => process.exit(0)));
}

module.exports = app;
