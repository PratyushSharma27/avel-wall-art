import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ProductCard from "../components/ProductCard.jsx";
import { ParallaxImage } from "../components/Parallax.jsx";
import { FALLBACK_COLLECTIONS, FALLBACK_PRODUCTS } from "../lib/fallbackCatalog.js";

export default function CollectionDetailPage() {
  const { slug } = useParams();
  const [collection, setCollection] = useState(
    () => FALLBACK_COLLECTIONS.find((c) => c.slug === slug) || null
  );
  const [products, setProducts] = useState(() =>
    FALLBACK_PRODUCTS.filter((p) => p.collection_slug === slug)
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCollection(FALLBACK_COLLECTIONS.find((c) => c.slug === slug) || null);
    setProducts(FALLBACK_PRODUCTS.filter((p) => p.collection_slug === slug));
    Promise.all([
      fetch("/api/collections").then((r) => (r.ok ? r.json() : null)),
      fetch(`/api/products?collection=${encodeURIComponent(slug)}`).then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([cData, pData]) => {
        if (cData?.collections?.length) {
          const found = cData.collections.find((c) => c.slug === slug);
          if (found) setCollection(found);
        }
        if (pData?.products) setProducts(pData.products);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="py-28 text-center text-xs uppercase tracking-[0.22em] text-charcoal-light">
        Loading collection...
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="font-serif text-3xl text-charcoal mb-3">Collection not found</h1>
        <Link to="/collections" className="btn-secondary">
          Return to Collections
        </Link>
      </div>
    );
  }

  return (
    <div>
      <section className="bg-charcoal text-ivory border-b border-champagne/25">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-champagne hover:text-ivory mb-6"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Collections
            </Link>
            <h1 className="font-serif text-4xl sm:text-6xl font-light tracking-[0.04em]">
              {collection.name}
            </h1>
            <p className="text-xs uppercase tracking-[0.22em] text-champagne mt-3">
              {collection.tagline}
            </p>
            <p className="text-sm sm:text-base text-ivory/75 mt-5 max-w-xl leading-relaxed font-light">
              {collection.description}
            </p>
          </div>
          <div className="lg:col-span-5">
            <ParallaxImage
              src={collection.image_url}
              alt={collection.name}
              speed={28}
              className="aspect-[4/3] border border-ivory/15"
            />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-20">
        <div className="flex items-center justify-between mb-10 pb-4 border-b border-charcoal/12">
          <p className="text-xs uppercase tracking-[0.2em] text-charcoal-muted">
            {products.length} {products.length === 1 ? "Edition" : "Editions"} in {collection.name}
          </p>
          <Link to="/shop" className="text-[11px] uppercase tracking-[0.18em] text-charcoal hover:text-champagne-dark">
            Browse Full Catalogue
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="py-20 text-center border border-charcoal/10">
            <p className="font-serif text-2xl text-charcoal mb-2">New Editions Arriving Soon</p>
            <Link to="/shop" className="btn-secondary mt-4">
              Explore Other Collections
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
