import { useEffect, useMemo, useState } from "react";
import DiscoverAdmin from "./admin/DiscoverAdmin";
import ProductsAdmin from "./admin/ProductsAdmin";
import CategorySelector from "./admin/CategorySelector";

/* =========================
   TYPES
========================= */
type Product = {
  id: string;
  Brand?: string;
  Name?: string;
  name?: string;
  "Primary Category"?: string;
  "Sub-Category"?: string;
  Price?: number;
  Rating?: number;
  Status?: string;
  "Variant Group ID"?: string;
  "Variant Name"?: string;
};

/* =========================
   ADMIN PAGE
========================= */
const AdminPage = () => {
  /* Tabs */
  const [activeTab, setActiveTab] = useState<"discover" | "products">(
    "discover"
  );

  /* Dirty State — from ProductsAdmin */
  const [isProductsDirty, setIsProductsDirty] = useState(false);

  /* File Upload */
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  /* Products (global for admin) */
  const [products, setProducts] = useState<Product[]>([]);

  /* CATEGORY FILTER STATE */
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeSubCategory, setActiveSubCategory] = useState("");

  /* =========================
     FETCH PRODUCTS
  ========================= */
  const fetchProducts = () => {
    fetch("http://localhost:5000/products")
      .then((res) => res.json())
      .then((data) => {
        const normalized = data.map((p: Product) => ({
          ...p,
          name: p.name || p.Name || "",
        }));
        setProducts(normalized);
      })
      .catch(() => setProducts([]));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  /* =========================
     FILE UPLOAD
  ========================= */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setMessage("");
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a file first.");
      return;
    }

    if (!window.confirm("This will replace ALL existing products. Continue?")) {
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      setMessage(`Upload successful. ${data.totalRows} products loaded.`);

      setFile(null);
      fetchProducts();
    } catch (err) {
      setMessage("Upload failed.");
    }
  };

  /* =========================
     CATEGORY DERIVATION
  ========================= */
  const categories = useMemo(() => {
    return Array.from(
      new Set(products.map((p) => p["Primary Category"]).filter(Boolean))
    );
  }, [products]);

  const subCategories = useMemo(() => {
    if (!activeCategory) return [];
    return Array.from(
      new Set(
        products
          .filter((p) => p["Primary Category"] === activeCategory)
          .map((p) => p["Sub-Category"])
          .filter(Boolean)
      )
    );
  }, [products, activeCategory]);

  /* =========================
     MAIN RENDER
  ========================= */
  return (
    <div className="max-w-7xl mx-auto p-8 space-y-10">
      <h1 className="text-3xl font-bold">Admin</h1>

      {/* =========================
         TABS
      ========================= */}
      <div className="flex gap-4">
        <button
          onClick={() => {
            if (
              isProductsDirty &&
              !window.confirm("You have unsaved changes. Switch anyway?")
            )
              return;

            setActiveTab("discover");
          }}
          className={`px-4 py-2 rounded font-medium transition ${
            activeTab === "discover"
              ? "bg-indigo-600 text-white"
              : "bg-slate-100 hover:bg-slate-200"
          }`}
        >
          Discover
        </button>

        <button
          onClick={() => {
            if (
              isProductsDirty &&
              !window.confirm("You have unsaved changes. Switch anyway?")
            )
              return;

            setActiveTab("products");
          }}
          className={`px-4 py-2 rounded font-medium transition ${
            activeTab === "products"
              ? "bg-indigo-600 text-white"
              : "bg-slate-100 hover:bg-slate-200"
          }`}
        >
          Products
        </button>
      </div>

      {/* =========================
         FILE UPLOAD
      ========================= */}
      <div className="border rounded-xl p-6 bg-white space-y-4">
        <label className="block text-sm font-semibold">
          Upload Excel or JSON
        </label>

        <input
          type="file"
          accept=".xlsx,.json"
          onChange={handleFileChange}
          key={file ? file.name : "file-input"}
        />

        <button
          onClick={handleUpload}
          className="px-5 py-2 rounded bg-indigo-600 text-white"
        >
          Upload
        </button>

        {message && <p className="text-sm text-slate-600">{message}</p>}
      </div>

      {/* =========================
         DISCOVER TAB
      ========================= */}
      {activeTab === "discover" && (
        <DiscoverAdmin products={products} refresh={fetchProducts} />
      )}

      {/* =========================
         PRODUCTS TAB WITH
         CATEGORY + SUBCATEGORY VIEW
      ========================= */}
      {activeTab === "products" && (
        <div>
          {/* If no category → show category selector */}
          {!activeCategory && (
            <>
              <h2 className="text-xl font-semibold mb-4">Select Category</h2>
              <CategorySelector
                categories={categories}
                onSelect={setActiveCategory}
              />
            </>
          )}

          {/* If category selected → show subcat + products */}
          {activeCategory && (
            <>
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={() => {
                    setActiveCategory(null);
                    setActiveSubCategory("");
                  }}
                  className="text-sm underline"
                >
                  ← Back to Categories
                </button>

                <h2 className="text-lg font-semibold">{activeCategory}</h2>

                {/* SUBCATEGORY FILTER */}
                <select
                  value={activeSubCategory}
                  onChange={(e) => setActiveSubCategory(e.target.value)}
                  className="border px-3 py-2 rounded text-sm"
                >
                  <option value="">All Subcategories</option>
                  {subCategories.map((sc) => (
                    <option key={sc} value={sc}>
                      {sc}
                    </option>
                  ))}
                </select>
              </div>

              <ProductsAdmin
                products={products}
                activeCategory={activeCategory}
                activeSubCategory={activeSubCategory}
                refresh={fetchProducts}
                onDirtyChange={setIsProductsDirty}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPage;
