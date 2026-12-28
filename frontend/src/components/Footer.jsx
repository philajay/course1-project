export default function Footer() {
  return (
    <footer className="mt-10 border-t border-brand-line bg-[#fafafa] dark:border-[#242934] dark:bg-[#12151c]">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-1 px-4 py-8 text-center md:px-10">
        <p className="flex items-center gap-1 text-lg font-extrabold tracking-tight text-brand-green">
          Bazaar
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand-yellow" />
        </p>
        <p className="text-sm font-medium text-brand-ink dark:text-[#d6dae1]">
          Everyday essentials, delivered
        </p>
        <p className="mt-1 text-xs text-brand-mute dark:text-[#9aa1ad]">
          Prices in Indian Rupees (INR ₹) · Product catalog served by Bazaar&apos;s live API
        </p>
        <p className="mt-3 text-[11px] text-brand-mute dark:text-[#7d8593]">
          © {new Date().getFullYear()} Bazaar. A course project storefront.
        </p>
      </div>
    </footer>
  );
}
