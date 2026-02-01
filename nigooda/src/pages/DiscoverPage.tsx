import { useParams } from "react-router-dom";
import ProductSection from "../components/ProductSection";

type DiscoverPageProps = {
  products: any[];
};

const SECTION_META: Record<
  string,
  { title: string; description: string }
> = {
  underrated: {
    title: "Underrated Finds",
    description: "Unique products you won't find on generic marketplaces.",
  },
  "new-launch": {
    title: "New Launches",
    description: "Fresh drops from premium Indian brands.",
  },
  trending: {
    title: "Trending Now",
    description: "What everyone is buying this week.",
  },
  "editors-pick": {
    title: "Editor’s Picks",
    description: "Curated by our experts for quality and style.",
  },
  "daily-use": {
    title: "Best for Daily Use",
    description: "Essentials that upgrade your routine.",
  },
};

const DiscoverPage = ({ products }: DiscoverPageProps) => {
  const { sectionKey } = useParams<{ sectionKey: string }>();

  // Invalid section guard
  if (!sectionKey || !SECTION_META[sectionKey]) {
    return (
      <div className="px-6 py-10">
        <h1 className="text-2xl font-semibold">Section not found</h1>
      </div>
    );
  }

  // Filter products by homeSections
  const filteredProducts = products.filter((product) =>
    product.homeSections?.includes(sectionKey)
  );

  return (
    <div className="px-6 py-10">
      <ProductSection
        title={SECTION_META[sectionKey].title}
        subtitle={SECTION_META[sectionKey].description}
        products={filteredProducts}
        showViewAll={false}
      />
    </div>
  );
};

export default DiscoverPage;
