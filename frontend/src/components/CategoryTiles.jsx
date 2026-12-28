import { CATEGORIES, CATEGORY_ART } from "../lib.js";

export default function CategoryTiles({ active, onSelect }) {
  return (
    <div
      className="grid grid-cols-5 gap-2 md:grid-cols-10 md:gap-4"
      role="group"
      aria-label="Filter by category"
    >
      {CATEGORIES.map((category) => {
        const art = CATEGORY_ART[category];
        const isActive = active === category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelect(category)}
            aria-pressed={isActive}
            className={`group flex flex-col items-center gap-2 rounded-xl p-1.5 text-center transition md:p-2 ${
              isActive ? "bg-brand-green/5 dark:bg-brand-green/15" : "hover:bg-black/[0.03] dark:hover:bg-white/5"
            }`}
          >
            <span
              className={`flex aspect-square w-full items-center justify-center rounded-xl bg-gradient-to-br text-2xl md:text-4xl ${art.bg} transition group-hover:scale-[1.02] ${
                isActive ? "ring-2 ring-brand-green ring-offset-2 ring-offset-white dark:ring-offset-[#0f1115]" : ""
              }`}
              aria-hidden="true"
            >
              {art.emoji}
            </span>
            <span
              className={`text-[11px] font-semibold leading-tight md:text-sm ${
                isActive
                  ? "text-brand-green dark:text-[#5fce74]"
                  : "text-brand-ink dark:text-[#d6dae1]"
              }`}
            >
              {category}
            </span>
          </button>
        );
      })}
    </div>
  );
}
