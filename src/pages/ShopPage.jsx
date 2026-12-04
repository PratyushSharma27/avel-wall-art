import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, Search, X } from "lucide-react";
import { SIZES, FRAMES } from "../lib/format.js";
import { FALLBACK_COLLECTIONS, FALLBACK_PRODUCTS } from "../lib/fallbackCatalog.js";
import ProductCard from "../components/ProductCard.jsx";

export default function ShopPage() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [collections, setCollections] = useState(FALLBACK_COLLECTIONS);
  const [loading, setLoading] = useState(false);

  const [collection, setCollection] = useState(searchParams.get("collection") || "all");
  const [format, setFormat] = useState(searchParams.get("format") || "all");
  const [frame, setFrame] = useState("all");
  const [size, setSize] = useState("all");
  const [bestsellerOnly, setBestsellerOnly] = useState(searchParams.get("bestseller") === "true");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sort, setSort] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setCollection(searchParams.get("collection") || "all");
    setFormat(searchParams.get("format") || "all");
    setBestsellerOnly(searchParams.get("bestseller") === "true");
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/collections").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([pData, cData]) => {
        if (pData?.products?.length) setProducts(pData.products);
        if (cData?.collections?.length) setCollections(cData.collections);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = [...products];
    if (collection !== "all") list = list.filter((p) => p.collection_slug === collection);
    if (bestsellerOnly) list = list.filter((p) => p.is_bestseller === 1);
    if (format !== "all") list = list.filter((p) => p.variants.some((v) => v.format === format));
    if (frame !== "all") list = list.filter((p) => p.variants.some((v) => v.frame_finish === frame));
    if (size !== "all") list = list.filter((p) => p.variants.some((v) => v.size === size));
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.collection_name || p.collection_slug).toLowerCase().includes(q)
      );
    }
    if (sort === "price-asc") list.sort((a, b) => a.base_price_inr - b.base_price_inr);
    else if (sort === "price-desc") list.sort((a, b) => b.base_price_inr - a.base_price_inr);
    else if (sort === "newest") list.sort((a, b) => b.id - a.id);
    return list;
  }, [products, collection, bestsellerOnly, format, frame, size, search, sort]);

  const clearFilters = () => {
    setCollection("all");
    setFormat("all");
    setFrame("all");
    setSize("all");
    setBestsellerOnly(false);
    setSearch("");
    setSort("featured");
  };

  const hasActiveFilters =
    collection !== "all" || format !== "all" || frame !== "all" || size !== "all" || bestsellerOnly || search.trim() !== "";

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-14 sm:py-20">
      <div className="max-w-2xl mb-12">
        <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">
          The Catalogue
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-charcoal tracking-[0.04em]">
          {bestsellerOnly ? "Bestsellers" : "Shop All Wall Art"}
        </h1>
        <p className="text-sm text-charcoal-muted mt-3 font-light leading-relaxed">
          Every edition is available as an unframed archival print or hand-framed in solid Matte Black, Gallery White, or Natural Oak Wood.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-charcoal/12">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCollection("all")}
            className={`px-4 py-2 text-[11px] uppercase tracking-[0.18em] border transition-colors ${
              collection === "all"
                ? "bg-charcoal text-ivory border-charcoal"
                : "border-charcoal/15 text-charcoal-muted hover:border-charcoal"
            }`}
          >
            All
          </button>
          {collections.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCollection(c.slug)}
              className={`px-4 py-2 text-[11px] uppercase tracking-[0.18em] border transition-colors ${
                collection === c.slug
                  ? "bg-charcoal text-ivory border-charcoal"
                  : "border-charcoal/15 text-charcoal-muted hover:border-charcoal"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 text-[11px] uppercase tracking-[0.18em] border border-charcoal/20 text-charcoal hover:border-charcoal"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>

          <select
            aria-label="Sort artworks"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-ivory-light border border-charcoal/20 px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-charcoal focus:outline-none focus:border-charcoal"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest Editions</option>
          </select>
        </div>
      </div>

      {showFilters && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 py-6 border-b border-charcoal/12 bg-ivory-light/60 px-5 mt-4 animate-editorial">
          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-2">
              Search
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-light" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Keyword..."
                className="input-luxury pl-9 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-2">
              Presentation
            </label>
            <select value={format} onChange={(e) => setFormat(e.target.value)} className="input-luxury py-2 text-xs">
              <option value="all">Framed &amp; Unframed</option>
              <option value="Framed">Framed Artwork</option>
              <option value="Unframed">Unframed Print</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-2">
              Frame Finish
            </label>
            <select value={frame} onChange={(e) => setFrame(e.target.value)} className="input-luxury py-2 text-xs">
              <option value="all">All Finishes</option>
              {FRAMES.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-2">
              Size
            </label>
            <select value={size} onChange={(e) => setSize(e.target.value)} className="input-luxury py-2 text-xs">
              <option value="all">All Sizes</option>
              {SIZES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col justify-end">
            <label className="inline-flex items-center gap-2.5 text-xs text-charcoal cursor-pointer py-2">
              <input
                type="checkbox"
                checked={bestsellerOnly}
                onChange={(e) => setBestsellerOnly(e.target.checked)}
                className="accent-charcoal w-4 h-4"
              />
              Bestsellers only
            </label>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between py-5 text-xs text-charcoal-light">
        <p>
          Showing <span className="text-charcoal font-medium">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "edition" : "editions"}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-charcoal hover:text-champagne-dark"
          >
            <X className="w-3.5 h-3.5" /> Reset Filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs uppercase tracking-[0.2em] text-charcoal-light">
          Loading catalogue...
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-24 text-center border border-charcoal/10 bg-ivory-light/50">
          <p className="font-serif text-2xl text-charcoal mb-2">No artworks match your selection</p>
          <p className="text-xs text-charcoal-light mb-6">
            Try clearing a filter or exploring another AVÉL collection.
          </p>
          <button type="button" onClick={clearFilters} className="btn-secondary">
            View Full Catalogue
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 sm:gap-8">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
