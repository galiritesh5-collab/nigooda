import { useParams } from "react-router-dom";
import { useState } from "react";

const ProductPage = ({ products }: { products: any[] }) => {
  const { id } = useParams();

  // Find clicked product
  const initialProduct = products.find(
    (p) => String(p.id) === String(id)
  );

  if (!initialProduct) {
    return <p className="p-6">Product not found</p>;
  }

  // All variants in same group
  const variants = products.filter(
    (p) =>
      p["Variant Group ID"] &&
      p["Variant Group ID"] === initialProduct["Variant Group ID"]
  );

  // Active variant state
  const [activeVariant, setActiveVariant] =
    useState(initialProduct);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-10">
      <div className="grid md:grid-cols-2 gap-10">

        {/* LEFT — IMAGE + VARIANTS */}
        <div>
          {/* MAIN IMAGE */}
          <img
            src={activeVariant["Main Image URL"]}
            className="w-full rounded-xl border"
          />

          {/* VARIANT CIRCLES */}
          {variants.length > 1 && (
            <div className="flex gap-3 mt-4">
              {variants.map((variant) => (
                <button
                  key={variant.id}
                  onClick={() => setActiveVariant(variant)}
                  className={`w-16 h-16 rounded-full overflow-hidden border
                    ${
                      activeVariant.id === variant.id
                        ? "ring-2 ring-indigo-600"
                        : ""
                    }`}
                >
                  <img
                    src={variant["Main Image URL"]}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT — PRODUCT INFO */}
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            {activeVariant.Brand}
          </p>

          <h1 className="text-3xl font-bold">
            {activeVariant.Name}
          </h1>

          <p className="text-lg font-semibold">
            ₹{activeVariant.Price} •{" "}
            {activeVariant["Weight / Size"]}
          </p>

          <p className="text-slate-600">
            {activeVariant["Short Description"]}
          </p>

          <a
            href={activeVariant["Seller Website"]}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-4 px-6 py-3 bg-indigo-600 text-white rounded-lg"
          >
            Buy Now
          </a>
        </div>
      </div>

      {/* EXTRA DETAILS */}
      <div className="border-t pt-6">
        <h2 className="text-xl font-semibold mb-2">
          Product Details
        </h2>

        <p className="text-slate-600">
          {activeVariant["Short Description"]}
        </p>
      </div>
    </div>
  );
};

export default ProductPage;
