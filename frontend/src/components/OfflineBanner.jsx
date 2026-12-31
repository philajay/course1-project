export default function OfflineBanner({ onRetry, retrying }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="border-y border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 md:px-10">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <span aria-hidden="true">⚠️</span>
          Live updates paused — showing saved products.
        </p>
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-red-700 transition hover:bg-red-50 disabled:cursor-wait disabled:opacity-70 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200 dark:hover:bg-red-950"
        >
          {retrying ? "Retrying…" : "Retry"}
        </button>
      </div>
    </div>
  );
}
