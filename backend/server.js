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
  if (req.query.fail === "true") {
    return res.status(500).json({ error: "Simulated API failure", fail: true });
  }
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

const CART_ACTIONS = new Set([
  "add",
  "increment",
  "decrement",
  "remove",
  "clear",
]);

function validateCartEvent(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object" };
  }

  const { action } = body;
  if (typeof action !== "string" || !CART_ACTIONS.has(action)) {
    return {
      ok: false,
      error: `action must be one of: ${[...CART_ACTIONS].join(", ")}`,
    };
  }

  if (action === "clear") {
    return {
      ok: true,
      event: {
        type: "cart-event",
        action,
        itemId: null,
        title: "",
        price: 0,
        quantity: 0,
        subtotal: 0,
        timestamp: new Date().toISOString(),
      },
    };
  }

  const itemId =
    typeof body.itemId === "number" && Number.isFinite(body.itemId)
      ? body.itemId
      : null;
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const price = Number(body.price);
  const quantity = Number(body.quantity);
  const removing = action === "remove";

  if (itemId === null) {
    return { ok: false, error: "itemId must be a finite number" };
  }
  if (!title) {
    return { ok: false, error: "title is required" };
  }
  if (!Number.isFinite(price) || price < 0) {
    return { ok: false, error: "price must be a non-negative number" };
  }
  if (removing) {
    if (!Number.isFinite(quantity) || quantity < 0) {
      return { ok: false, error: "quantity must be a non-negative number" };
    }
  } else if (!Number.isInteger(quantity) || quantity < 1) {
    return { ok: false, error: "quantity must be a positive integer" };
  }

  const finalQuantity = removing ? 0 : quantity;
  return {
    ok: true,
    event: {
      type: "cart-event",
      action,
      itemId,
      title,
      price,
      quantity: finalQuantity,
      subtotal: removing ? 0 : Math.round(price * finalQuantity * 100) / 100,
      timestamp: new Date().toISOString(),
    },
  };
}

app.post("/api/cart-events", (req, res) => {
  const result = validateCartEvent(req.body);
  if (!result.ok) {
    return res.status(400).json({ ok: false, error: result.error });
  }
  console.log(JSON.stringify(result.event));
  return res.json({ ok: true });
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err, _req, res, _next) => {
  if (err && (err.type === "entity.parse.failed" || err instanceof SyntaxError)) {
    return res.status(400).json({ ok: false, error: "Invalid JSON body" });
  }
  console.error(err);
  return res.status(500).json({ ok: false, error: "Internal server error" });
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 8080;
  app.listen(port, () => {
    console.log(`Bazaar API listening on http://localhost:${port}`);
  });
}

module.exports = app;
