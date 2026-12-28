const express = require("express");
const fs = require("node:fs");
const path = require("node:path");

const ITEM_FIELDS = ["id", "title", "price", "category", "thumbnail", "stock"];

const rawCatalog = JSON.parse(
  fs.readFileSync(path.join(__dirname, "data", "catalog.json"), "utf8")
);

const catalog = rawCatalog.map((entry) => {
  const item = {};
  for (const field of ITEM_FIELDS) item[field] = entry[field];
  return item;
});

const app = express();
app.use(express.json());

app.get("/api/items", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const needle = q.toLowerCase();
  const items = needle
    ? catalog.filter(
        (item) =>
          item.title.toLowerCase().includes(needle) ||
          item.category.toLowerCase().includes(needle)
      )
    : catalog;
  res.json({ items, total: items.length, query: q });
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, total: catalog.length });
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 8080;
  app.listen(port, () => {
    console.log(`Bazaar API listening on http://localhost:${port}`);
  });
}

module.exports = app;
