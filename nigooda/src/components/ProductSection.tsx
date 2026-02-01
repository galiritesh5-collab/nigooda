import React, { useState } from "react";
import { Link } from "react-router-dom";

interface Product {
  id: string;
  Brand?: string;
  "Name of Product": string;
  "Main Image URL": string;
  Price?: number;
  "Weight / Size"?: string;
}

interface Props {
  title: string;
  products: Product[][];
}

/* ✅ CHILD COMPONENT (IMPORTANT) */
const ProductCard: React.FC<{ variants: Product[] }> = ({ variants }) => {
  const [activeVariant, setActiveVariant] = useState<Product>(variants[0]);

  return (
    <div className="border rounded-xl p-4 bg-white shadow-sm hover:shadow-md transition">
      {/* Main Image */}
      <Link to={`/product/${activeVariant.id}`}>
        <img
          src={activeVariant["Main Image URL"]}
          alt={activeVariant["Name of Product"]}
          className="w-full h-44 object-contain rounded-md mb-3"
        />
      </Link>

      {/* Variant Circles */}
      {variants.length > 1 && (
        <div className="flex justify-center gap-2 mb-2">
          {variants.map((v) => (
            <button
              key={v.id}
              onClick={() => setActiveVariant(v)}
              className={`w-6 h-6 rounded-full overflow-hidden border
                ${
                  activeVariant.id === v.id
                    ? "ring-2 ring-indigo-500"
                    : "hover:ring-1 hover:ring-slate-400"
                }
              `}
            >
              <img
                src={v["Main Image URL"]}
                className="w-full h-full object-cover"
                alt=""
              />
            </button>
          ))}
        </div>
      )}

      {/* Info */}
      <h3 className="text-sm font-medium line-clamp-2 text-center">
        {activeVariant["Name of Product"]}
      </h3>

      {activeVariant.Brand && (
        <p className="text-xs text-slate-500 text-center">
          {activeVariant.Brand}
        </p>
      )}

      {activeVariant.Price && (
        <p className="text-xs text-slate-600 mt-1 text-center">
          ₹{activeVariant.Price}
          {activeVariant["Weight / Size"] &&
            ` • ${activeVariant["Weight / Size"]}`}
        </p>
      )}
    </div>
  );
};

/* ✅ MAIN SECTION */
const ProductSection: React.FC<Props> = ({ title, products }) => {
  if (!products.length) return null;

  return (
    <section className="px-4 md:px-6 py-16">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl font-bold mb-8">{title}</h2>

        {/* 5 per row grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {products.map((variants, index) => (
            <ProductCard key={index} variants={variants} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductSection;
