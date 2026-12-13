import React, { useMemo, useState } from "react";
import { Check, Plus } from "lucide-react";

export default function GallerySection({ items, savedItems, onToggleItem }) {
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(() => {
    const seen = [];
    for (const item of items) {
      if (item.category && !seen.includes(item.category)) {
        seen.push(item.category);
      }
    }
    return ["All", ...seen];
  }, [items]);

  const effectiveCategory = categories.includes(activeCategory) ? activeCategory : "All";

  const filtered =
    effectiveCategory === "All"
      ? items
      : items.filter((item) => item.category === effectiveCategory);

  return (
    <section id="gallery" className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & Category Pills */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h2 className="font-editorial text-4xl tracking-tight text-slate-950 sm:text-5xl">
              Pick what you <em className="blue-highlight italic text-blue-900">like.</em>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Save the sets and items that fit. We use them as a starting point and build options
              around your budget.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const active = effectiveCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "bg-blue-700 text-white shadow-sm shadow-blue-700/20"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => {
            const isSaved = savedItems.some((s) => s.id === item.id);
            return (
              <div
                key={item.id}
                onClick={() => onToggleItem(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onToggleItem(item);
                  }
                }}
                className={`group relative cursor-pointer overflow-hidden rounded-xl border bg-white transition duration-200 ${
                  isSaved
                    ? "border-blue-600 ring-2 ring-blue-600/30"
                    : "border-slate-200 hover:border-blue-300 hover:shadow-md"
                }`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={`${item.title} - WELMOX branded`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span
                    className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm transition ${
                      isSaved
                        ? "bg-blue-700 text-white"
                        : "bg-white/95 text-slate-800 opacity-90 group-hover:bg-blue-700 group-hover:text-white"
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <Check className="h-3 w-3" /> Saved
                      </>
                    ) : (
                      <>
                        <Plus className="h-3 w-3" /> Save
                      </>
                    )}
                  </span>

                  <span className="absolute bottom-2.5 left-2.5 rounded bg-blue-950/80 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                    {item.category}
                  </span>
                </div>

                <div className="p-3.5">
                  <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{item.caption}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
