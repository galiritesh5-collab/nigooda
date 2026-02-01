// src/components/ExpandedCategoryPanel.tsx

import { CATEGORIES } from "../constants";

interface Props {
  categoryId: string;
}

const ExpandedCategoryPanel = ({ categoryId }: Props) => {
  const category = CATEGORIES.find((c) => c.id === categoryId);

  if (!category) return null;

  return (
    <div className="w-full bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 space-y-8">

        {/* CATEGORY TITLE */}
        <h2 className="text-2xl font-bold text-slate-900">
          {category.label}
        </h2>

        {/* SIMPLE CATEGORY */}
        {category.type === "simple" && category.items && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {category.items.map((item: string) => (
              <div
                key={item}
                className="text-sm text-slate-700 hover:text-indigo-600 cursor-pointer"
              >
                {item}
              </div>
            ))}
          </div>
        )}

        {/* TABBED CATEGORY */}
        {category.type === "tabbed" && category.tabs && (
          <div className="space-y-10">
            {category.tabs.map((tab: any) => (
              <div key={tab.id} className="space-y-6">
                <h3 className="text-lg font-semibold text-slate-800">
                  {tab.label}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {tab.groups.map((group: any) => (
                    <div key={group.title}>
                      <h4 className="font-medium text-slate-900 mb-3">
                        {group.title}
                      </h4>
                      <ul className="space-y-2">
                        {group.items.map((item: string) => (
                          <li
                            key={item}
                            className="text-sm text-slate-600 hover:text-indigo-600 cursor-pointer"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpandedCategoryPanel;
