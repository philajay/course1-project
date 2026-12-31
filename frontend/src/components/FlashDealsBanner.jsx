import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "./icons.jsx";

const DEAL_DURATION_MS = 2 * 60 * 60 * 1000;

function formatCountdown(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

export default function FlashDealsBanner() {
  const [dismissed, setDismissed] = useState(false);
  const endTimeRef = useRef(Date.now() + DEAL_DURATION_MS);
  const [remaining, setRemaining] = useState(DEAL_DURATION_MS);

  useEffect(() => {
    if (dismissed) return undefined;
    const update = () => {
      setRemaining(Math.max(0, endTimeRef.current - Date.now()));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [dismissed]);

  if (dismissed) return null;

  const ended = remaining <= 0;

  return (
    <div
      role="region"
      aria-label="Flash Deals"
      className="relative bg-gradient-to-r from-[#0c831f] via-[#12932a] to-[#1f9e37] text-white"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 pr-10 text-center md:px-10">
        <span className="text-sm font-bold tracking-tight md:text-[15px]">
          <span aria-hidden="true">⚡</span> Flash Deals — limited-time offers on
          everyday essentials
        </span>
        {ended ? (
          <span className="rounded-md bg-brand-yellow px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-brand-ink">
            Deal ended
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-white/90 md:text-xs">
            Ends in
            <span
              className="rounded-md bg-brand-yellow px-2 py-0.5 font-mono text-xs font-extrabold tabular-nums text-brand-ink"
              aria-label="Time remaining in Flash Deals"
            >
              {formatCountdown(remaining)}
            </span>
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss Flash Deals banner"
        className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 hover:text-white"
      >
        <CloseIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
