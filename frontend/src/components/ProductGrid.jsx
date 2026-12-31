import ProductCard from "./ProductCard.jsx";

const GRID_CLASS =
  "grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-5 xl:grid-cols-6";

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-lg border border-brand-line bg-white shadow-card dark:border-[#262b35] dark:bg-[#1a1d24]">
      <div className="skeleton aspect-square w-full !rounded-none" />
      <div className="space-y-2 p-3">
        <div className="skeleton h-3.5 w-11/12" />
        <div className="skeleton h-3.5 w-2/3" />
        <div className="skeleton h-3 w-1/3" />
        <div className="flex items-center justify-between pt-1">
          <div className="skeleton h-4 w-14" />
          <div className="skeleton h-7 w-14" />
        </div>
      </div>
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className={GRID_CLASS} aria-hidden="true">
      {Array.from({ length: 10 }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
}

export default function ProductGrid({
  products,
  loading,
  error,
  query,
  category,
  cartQuantities = {},
  onAdd,
  onRetry,
  onClear,
}) {
  const heading = query
    ? `Results for “${query}”`
    : category !== "All"
      ? category
      : "All products";

  const showClear = Boolean(query) || category !== "All";

  return (
    <section id="catalog" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-4 pt-6 md:px-10 md:pt-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2 md:mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-brand-ink dark:text-white md:text-2xl">
            {heading}
          </h2>
          <p className="mt-0.5 text-xs text-brand-mute dark:text-[#9aa1ad] md:text-sm">
            {loading
              ? "Loading products…"
              : error
                ? "Could not load products"
                : `${products.length} ${products.length === 1 ? "product" : "products"} available`}
          </p>
        </div>
        {showClear && (
          <button
            type="button"
            onClick={onClear}
            className="text-sm font-semibold text-brand-greenText transition hover:text-brand-green dark:text-[#5fce74] dark:hover:text-white"
          >
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <SkeletonGrid />
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 px-6 py-14 text-center dark:border-red-900/50 dark:bg-red-950/30">
          <p className="text-lg font-bold text-red-700 dark:text-red-300">
            Can&apos;t reach Bazaar right now
          </p>
          <p className="mt-1 max-w-sm text-sm text-red-600/80 dark:text-red-300/80">
            {error}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 rounded-lg bg-brand-green px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0a6d1a]"
          >
            Retry
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-brand-line bg-[#fafafa] px-6 py-14 text-center dark:border-[#2c3240] dark:bg-[#151820]">
          <span className="text-4xl" aria-hidden="true">🔍</span>
          <p className="mt-3 text-lg font-bold text-brand-ink dark:text-white">
            No products found
          </p>
          <p className="mt-1 max-w-sm text-sm text-brand-mute dark:text-[#9aa1ad]">
            {query
              ? `No Bazaar products match “${query}”. Try a different search or browse all products.`
              : `No products in ${category} right now. Browse all products instead.`}
          </p>
          <button
            type="button"
            onClick={onClear}
            className="mt-4 rounded-lg border border-brand-green px-4 py-2 text-sm font-bold text-brand-green transition hover:bg-brand-green hover:text-white dark:border-[#3fae4a] dark:text-[#5fce74] dark:hover:bg-brand-green dark:hover:text-white"
          >
            Browse all products
          </button>
        </div>
      ) : (
        <div className={GRID_CLASS}>
          {products.map((item) => (
            <ProductCard
              key={item.id}
              item={item}
              inCartQty={cartQuantities[item.id] || 0}
              onAdd={onAdd}
            />
          ))}
        </div>
      )}
    </section>
  );
}
