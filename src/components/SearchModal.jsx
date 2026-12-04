import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { X, Search, ArrowRight } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { formatINR } from "../lib/format.js";

export default function SearchModal() {
  const { isSearchOpen, setIsSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSearchOpen) return;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/products?search=${encodeURIComponent(query.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setResults((data.products || []).slice(0, 6));
        }
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query, isSearchOpen]);

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col">
      <div
        className="fixed inset-0 bg-charcoal/55 backdrop-blur-[2px]"
        onClick={() => setIsSearchOpen(false)}
      />
      <div className="relative z-10 bg-ivory border-b border-charcoal/15 shadow-2xl">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between gap-4 border-b border-charcoal/25 pb-4">
            <div className="flex items-center gap-3 flex-1">
              <Search className="w-5 h-5 text-charcoal-light stroke-[1.5]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search artworks, collections, or styles..."
                className="w-full bg-transparent text-lg font-serif text-charcoal placeholder:text-charcoal-light focus:outline-none"
              />
            </div>
            <button
              type="button"
              aria-label="Close search"
              onClick={() => setIsSearchOpen(false)}
              className="p-2 text-charcoal hover:text-champagne-dark"
            >
              <X className="w-5 h-5 stroke-[1.5]" />
            </button>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-charcoal-light">
                {loading
                  ? "Searching catalogue..."
                  : query.trim()
                  ? `Results for "${query.trim()}"`
                  : "Curated Selections"}
              </p>
              <Link
                to={query.trim() ? `/shop?search=${encodeURIComponent(query.trim())}` : "/shop"}
                onClick={() => setIsSearchOpen(false)}
                className="text-[11px] uppercase tracking-[0.18em] text-charcoal hover:text-champagne-dark inline-flex items-center gap-1"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {results.length === 0 && !loading ? (
              <p className="text-sm text-charcoal-light py-8 text-center">
                No artworks matched your search. Try searching by collection such as Automotive, Luxury &amp; Architecture, Anime, or Hand Painted.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
                {results.map((p) => (
                  <Link
                    key={p.id}
                    to={`/product/${p.slug}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="group flex items-center gap-3.5 p-2 hover:bg-ivory-dark/60 transition-colors"
                  >
                    <img
                      src={p.images[0]}
                      alt={p.title}
                      className="w-14 h-18 object-cover border border-charcoal/10 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-champagne-dark">
                        {p.collection_name || p.collection_slug}
                      </p>
                      <p className="font-serif text-sm text-charcoal truncate group-hover:underline">
                        {p.title}
                      </p>
                      <p className="text-xs text-charcoal-muted mt-0.5">
                        From {formatINR(p.base_price_inr)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
