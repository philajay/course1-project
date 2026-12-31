import { useEffect, useState } from "react";

export const CATEGORIES = ["All", "Electronics", "Fashion", "Home", "Beauty"];

export const CATEGORY_EMOJI = {
  All: "🛍️",
  Electronics: "🎧",
  Fashion: "👗",
  Home: "🏠",
  Beauty: "✨",
};

export const CACHE_KEY = "bazaar-catalog-v1";

export const FREE_DELIVERY_THRESHOLD = 499;
export const STANDARD_DELIVERY_FEE = 40;

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatINR = (price) => inr.format(price);

export function readCatalogCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) return null;
    return parsed.items;
  } catch {
    return null;
  }
}

export function writeCatalogCache(items) {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ items, savedAt: new Date().toISOString() })
    );
  } catch {
    /* storage unavailable or full */
  }
}

export function postCartEvent(event) {
  return fetch("/api/cart-events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  }).catch(() => {
    /* best-effort: never block the cart UI */
  });
}

export function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export function useTheme() {
  const [theme, setTheme] = useState(() =>
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark")
      ? "dark"
      : "light"
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("bazaar-theme", theme);
    } catch {
      /* storage unavailable */
    }
  }, [theme]);

  return {
    theme,
    toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
  };
}
