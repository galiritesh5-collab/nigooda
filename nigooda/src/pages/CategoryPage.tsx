import { useParams, useNavigate } from "react-router-dom";
import { CATEGORIES } from "../constants";

const slugify = (text: string) =>
  text.toLowerCase().replace(/\s+/g, "-");

const CategoryPage = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();

  const category = CATEGORIES.find((c) => c.id === categoryId);

  if (!category) {
    return (
      <div className="p-8 text-center text-slate-600">
        Category not found
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* CATEGORY TITLE */}
      <h1 className="text-3xl font-bold mb-10 uppercase tracking-wide">
        {category.label}
      </h1>

      {/* SIMPLE CATEGORIES */}
      {category.type === "simple" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {category.items?.map((item, index) => (
            <button
              key={index}
              onClick={() =>
                navigate(`/category/${category.id}/${slugify(item)}`)
              }
              className="border rounded-xl p-4 text-sm font-semibold
                         hover:shadow-md hover:border-indigo-500
                         transition bg-white"
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {/* TABBED CATEGORIES */}
      {category.type === "tabbed" &&
        category.tabs?.map((tab) => (
          <div key={tab.id} className="mb-16">
            <h2 className="text-2xl font-bold mb-8 tracking-wide">
              {tab.label}
            </h2>

            {tab.groups.map((group, groupIndex) => (
              <div key={groupIndex} className="mb-12">
                <h3 className="text-sm font-semibold text-slate-600 mb-4 uppercase tracking-wide">
                  {group.title}
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                  {group.items.map((item, itemIndex) => (
                    <button
                      key={itemIndex}
                      onClick={() =>
                        navigate(`/category/${category.id}/${slugify(item)}`)
                      }
                      className="border rounded-xl p-4 text-sm font-medium
                                 hover:shadow-md hover:border-indigo-500
                                 transition bg-white"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}
    </div>
  );
};

export default CategoryPage;
