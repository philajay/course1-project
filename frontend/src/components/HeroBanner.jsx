export default function HeroBanner() {
  const scrollToCatalog = () => {
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="mx-auto hidden max-w-7xl px-10 pt-6 md:block" aria-label="Bazaar highlights">
      <div className="relative flex items-center justify-between gap-8 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0c831f] via-[#12932a] to-[#3fae4a] px-10 py-9 text-white">
        <div className="pointer-events-none absolute -right-10 -top-24 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-28 right-48 h-56 w-56 rounded-full bg-brand-yellow/20" />
        <div className="relative max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
            Bazaar essentials
          </p>
          <h2 className="mt-2 text-3xl font-extrabold leading-tight">
            Everyday essentials, delivered.
          </h2>
          <p className="mt-2 max-w-md text-sm text-white/85">
            Electronics, fashion, home &amp; beauty — handpicked products at honest prices,
            all in one place.
          </p>
          <button
            type="button"
            onClick={scrollToCatalog}
            className="mt-5 rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-brand-green transition hover:bg-white/90"
          >
            Shop products
          </button>
        </div>
        <div className="relative hidden shrink-0 grid-cols-2 gap-3 lg:grid">
          {[
            ["🎧", "Electronics"],
            ["👗", "Fashion"],
            ["🏠", "Home"],
            ["✨", "Beauty"],
          ].map(([emoji, label]) => (
            <div
              key={label}
              className="flex h-20 w-20 flex-col items-center justify-center rounded-xl bg-white/15 text-[11px] font-semibold text-white/90 backdrop-blur-sm"
            >
              <span className="text-2xl" aria-hidden="true">{emoji}</span>
              {label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
