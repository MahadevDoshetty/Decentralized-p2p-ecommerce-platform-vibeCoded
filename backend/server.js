const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const DATA_FILE =
  process.env.DATA_FILE || path.join(__dirname, "data", "products.json");

function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]", "utf8");
}

function readProducts() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, "utf8");
  return JSON.parse(raw);
}

function writeProducts(products) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2), "utf8");
}

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/products", (_req, res) => {
  const products = readProducts();
  res.json(products);
});

app.get("/products/:id", (req, res) => {
  const products = readProducts();
  const product = products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Not found" });
  res.json(product);
});

app.post("/products", (req, res) => {
  const { title, priceEth, seller } = req.body || {};

  if (!title || typeof title !== "string") {
    return res.status(400).json({ error: "title required" });
  }
  if (!priceEth || typeof priceEth !== "string") {
    return res.status(400).json({ error: "priceEth (string) required" });
  }
  if (!seller || typeof seller !== "string") {
    return res.status(400).json({ error: "seller address required" });
  }

  const products = readProducts();
  const id = Date.now().toString(36);

  const product = {
    id,
    title: title.trim(),
    priceEth: priceEth.trim(),
    seller,
    createdAt: new Date().toISOString()
  };

  products.unshift(product);
  writeProducts(products);

  res.status(201).json(product);
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});

