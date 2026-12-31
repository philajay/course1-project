import { useEffect, useMemo, useRef, useState } from "react";
import CartDrawer from "./components/CartDrawer.jsx";
import CategoryPills from "./components/CategoryPills.jsx";
import FlashDealsBanner from "./components/FlashDealsBanner.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import HeroBanner from "./components/HeroBanner.jsx";
import OfflineBanner from "./components/OfflineBanner.jsx";
import ProductGrid from "./components/ProductGrid.jsx";
import {
  postCartEvent,
  readCatalogCache,
  useDebouncedValue,
  useTheme,
  writeCatalogCache,
} from "./lib.js";

const REQUEST_TIMEOUT_MS = 3000;

export default function App() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 300);
  const [category, setCategory] = useState("All");

  const [initialCache] = useState(readCatalogCache);
  const [products, setProducts] = useState(initialCache || []);
  const productsRef = useRef(initialCache || []);
  const [loading, setLoading] = useState(!initialCache || initialCache.length === 0);
  const [paused, setPaused] = useState(false);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);

  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    const q = debouncedQuery.trim();
    const failParam =
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("fail") === "true";
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (failParam) params.set("fail", "true");
    const url = `/api/items${params.toString() ? `?${params.toString()}` : ""}`;

    if (productsRef.current.length === 0) setLoading(true);
    setError(null);

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`The API responded with status ${response.status}. Please try again.`);
        }
        return response.json();
      })
      .then((data) => {
        const items = Array.isArray(data.items) ? data.items : [];
        productsRef.current = items;
        setProducts(items);
        setLoading(false);
        setPaused(false);
        if (!q) writeCatalogCache(items);
      })
      .catch((err) => {
        if (err.name === "AbortError" && !timedOut) return;
        const cached = readCatalogCache();
        if (cached && cached.length > 0) {
          productsRef.current = cached;
          setProducts(cached);
          setPaused(true);
          setError(null);
        } else {
          setPaused(false);
          setError(
            timedOut
              ? "The request timed out after 3 seconds. Please try again."
              : err.message || "Unable to reach the Bazaar API."
          );
        }
        setLoading(false);
      })
      .finally(() => clearTimeout(timer));

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [debouncedQuery, retryKey]);

  const visibleProducts = useMemo(() => {
    const needle = debouncedQuery.trim().toLowerCase();
    let list = products;
    if (category !== "All") {
      list = list.filter((item) => item.category === category);
    }
    if (paused && needle) {
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(needle) ||
          item.category.toLowerCase().includes(needle)
      );
    }
    return list;
  }, [products, category, debouncedQuery, paused]);

  const cartItems = useMemo(() => Object.values(cart), [cart]);
  const cartCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartItems]
  );
  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, entry) => sum + entry.item.price * entry.quantity,
        0
      ),
    [cartItems]
  );
  const cartQuantities = useMemo(
    () =>
      cartItems.reduce((acc, entry) => {
        acc[entry.item.id] = entry.quantity;
        return acc;
      }, {}),
    [cartItems]
  );

  const sendCartEvent = (action, item, quantity) => {
    postCartEvent({
      action,
      itemId: item ? item.id : null,
      title: item ? item.title : "",
      price: item ? item.price : 0,
      quantity,
      subtotal: item ? item.price * quantity : 0,
      timestamp: new Date().toISOString(),
    });
  };

  const addToCart = (item) => {
    const existing = cart[item.id];
    const quantity = (existing?.quantity || 0) + 1;
    setCart((prev) => ({
      ...prev,
      [item.id]: {
        item,
        quantity: (prev[item.id]?.quantity || 0) + 1,
      },
    }));
    setCartOpen(true);
    sendCartEvent(existing ? "increment" : "add", item, quantity);
  };

  const incrementItem = (id) => {
    const entry = cart[id];
    if (!entry) return;
    const quantity = entry.quantity + 1;
    setCart((prev) => {
      const current = prev[id];
      if (!current) return prev;
      return {
        ...prev,
        [id]: { item: current.item, quantity: current.quantity + 1 },
      };
    });
    sendCartEvent("increment", entry.item, quantity);
  };

  const removeItem = (id) => {
    const entry = cart[id];
    if (!entry) return;
    setCart((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    sendCartEvent("remove", entry.item, 0);
  };

  const decrementItem = (id) => {
    const entry = cart[id];
    if (!entry) return;
    if (entry.quantity <= 1) {
      removeItem(id);
      return;
    }
    const quantity = entry.quantity - 1;
    setCart((prev) => {
      const current = prev[id];
      if (!current) return prev;
      return {
        ...prev,
        [id]: { item: current.item, quantity: current.quantity - 1 },
      };
    });
    sendCartEvent("decrement", entry.item, quantity);
  };

  const clearCart = () => {
    setCart({});
    sendCartEvent("clear", null, 0);
  };

  const clearFilters = () => {
    setQuery("");
    setCategory("All");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <FlashDealsBanner />

      <Header
        query={query}
        onQueryChange={setQuery}
        theme={theme}
        onToggleTheme={toggleTheme}
        cartCount={cartCount}
        onCartClick={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {paused && <OfflineBanner onRetry={() => setRetryKey((key) => key + 1)} />}

        <HeroBanner />

        <div className="mx-auto max-w-7xl px-4 pt-5 md:px-10 md:pt-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-brand-mute dark:text-[#9aa1ad]">
            Shop by category
          </p>
          <CategoryPills active={category} onSelect={setCategory} />
        </div>

        <ProductGrid
          products={visibleProducts}
          loading={loading}
          error={error}
          query={debouncedQuery.trim()}
          category={category}
          cartQuantities={cartQuantities}
          onAdd={addToCart}
          onRetry={() => setRetryKey((key) => key + 1)}
          onClear={clearFilters}
        />
      </main>

      <Footer />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        subtotal={subtotal}
        onClose={() => setCartOpen(false)}
        onIncrement={incrementItem}
        onDecrement={decrementItem}
        onRemove={removeItem}
        onClear={clearCart}
      />
    </div>
  );
}
