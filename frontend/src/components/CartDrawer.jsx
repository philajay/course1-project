import { useEffect } from "react";
import {
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  formatINR,
} from "../lib.js";
import { CloseIcon } from "./icons.jsx";

export default function CartDrawer({
  open,
  items,
  subtotal,
  onClose,
  onIncrement,
  onDecrement,
  onRemove,
  onClear,
}) {
  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const count = items.reduce((sum, entry) => sum + entry.quantity, 0);
  const progress = Math.min(subtotal / FREE_DELIVERY_THRESHOLD, 1) * 100;
  const remaining = Math.max(FREE_DELIVERY_THRESHOLD - subtotal, 0);
  const freeDeliveryUnlocked = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliverySavings = freeDeliveryUnlocked ? STANDARD_DELIVERY_FEE : 0;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close cart"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/45 backdrop-blur-[1px]"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-[#12151c]"
      >
        <header className="flex items-center justify-between border-b border-brand-line px-5 py-4 dark:border-[#242934]">
          <h2 className="text-lg font-bold text-brand-ink dark:text-white">
            Cart
            <span className="ml-1 text-sm font-semibold text-brand-mute dark:text-[#9aa1ad]">
              ({count} {count === 1 ? "item" : "items"})
            </span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-full text-brand-mute transition hover:bg-black/5 hover:text-brand-ink dark:text-[#9aa1ad] dark:hover:bg-white/10 dark:hover:text-white"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <span className="text-5xl" aria-hidden="true">🛒</span>
            <p className="mt-4 text-lg font-bold text-brand-ink dark:text-white">
              Your cart is empty
            </p>
            <p className="mt-1 max-w-xs text-sm text-brand-mute dark:text-[#9aa1ad]">
              Add everyday essentials from Bazaar and they&apos;ll show up here.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-lg bg-brand-green px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0a6d1a]"
            >
              Browse products
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-brand-line overflow-y-auto px-5 dark:divide-[#242934]">
              {items.map(({ item, quantity }) => (
                <li key={item.id} className="flex gap-3 py-4">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="h-16 w-16 shrink-0 rounded-lg border border-brand-line bg-[#f8f8f8] object-cover dark:border-[#2c3240] dark:bg-[#222733]"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="line-clamp-2 text-sm font-medium text-brand-ink dark:text-[#f2f3f5]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-brand-mute dark:text-[#9aa1ad]">
                      {item.category} · {formatINR(item.price)}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center overflow-hidden rounded-lg border border-brand-green text-brand-green dark:border-[#3fae4a] dark:text-[#5fce74]">
                        <button
                          type="button"
                          onClick={() => onDecrement(item.id)}
                          aria-label={`Decrease quantity of ${item.title}`}
                          className="flex h-7 w-8 items-center justify-center text-base font-bold transition hover:bg-brand-green hover:text-white dark:hover:bg-brand-green dark:hover:text-white"
                        >
                          −
                        </button>
                        <span
                          className="min-w-8 px-2 text-center text-sm font-bold text-brand-ink dark:text-white"
                          aria-label={`Quantity ${quantity}`}
                        >
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onIncrement(item.id)}
                          aria-label={`Increase quantity of ${item.title}`}
                          className="flex h-7 w-8 items-center justify-center text-base font-bold transition hover:bg-brand-green hover:text-white dark:hover:bg-brand-green dark:hover:text-white"
                        >
                          +
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-brand-ink dark:text-white">
                          {formatINR(item.price * quantity)}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemove(item.id)}
                          aria-label={`Remove ${item.title} from cart`}
                          className="mt-0.5 text-[11px] font-semibold text-brand-mute underline-offset-2 hover:text-red-600 hover:underline dark:text-[#9aa1ad] dark:hover:text-red-400"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="border-t border-brand-line bg-[#fafafa] px-5 py-4 dark:border-[#242934] dark:bg-[#151820]">
              <div className="mb-3">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  {freeDeliveryUnlocked ? (
                    <span className="text-brand-greenText dark:text-[#5fce74]">
                      🎉 Free delivery unlocked
                    </span>
                  ) : (
                    <span className="text-brand-ink dark:text-[#f2f3f5]">
                      Add{" "}
                      <span className="font-bold text-brand-greenText dark:text-[#5fce74]">
                        {formatINR(remaining)}
                      </span>{" "}
                      more for free delivery
                    </span>
                  )}
                  <span className="shrink-0 text-brand-mute dark:text-[#9aa1ad]">
                    {Math.round(progress)}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Free delivery progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress)}
                  className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#e8e8e8] dark:bg-[#2c3240]"
                >
                  <div
                    className="h-full rounded-full bg-brand-green transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                {!freeDeliveryUnlocked && (
                  <p className="mt-1 text-[11px] text-brand-mute dark:text-[#9aa1ad]">
                    Free delivery on orders of {formatINR(FREE_DELIVERY_THRESHOLD)} or more.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between text-base font-bold text-brand-ink dark:text-white">
                <span>Subtotal</span>
                <span aria-live="polite">{formatINR(subtotal)}</span>
              </div>

              <div className="mt-2 rounded-lg border border-brand-line bg-white px-3 py-2 text-xs dark:border-[#2c3240] dark:bg-[#1a1d24]">
                <p className="text-[10px] font-bold uppercase tracking-wide text-brand-mute dark:text-[#9aa1ad]">
                  Savings breakdown
                </p>
                <div className="mt-1 flex items-center justify-between text-brand-ink dark:text-[#f2f3f5]">
                  <span>Delivery</span>
                  {freeDeliveryUnlocked ? (
                    <span>
                      <span className="mr-1 text-brand-mute line-through dark:text-[#9aa1ad]">
                        {formatINR(STANDARD_DELIVERY_FEE)}
                      </span>
                      <span className="font-bold text-brand-greenText dark:text-[#5fce74]">
                        FREE
                      </span>
                    </span>
                  ) : (
                    <span>{formatINR(STANDARD_DELIVERY_FEE)}</span>
                  )}
                </div>
                <div className="mt-1 flex items-center justify-between text-brand-ink dark:text-[#f2f3f5]">
                  <span>Delivery savings</span>
                  <span className="font-semibold text-brand-greenText dark:text-[#5fce74]">
                    {formatINR(deliverySavings)}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between border-t border-brand-line pt-1.5 font-bold text-brand-ink dark:border-[#2c3240] dark:text-white">
                  <span>Total savings</span>
                  <span>{formatINR(deliverySavings)}</span>
                </div>
              </div>

              <p className="mt-2 text-[11px] text-brand-mute dark:text-[#9aa1ad]">
                Prices in Indian Rupees (INR ₹). Taxes calculated at checkout.
              </p>
              <button
                type="button"
                onClick={onClear}
                className="mt-3 w-full rounded-lg border border-brand-line bg-white px-4 py-2 text-sm font-semibold text-brand-ink transition hover:border-red-300 hover:text-red-600 dark:border-[#2c3240] dark:bg-[#1a1d24] dark:text-[#f2f3f5] dark:hover:border-red-800 dark:hover:text-red-300"
              >
                Clear cart
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
