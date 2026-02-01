import { Routes, Route, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ExpandedCategoryPanel from "./components/ExpandedCategoryPanel";
import DiscoverSection from "./components/DiscoverSection";

import DiscoverPage from "./pages/DiscoverPage";
import CategoryPage from "./pages/CategoryPage";
import SubCategoryPage from "./pages/SubCategoryPage";
import AdminPage from "./pages/AdminPage";
import ProductPage from "./pages/ProductPage";

const App = () => {
  const location = useLocation();

  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [products, setProducts] = useState<any[]>([]);

  /* =========================
     FETCH PRODUCTS
  ========================= */
  useEffect(() => {
    fetch("http://localhost:5000/products")
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch(() => setProducts([]));
  }, []);

  return (
    <div className="min-h-screen font-sans text-slate-900">
      {/* =========================
          NAVBAR
      ========================= */}
      <Navbar
        activeCategory={activeCategory}
        onCategoryClick={(id) =>
          setActiveCategory(activeCategory === id ? null : id)
        }
        onCloseCategory={() => setActiveCategory(null)}
      />

      {/* Spacer for fixed navbar */}
      <div className="h-24" />

      {/* =========================
          EXPANDED CATEGORY PANEL
          (HOME ONLY)
      ========================= */}
      {activeCategory && location.pathname === "/" && (
        <ExpandedCategoryPanel categoryId={activeCategory} />
      )}

      {/* =========================
          ROUTES
      ========================= */}
      <Routes>
        {/* =========================
            HOME
        ========================= */}
        <Route
          path="/"
          element={
            <>
              <Hero />

              <DiscoverSection
                title="Underrated Finds"
                description="Unique products you won't find on generic marketplaces."
                sectionKey="underrated"
                products={products.filter((p) =>
                  p.homeSections?.includes("underrated")
                )}
              />

              <DiscoverSection
                title="Trending Now"
                description="What everyone is buying this week."
                sectionKey="trending"
                products={products.filter((p) =>
                  p.homeSections?.includes("trending")
                )}
              />

              <DiscoverSection
                title="Best for Daily Use"
                description="Essentials that upgrade your routine."
                sectionKey="daily-use"
                products={products.filter((p) =>
                  p.homeSections?.includes("daily-use")
                )}
              />

              <DiscoverSection
                title="Editor’s Picks"
                description="Curated by our experts for quality and style."
                sectionKey="editors-pick"
                products={products.filter((p) =>
                  p.homeSections?.includes("editors-pick")
                )}
              />
            </>
          }
        />

        {/* =========================
            DISCOVER (VIEW ALL)
        ========================= */}
        <Route
          path="/discover/:sectionKey"
          element={<DiscoverPage products={products} />}
        />

        {/* =========================
            CATEGORY
        ========================= */}
        <Route
          path="/category/:categoryId"
          element={<CategoryPage products={products} />}
        />

        {/* =========================
            SUB CATEGORY (FIXED)
        ========================= */}
        <Route
          path="/category/:categoryId/:subCategory"
          element={<SubCategoryPage products={products} />}
        />

        {/* =========================
            PRODUCT PAGE
        ========================= */}
        <Route
          path="/product/:id"
          element={<ProductPage products={products} />}
        />

        {/* =========================
            ADMIN
        ========================= */}
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </div>
  );
};

export default App;
