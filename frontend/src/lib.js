import { useEffect, useState } from "react";

export const CATEGORIES = ["All", "Electronics", "Fashion", "Home", "Beauty"];

export const CATEGORY_ART = {
  All: { emoji: "🛍️", bg: "from-[#f1f1f1] to-[#e4e4e4] dark:from-[#2a2f3a] dark:to-[#222733]" },
  Electronics: { emoji: "🎧", bg: "from-[#eaf2ff] to-[#d5e5ff] dark:from-[#1b2a44] dark:to-[#162238]" },
  Fashion: { emoji: "👗", bg: "from-[#fff0f6] to-[#ffd9e8] dark:from-[#3a2030] dark:to-[#2c1824]" },
  Home: { emoji: "🏠", bg: "from-[#eefbf1] to-[#d4f5de] dark:from-[#173126] dark:to-[#12261d]" },
  Beauty: { emoji: "✨", bg: "from-[#fff7e6] to-[#ffe8b8] dark:from-[#3a2e17] dark:to-[#2c2312]" },
};

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatINR = (price) => inr.format(price);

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
