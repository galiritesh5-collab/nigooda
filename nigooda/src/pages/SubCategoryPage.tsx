import { useParams } from "react-router-dom";
import ProductSection from "../components/ProductSection";

/* -------------------------------
   UTILS
----------------------------------*/
const slugify = (value: string) =>
  value.toLowerCase().replace(/\s+/g, "-");

/* -------------------------------
   GROUP PRODUCTS BY VARIANT GROUP
----------------------------------*/
const groupByVariant = (products: any[]) => {
  const map: Record<string, any[]> = {};

  products.forEach((p) => {
    const rawGroup =
      p["Variant Group ID"] &&
      String(p["Variant Group ID"]).trim();

    const key =
      rawGroup && rawGroup !== "NA"
        ? rawGroup
        : String(p.id);

    if (!map[key]) map[key] = [];
    map[key].push(p);
  });

  return Object.values(map);
};

/* -------------------------------
   PAGE
----------------------------------*/
const SubCategoryPage = ({ products }: { products: any[] }) => {
  const { categoryId, subCategory } = useParams();

  const filtered = products.filter(
    (p) =>
      p["Primary Category"] &&
      p["Sub-Category"] &&
      slugify(p["Primary Category"]) === categoryId &&
      slugify(p["Sub-Category"]) === subCategory
  );

  return (
    <div className="p-6">
      <ProductSection
        title="Products"
        products={groupByVariant(filtered)}
      />
    </div>
  );
};

export default SubCategoryPage;
