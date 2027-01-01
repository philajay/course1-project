import { formatINR } from "../lib.js";

const LOW_STOCK_THRESHOLD = 5;

function stockBadge(stock) {
  if (stock <= 0) {
    return {
      text: "Out of stock",
      className: "text-[#6b7280] dark:text-[#9aa1ad]",
      dot: "bg-[#9ca3af]",
    };
  }
  if (stock <= LOW_STOCK_THRESHOLD) {
    return {
      text: `Only ${stock} left!`,
      className: "text-[#b45309] dark:text-[#fbbf24]",
      dot: "bg-[#f59e0b]",
    };
  }
  return {
    text: "In stock",
    className: "text-brand-greenText dark:text-[#5fce74]",
    dot: "bg-brand-green",
  };
}

export default function ProductCard({ item, inCartQty = 0, onAdd }) {
  const badge = stockBadge(item.stock);
  const soldOut = item.stock <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-brand-line bg-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-[#d8d8d8] hover:shadow-md dark:border-[#262b35] dark:bg-[#1a1d24] dark:hover:border-[#343b49]">
      <div className="relative aspect-square w-full overflow-hidden bg-[#f8f8f8] dark:bg-[#222733]">
        <img
          src={item.thumbnail}
          alt={item.title}
          loading="lazy"
          width="400"
          height="400"
          className={`h-full w-full object-cover transition duration-300 group-hover:scale-[1.03] ${
            soldOut ? "opacity-60 saturate-50" : ""
          }`}
        />
        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-white/95 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide shadow-sm dark:bg-[#1a1d24]/95">
          <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
          <span className={badge.className}>{badge.text}</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 text-[13px] font-medium leading-snug text-brand-ink dark:text-[#f2f3f5] md:text-sm">
          {item.title}
        </h3>
        <p className="mt-1 text-[11px] text-brand-mute dark:text-[#9aa1ad] md:text-xs">
          {item.category}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-sm font-bold text-brand-ink dark:text-white md:text-base">
            {formatINR(item.price)}
          </span>
          <button
            type="button"
            disabled={soldOut}
            onClick={() => onAdd?.(item)}
            aria-label={
              soldOut
                ? `${item.title} is out of stock`
                : inCartQty > 0
                  ? `Add another ${item.title} to cart`
                  : `Add ${item.title} to cart`
            }
            className="rounded-lg border border-brand-green px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-brand-green transition hover:bg-brand-green hover:text-white disabled:cursor-not-allowed disabled:border-[#cfcfcf] disabled:text-[#9a9a9a] disabled:hover:bg-transparent dark:border-[#3fae4a] dark:text-[#5fce74] dark:hover:bg-brand-green dark:hover:text-white dark:disabled:border-[#3a4150] dark:disabled:text-[#6b7280] dark:disabled:hover:bg-transparent"
          >
            {soldOut ? "Sold out" : inCartQty > 0 ? `Add · ${inCartQty}` : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
