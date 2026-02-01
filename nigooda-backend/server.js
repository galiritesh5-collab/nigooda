const express = require("express");
const cors = require("cors");
const fs = require("fs");
const multer = require("multer");
const xlsx = require("xlsx");

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: "uploads/" });
const PORT = 5000;
const DATA_FILE = "./data/products.json";

/* =========================
   HELPER FUNCTIONS
========================= */
function readProducts() {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Error reading products.json:", err);
    return [];
  }
}

function writeProducts(products) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2), "utf8");
}

/* =========================
   GET PRODUCTS (Frontend)
========================= */
app.get("/products", (req, res) => {
  const data = readProducts();

  const liveProducts = data.filter(
    (p) => p.Status && p.Status.toLowerCase() === "live"
  );

  res.json(liveProducts);
});

/* =========================
   UPLOAD EXCEL
========================= */
app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const workbook = xlsx.readFile(req.file.path);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName]; // FIXED BUG (was shapeName)

  const rows = xlsx.utils.sheet_to_json(sheet);

  // 🔥 Validate duplicate IDs
  const ids = rows.map((p) => String(p.id));
  const uniqueIds = new Set(ids);

  if (ids.length !== uniqueIds.size) {
    return res.status(400).json({
      message: "Duplicate IDs found in Excel",
    });
  }

  writeProducts(rows);

  res.json({
    message: "Excel uploaded successfully",
    totalRows: rows.length,
  });
});

/* =========================
   TOGGLE HOME SECTION (ADMIN)
========================= */
app.post("/products/:id/toggle-home-section", (req, res) => {
  const { id } = req.params;
  const { sectionKey } = req.body;

  if (!sectionKey) {
    return res.status(400).json({ message: "sectionKey is required" });
  }

  const products = readProducts();
  const product = products.find((p) => String(p.id) === String(id));

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  if (!Array.isArray(product.homeSections)) {
    product.homeSections = [];
  }

  if (product.homeSections.includes(sectionKey)) {
    product.homeSections = product.homeSections.filter((s) => s !== sectionKey);
  } else {
    product.homeSections.push(sectionKey);
  }

  writeProducts(products);

  res.json({
    success: true,
    productId: product.id,
    homeSections: product.homeSections,
  });
});

/* =========================
   NEW ENDPOINT (add/remove)
========================= */
app.post("/products/:id/update-home-section", (req, res) => {
  const { id } = req.params;
  const { sectionKey, action } = req.body;

  if (!sectionKey || !action) {
    return res
      .status(400)
      .json({ message: "sectionKey and action required" });
  }

  const products = readProducts();
  const product = products.find((p) => String(p.id) === String(id));

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  if (!Array.isArray(product.homeSections)) {
    product.homeSections = [];
  }

  if (action === "add") {
    if (!product.homeSections.includes(sectionKey)) {
      product.homeSections.push(sectionKey);
    }
  }

  if (action === "remove") {
    product.homeSections = product.homeSections.filter(
      (s) => s !== sectionKey
    );
  }

  writeProducts(products);

  res.json({
    success: true,
    homeSections: product.homeSections,
  });
});

/* =========================
   UPDATE PRODUCT (ADMIN)
========================= */
app.post("/products/:id/update", (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const products = readProducts();
  const index = products.findIndex((p) => String(p.id) === String(id));

  if (index === -1) {
    return res.status(404).json({ message: "Product not found" });
  }

  products[index] = {
    ...products[index],
    ...updates,
  };

  writeProducts(products);

  res.json({ success: true });
});

/* =========================
   BULK UPDATE PRODUCTS
========================= */
app.post("/products/bulk-update", (req, res) => {
  const updatedProducts = req.body;

  if (!Array.isArray(updatedProducts)) {
    return res.status(400).json({ message: "Invalid payload" });
  }

  // 🔥 Validate duplicate IDs in payload
  const ids = updatedProducts.map((p) => String(p.id));
  const uniqueIds = new Set(ids);

  if (ids.length !== uniqueIds.size) {
    return res.status(400).json({
      message: "Duplicate IDs found in payload",
    });
  }

  const existing = readProducts();

  const map = {};
  existing.forEach((p) => {
    map[String(p.id)] = p;
  });

  updatedProducts.forEach((p) => {
    if (p.id && map[String(p.id)]) {
      map[String(p.id)] = { ...map[String(p.id)], ...p };
    }
  });

  const finalProducts = Object.values(map);
  writeProducts(finalProducts);

  res.json({
    success: true,
    updatedCount: updatedProducts.length,
  });
});

/* =========================
   BULK DELETE PRODUCTS
========================= */
app.post("/products/bulk-delete", (req, res) => {
  const { ids } = req.body;

  if (!Array.isArray(ids)) {
    return res.status(400).json({ message: "ids array required" });
  }

  const existing = readProducts();

  const remaining = existing.filter(
    (p) => !ids.includes(String(p.id))
  );

  writeProducts(remaining);

  res.json({
    success: true,
    deletedCount: ids.length,
  });
});

/* =========================
   START SERVER
========================= */
app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});
