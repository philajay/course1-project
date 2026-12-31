import { CATEGORIES, CATEGORY_EMOJI } from "../lib.js";

export default function CategoryPills({ active, onSelect }) {
  return (
    <div
      className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
      role="group"
      aria-label="Filter by category"
    >
      {CATEGORIES.map((category) => {
        const isActive = active === category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelect(category)}
            aria-pressed={isActive}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              isActive
                ? "border-brand-green bg-brand-green text-white shadow-sm hover:bg-[#0a6d1a]"
                : "border-brand-line bg-white text-brand-ink hover:border-brand-green hover:text-brand-green dark:border-[#2c3240] dark:bg-[#1a1d24] dark:text-[#f2f3f5] dark:hover:border-[#3fae4a] dark:hover:text-[#5fce74]"
            }`}
          >
            <span aria-hidden="true">{CATEGORY_EMOJI[category]}</span>
            {category}
          </button>
        );
      })}
    </div>
  );
}
