import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { FALLBACK_COLLECTIONS } from "../lib/fallbackCatalog.js";

export default function CollectionsPage() {
  const [collections, setCollections] = useState(FALLBACK_COLLECTIONS);

  useEffect(() => {
    fetch("/api/collections")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.collections?.length) setCollections(d.collections);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-14 sm:py-20">
      <div className="max-w-2xl mb-14">
        <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">
          Curated Series
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-charcoal tracking-[0.04em]">
          Collections
        </h1>
        <p className="text-sm text-charcoal-muted mt-3 font-light leading-relaxed">
          Four curated worlds — Automotive, Luxury &amp; Architecture, Anime, and Hand Painted — united by museum-grade paper and timeless framing.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {collections.map((col) => (
          <Link
            key={col.slug}
            to={`/collections/${col.slug}`}
            className="group flex flex-col border border-charcoal/12 bg-ivory-light overflow-hidden"
          >
            <div className="aspect-[3/4] overflow-hidden bg-ivory-dark">
              <img
                src={col.image_url}
                alt={col.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
            </div>
            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-champagne-dark mb-2">
                  <span>Series</span>
                  <span>
                    {col.product_count} {col.product_count === 1 ? "Edition" : "Editions"}
                  </span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl text-charcoal">{col.name}</h2>
                <p className="text-xs text-charcoal-muted mt-2 leading-relaxed font-light">
                  {col.description}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-charcoal/10 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-charcoal group-hover:text-champagne-dark">
                Explore Collection <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
