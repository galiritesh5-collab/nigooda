import { useEffect, useState, useMemo } from "react";

type Product = {
  id: string;
  Brand?: string;
  Name?: string; // Excel header
  name?: string; // normalized

  "Main Image URL"?: string;
  "Primary Category"?: string;
  "Sub-Category"?: string;

  Rating?: number;
  Price?: number;
  "Weight / Size"?: string;

  "Short Description"?: string;
  "Seller Website"?: string;

  "Variant Group ID"?: string;
  "Variant Name"?: string;

  Tags?: string;
  Status?: string;
};

type Props = {
  products?: Product[];
  activeCategory?: string;
  activeSubCategory?: string;
};

/* ============================================================
   CATEGORY PREFIX CONFIG
============================================================ */
const CATEGORY_PREFIX_MAP: Record<string, string> = {
  Food: "F",
  "Personal Care": "P",
  "Baby Care": "B",
  Pets: "T",
  Drinks: "D",
};

const ProductsAdmin = ({
  products = [],
  activeCategory = "",
  activeSubCategory = "",
}: Props) => {
  /* DIRTY STATE */
  const [isDirty, setIsDirty] = useState(false);

  /* LOCAL DRAFT COPY */
  const [draftProducts, setDraftProducts] = useState<Product[]>(products);

  useEffect(() => {
    setDraftProducts(products);
  }, [products]);

  /* FILTERS */
  const [sortBy, setSortBy] = useState<"price" | "rating" | "name" | "">("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [search, setSearch] = useState("");

  /* SELECTION */
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleSelect = (id: string) => {
    setIsDirty(true);
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  /* ===== Small Incremental ID Generator ===== */
  const generateProductId = () => {
    const nums = draftProducts.map(p => Number(p.id)).filter(n => !isNaN(n));
    const last = nums.length > 0 ? Math.max(...nums) : 0;
    return String(last + 1);
  };

  /* ===== Add Row ===== */
  const handleAddRow = () => {
    setIsDirty(true);
    const newProduct: Product = {
      id: generateProductId(),
      Brand: "",
      name: "",
      Price: 0,
      Rating: 0,
      Status: "Draft",
      "Primary Category": activeCategory || "",
      "Sub-Category": activeSubCategory || "",
      "Variant Group ID": "",
      "Variant Name": "",
      "Main Image URL": "",
      "Seller Website": "",
      "Weight / Size": "",
      Tags: "",
      "Short Description": "",
    };

    setDraftProducts(prev => [newProduct, ...prev]);
  };

  /* ============================================================
     VALIDATION (same as before)
  ============================================================ */
  const validateProducts = () => {
    const errors: string[] = [];

    const ids = draftProducts.map(p => p.id);
    const dup = ids.filter((id, idx) => ids.indexOf(id) !== idx);
    if (dup.length > 0)
      errors.push(`Duplicate IDs: ${[...new Set(dup)].join(", ")}`);

    draftProducts.forEach((p, i) => {
      if (!p.id) errors.push(`Row ${i + 1}: ID required`);
      if (!p.Brand) errors.push(`Row ${i + 1}: Brand required`);
      if (!p.name && !p.Name)
        errors.push(`Row ${i + 1}: Name required`);
      if (!p["Primary Category"])
        errors.push(`Row ${i + 1}: Primary Category required`);
      if (!p["Sub-Category"])
        errors.push(`Row ${i + 1}: Sub-Category required`);
      if (!p.Status)
        errors.push(`Row ${i + 1}: Status required`);
    });

    return errors;
  };

  /* ============================================================
     CATEGORY + SUBCATEGORY NUMBERING MAPS
  ============================================================ */
  const categoryNoMap = useMemo(() => {
    const map = new Map<string, number>();
    let counter = 1;
    draftProducts.forEach(p => {
      const c = p["Primary Category"];
      if (c && !map.has(c)) map.set(c, counter++);
    });
    return map;
  }, [draftProducts]);

  const subCategoryNoMap = useMemo(() => {
    const map = new Map<string, Map<string, number>>();

    draftProducts.forEach(p => {
      const c = p["Primary Category"];
      const s = p["Sub-Category"];
      if (!c || !s) return;

      if (!map.has(c)) map.set(c, new Map());
      const subMap = map.get(c)!;

      if (!subMap.has(s)) subMap.set(s, subMap.size + 1);
    });

    return map;
  }, [draftProducts]);

  /* ============================================================
     DERIVED CODES (display-only)
  ============================================================ */

  // Category Code → F01
  const getCategoryCode = (p: Product) => {
    const cat = p["Primary Category"];
    if (!cat) return "";
    const prefix = CATEGORY_PREFIX_MAP[cat] || cat.charAt(0).toUpperCase();
    const no = categoryNoMap.get(cat);
    if (!no) return "";
    return `${prefix}${String(no).padStart(2, "0")}`;
  };

  // SubCategory Code → F01-S02
  const getSubCategoryCode = (p: Product) => {
    const cat = p["Primary Category"];
    const sub = p["Sub-Category"];
    if (!cat || !sub) return "";

    const catCode = getCategoryCode(p);
    const subNo = subCategoryNoMap.get(cat)?.get(sub);
    if (!subNo) return "";

    return `${catCode}-S${String(subNo).padStart(2, "0")}`;
  };

  // Composite Code → F01-S02-P004
  const getCompositeProductCode = (p: Product, index: number) => {
    const base = getSubCategoryCode(p);
    if (!base) return "";
    return `${base}-P${String(index + 1).padStart(3, "0")}`;
  };

  /* ============================================================
     FILTER + SORT
  ============================================================ */
  const filteredProducts = useMemo(() => {
    let list = [...draftProducts];

    if (activeCategory)
      list = list.filter(p => p["Primary Category"] === activeCategory);

    if (activeSubCategory)
      list = list.filter(p => p["Sub-Category"] === activeSubCategory);

    if (statusFilter)
      list = list.filter(p => p.Status === statusFilter);

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        p =>
          (p.name || p.Name || "").toLowerCase().includes(q) ||
          (p.Brand || "").toLowerCase().includes(q)
      );
    }

    if (sortBy) {
      list.sort((a: any, b: any) => {
        const va =
          sortBy === "name"
            ? a.name || a.Name || ""
            : a[sortBy === "price" ? "Price" : "Rating"] || 0;
        const vb =
          sortBy === "name"
            ? b.name || b.Name || ""
            : b[sortBy === "price" ? "Price" : "Rating"] || 0;

        if (va < vb) return sortOrder === "asc" ? -1 : 1;
        if (va > vb) return sortOrder === "asc" ? 1 : -1;
        return 0;
      });
    }

    return list;
  }, [
    draftProducts,
    activeCategory,
    activeSubCategory,
    statusFilter,
    search,
    sortBy,
    sortOrder,
  ]);

  /* ============================================================
     SAVE ALL
  ============================================================ */
  const handleSaveAll = async () => {
    const errors = validateProducts();
    if (errors.length > 0) {
      alert(`Fix before saving:\n\n${errors.join("\n")}`);
      return;
    }

    await fetch("http://localhost:5000/products/bulk-update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draftProducts),
    });

    alert("All changes saved!");
    setIsDirty(false);
    window.location.reload();
  };

  /* BULK DELETE */
  const handleBulkDelete = async () => {
    if (!window.confirm("Delete selected products?")) return;

    setIsDirty(true);

    await fetch("http://localhost:5000/products/bulk-delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds }),
    });

    window.location.reload();
  };

  /* UNSAVED CHANGES WARNING */
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  /* ============================================================
     RENDER UI
  ============================================================ */
  return (
    <div className="space-y-4">

      <h2 className="text-xl font-semibold">Products</h2>

      {/* FILTER BAR */}
      <div className="flex flex-wrap gap-4 items-center mb-4">
        <input
          placeholder="Search by name or brand"
          value={search}
          onChange={e => {
            setIsDirty(true);
            setSearch(e.target.value);
          }}
          className="border px-3 py-2 rounded text-sm w-64"
        />

        <select
          value={statusFilter}
          onChange={e => {
            setIsDirty(true);
            setStatusFilter(e.target.value);
          }}
          className="border px-3 py-2 rounded text-sm"
        >
          <option value="">All Status</option>
          <option value="Live">Live</option>
          <option value="Draft">Draft</option>
        </select>

        <select
          value={sortBy}
          onChange={e => {
            setIsDirty(true);
            setSortBy(e.target.value as any);
          }}
          className="border px-3 py-2 rounded text-sm"
        >
          <option value="">No Sort</option>
          <option value="price">Price</option>
          <option value="rating">Rating</option>
          <option value="name">Name</option>
        </select>

        <button
          onClick={() => {
            setIsDirty(true);
            setSortOrder(prev => (prev === "asc" ? "desc" : "asc"));
          }}
          className="px-3 py-2 border rounded text-sm"
        >
          {sortOrder === "asc" ? "↑ Asc" : "↓ Desc"}
        </button>
      </div>

      {/* ACTION BUTTONS */}
      <div className="flex justify-end gap-3 mb-3">
        <button
          onClick={handleAddRow}
          className="px-5 py-2 rounded bg-blue-600 text-white font-medium"
        >
          + Add Row
        </button>

        <button
          disabled={selectedIds.length === 0}
          onClick={handleBulkDelete}
          className="px-5 py-2 rounded bg-red-600 text-white font-medium disabled:opacity-50"
        >
          Delete Selected ({selectedIds.length})
        </button>

        <button
          onClick={handleSaveAll}
          className="px-5 py-2 rounded bg-green-600 text-white font-medium"
        >
          Save All Changes
        </button>
      </div>

      {/* ============================================================
         TABLE
      ============================================================ */}
      <div className="border rounded-xl bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-3">
                <input
                  type="checkbox"
                  checked={
                    filteredProducts.length > 0 &&
                    filteredProducts.every(p =>
                      selectedIds.includes(p.id)
                    )
                  }
                  onChange={e => {
                    setIsDirty(true);
                    setSelectedIds(
                      e.target.checked
                        ? filteredProducts.map(p => p.id)
                        : []
                    );
                  }}
                />
              </th>

              <th className="p-3 text-left">Composite Product Code</th>
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">Primary Category</th>
              <th className="p-3 text-left">Sub-Category</th>
              <th className="p-3 text-left">Category Code</th>
              <th className="p-3 text-left">SubCategory Code</th>
              <th className="p-3 text-left">Brand</th>
              <th className="p-3 text-left">Name of Product</th>
              <th className="p-3 text-left">Variant Group ID</th>
              <th className="p-3 text-left">Variant Name</th>
              <th className="p-3 text-left">Price</th>
              <th className="p-3 text-left">Rating</th>
              <th className="p-3 text-left">Weight / Size</th>
              <th className="p-3 text-left">Main Image URL</th>
              <th className="p-3 text-left">Seller Website</th>
              <th className="p-3 text-left">Tags</th>
              <th className="p-3 text-left">Short Description</th>
              <th className="p-3 text-left">Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredProducts.map((p, index) => {
              const draft =
                draftProducts.find(d => d.id === p.id) || p;

              return (
                <tr key={draft.id} className="border-t hover:bg-slate-50">

                  {/* SELECT */}
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(draft.id)}
                      onChange={() => toggleSelect(draft.id)}
                    />
                  </td>

                  {/* Composite Code */}
                  <td className="p-2 font-mono text-slate-700">
                    {getCompositeProductCode(draft, index)}
                  </td>

                  {/* ID (editable) */}
                  <td className="p-2">
                    <input
                      value={draft.id}
                      onChange={e => {
                        setIsDirty(true);
                        const v = e.target.value;
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id ? { ...d, id: v } : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </td>

                  {/* PRIMARY CATEGORY */}
                  <td className="p-2">
                    <input
                      value={draft["Primary Category"] || ""}
                      onChange={e => {
                        const v = e.target.value;
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id
                              ? { ...d, "Primary Category": v }
                              : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </td>

                  {/* SUB-CATEGORY */}
                  <td className="p-2">
                    <input
                      value={draft["Sub-Category"] || ""}
                      onChange={e => {
                        const v = e.target.value;
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id
                              ? { ...d, "Sub-Category": v }
                              : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </td>

                  {/* CATEGORY CODE */}
                  <td className="p-2 font-mono text-slate-700">
                    {getCategoryCode(draft)}
                  </td>

                  {/* SUBCATEGORY CODE */}
                  <td className="p-2 font-mono text-slate-700">
                    {getSubCategoryCode(draft)}
                  </td>

                  {/* BRAND */}
                  <td className="p-2">
                    <input
                      value={draft.Brand || ""}
                      onChange={e => {
                        const v = e.target.value;
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id ? { ...d, Brand: v } : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </td>

                  {/* NAME OF PRODUCT */}
                  <td className="p-2">
                    <input
                      value={draft.name || draft.Name || ""}
                      onChange={e => {
                        const val = e.target.value;
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id
                              ? { ...d, name: val, Name: val }
                              : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </td>

                  {/* VARIANT GROUP ID */}
                  <td className="p-2">
                    <input
                      value={draft["Variant Group ID"] || ""}
                      onChange={e => {
                        const v = e.target.value;
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id
                              ? { ...d, "Variant Group ID": v }
                              : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </td>

                  {/* VARIANT NAME */}
                  <td className="p-2">
                    <input
                      value={draft["Variant Name"] || ""}
                      onChange={e => {
                        const v = e.target.value;
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id
                              ? { ...d, "Variant Name": v }
                              : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </td>

                  {/* PRICE */}
                  <td className="p-2">
                    <input
                      type="number"
                      value={draft.Price ?? ""}
                      onChange={e => {
                        const v = Number(e.target.value);
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id ? { ...d, Price: v } : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </td>

                  {/* RATING */}
                  <td className="p-2">
                    <input
                      type="number"
                      value={draft.Rating ?? ""}
                      onChange={e => {
                        const v = Number(e.target.value);
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id ? { ...d, Rating: v } : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </td>

                  {/* WEIGHT / SIZE */}
                  <td className="p-2">
                    <input
                      value={draft["Weight / Size"] || ""}
                      onChange={e => {
                        const v = e.target.value;
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id
                              ? { ...d, "Weight / Size": v }
                              : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </td>

                  {/* MAIN IMAGE URL */}
                  <td className="p-2">
                    <input
                      value={draft["Main Image URL"] || ""}
                      onChange={e => {
                        const v = e.target.value;
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id
                              ? { ...d, "Main Image URL": v }
                              : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </td>

                  {/* SELLER WEBSITE */}
                  <td className="p-2">
                    <input
                      value={draft["Seller Website"] || ""}
                      onChange={e => {
                        const v = e.target.value;
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id
                              ? { ...d, "Seller Website": v }
                              : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </td>

                  {/* TAGS */}
                  <td className="p-2">
                    <input
                      value={draft.Tags || ""}
                      onChange={e => {
                        const v = e.target.value;
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id ? { ...d, Tags: v } : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                    />
                  </td>

                  {/* SHORT DESCRIPTION */}
                  <td className="p-2">
                    <textarea
                      value={draft["Short Description"] || ""}
                      onChange={e => {
                        const v = e.target.value;
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id
                              ? { ...d, "Short Description": v }
                              : d
                          )
                        );
                      }}
                      className="w-full border px-2 py-1 rounded text-sm"
                      rows={2}
                    />
                  </td>

                  {/* STATUS */}
                  <td className="p-2">
                    <select
                      value={draft.Status || "Draft"}
                      onChange={e => {
                        const v = e.target.value;
                        setIsDirty(true);
                        setDraftProducts(prev =>
                          prev.map(d =>
                            d.id === draft.id ? { ...d, Status: v } : d
                          )
                        );
                      }}
                      className="border px-2 py-1 rounded text-sm"
                    >
                      <option value="Live">Live</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </td>

                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredProducts.length === 0 && (
          <p className="p-6 text-center text-slate-500">No products found.</p>
        )}
      </div>
    </div>
  );
};

export default ProductsAdmin;
