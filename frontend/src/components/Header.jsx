import { CartIcon, CloseIcon, MoonIcon, SearchIcon, SunIcon } from "./icons.jsx";

export default function Header({
  query,
  onQueryChange,
  theme,
  onToggleTheme,
  cartCount = 0,
  onCartClick,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-brand-line bg-white/95 backdrop-blur dark:border-[#242934] dark:bg-[#0f1115]/95">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 md:flex-nowrap md:px-10 md:py-4">
        <div className="flex items-center gap-3 md:gap-7">
          <a href="/" className="block shrink-0" aria-label="Bazaar home">
            <span className="flex items-center gap-1 text-2xl font-extrabold leading-none tracking-tight text-brand-green md:text-[28px]">
              Bazaar
              <span className="inline-block h-2 w-2 rounded-full bg-brand-yellow" />
            </span>
            <span className="mt-1 block text-[11px] leading-tight text-brand-mute dark:text-[#9aa1ad] md:hidden">
              Everyday essentials, delivered
            </span>
          </a>
          <div className="hidden md:block">
            <p className="text-sm font-bold leading-tight text-brand-ink dark:text-[#f2f3f5]">
              Everyday essentials, delivered
            </p>
            <p className="mt-0.5 text-xs text-brand-mute dark:text-[#9aa1ad]">
              Delivered across India
            </p>
          </div>
        </div>

        <div className="order-3 w-full md:order-none md:flex-1 md:px-2">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-mute dark:text-[#9aa1ad]" />
            <input
              type="text"
              role="searchbox"
              inputMode="search"
              enterKeyHint="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder='Search "headphones"'
              aria-label="Search products"
              autoComplete="off"
              className="h-11 w-full rounded-xl border border-[#cccccc] bg-[#f8f8f8] pl-10 pr-10 text-sm text-[#333333] outline-none transition placeholder:text-[#8a8a8a] focus:border-brand-green focus:bg-white focus:ring-2 focus:ring-brand-green/20 dark:border-[#2c3240] dark:bg-[#1a1d24] dark:text-[#f2f3f5] dark:focus:bg-[#1a1d24]"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-brand-mute transition hover:bg-black/5 hover:text-brand-ink dark:text-[#9aa1ad] dark:hover:bg-white/10 dark:hover:text-white"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-line bg-white text-brand-ink transition hover:border-brand-green hover:text-brand-green dark:border-[#2c3240] dark:bg-[#1a1d24] dark:text-[#f2f3f5] dark:hover:border-brand-greenText dark:hover:text-[#5fce74]"
          >
            {theme === "dark" ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onCartClick}
            className="flex h-10 items-center gap-2 rounded-lg border border-brand-line bg-[#f8f8f8] px-3 text-sm font-semibold text-brand-ink transition hover:border-brand-green hover:text-brand-green md:px-4 dark:border-[#2c3240] dark:bg-[#1a1d24] dark:text-[#f2f3f5] dark:hover:border-brand-greenText dark:hover:text-[#5fce74]"
            aria-label={`Open cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
          >
            <CartIcon className="h-4 w-4" />
            <span className="hidden sm:inline">My Cart</span>
            <span className="rounded-full bg-brand-green px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
