import { useEffect, useMemo, useState } from "react";
import CategoryTiles from "./components/CategoryTiles.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import HeroBanner from "./components/HeroBanner.jsx";
import ProductGrid from "./components/ProductGrid.jsx";
import { useDebouncedValue, useTheme } from "./lib.js";

export default function App() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 300);
  const [category, setCategory] = useState("All");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`/api/items?q=${encodeURIComponent(debouncedQuery.trim())}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`The API responded with status ${response.status}. Please try again.`);
        }
        return response.json();
      })
      .then((data) => {
        setProducts(Array.isArray(data.items) ? data.items : []);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message || "Unable to reach the Bazaar API.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [debouncedQuery, retryKey]);

  const visibleProducts = useMemo(
    () =>
      category === "All"
        ? products
        : products.filter((item) => item.category === category),
    [products, category]
  );

  const clearFilters = () => {
    setQuery("");
    setCategory("All");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        query={query}
        onQueryChange={setQuery}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="flex-1">
        <HeroBanner />

        <div className="mx-auto max-w-7xl px-4 pt-5 md:px-10 md:pt-8">
          <CategoryTiles active={category} onSelect={setCategory} />
        </div>

        <ProductGrid
          products={visibleProducts}
          loading={loading}
          error={error}
          query={debouncedQuery.trim()}
          category={category}
          onRetry={() => setRetryKey((key) => key + 1)}
          onClear={clearFilters}
        />
      </main>

      <Footer />
    </div>
  );
}
