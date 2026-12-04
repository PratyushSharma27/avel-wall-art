import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Eye, ShoppingBag } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { formatINR } from "../lib/format.js";

export default function ProductCard({ product }) {
  const { wishlistIds, toggleWishlist, setQuickViewProduct, addToCart } = useStore();
  const [adding, setAdding] = useState(false);

  const isSaved = wishlistIds.includes(product.id);
  const defaultFramedVariant =
    product.variants.find((v) => v.format === "Framed" && v.size === "A3" && v.frame_finish === "Black") ||
    product.variants.find((v) => v.format === "Framed") ||
    product.variants[0];

  const minPrice = Math.min(...product.variants.map((v) => v.price_inr), product.base_price_inr);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!defaultFramedVariant) return;
    setAdding(true);
    await addToCart(product.id, defaultFramedVariant.id, 1, true);
    setAdding(false);
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] bg-ivory-dark overflow-hidden border border-charcoal/10">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images[0]}
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {product.is_sample === 1 && (
          <span className="absolute top-3 left-3 bg-ivory/90 backdrop-blur-sm text-charcoal-muted text-[9px] uppercase tracking-[0.18em] px-2.5 py-1 border border-charcoal/10">
            Sample Entry
          </span>
        )}

        <button
          type="button"
          aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
          onClick={() => toggleWishlist(product.id)}
          className="absolute top-3 right-3 p-2 bg-ivory/85 backdrop-blur-sm text-charcoal hover:text-champagne-dark transition-colors border border-charcoal/10"
        >
          <Heart className={`w-4 h-4 stroke-[1.5] ${isSaved ? "fill-charcoal text-charcoal" : ""}`} />
        </button>

        <div className="absolute inset-x-3 bottom-3 grid grid-cols-2 gap-2 opacity-100 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300">
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="bg-ivory/95 text-charcoal hover:bg-ivory py-2.5 px-2 text-[10px] uppercase tracking-[0.16em] font-medium flex items-center justify-center gap-1.5 border border-charcoal/15"
          >
            <Eye className="w-3.5 h-3.5 stroke-[1.5]" />
            Quick View
          </button>
          <button
            type="button"
            disabled={adding}
            onClick={handleQuickAdd}
            className="bg-charcoal text-ivory hover:bg-charcoal-muted py-2.5 px-2 text-[10px] uppercase tracking-[0.16em] font-medium flex items-center justify-center gap-1.5 border border-charcoal"
          >
            <ShoppingBag className="w-3.5 h-3.5 stroke-[1.5]" />
            {adding ? "Adding..." : "Add to Bag"}
          </button>
        </div>
      </div>

      <div className="pt-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/product/${product.slug}`}
              className="font-serif text-lg text-charcoal group-hover:text-champagne-dark transition-colors leading-snug"
            >
              {product.title}
            </Link>
            <span className="text-sm font-medium text-charcoal whitespace-nowrap">
              From {formatINR(minPrice)}
            </span>
          </div>
          <p className="text-[11px] text-charcoal-light mt-1.5 tracking-wide">
            A4 · A3 · 12×18&quot; · 18×24&quot;
          </p>
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-charcoal/8">
          <div className="flex items-center gap-2" title="Available in Black, White, Natural Wood & Unframed">
            <span className="w-3 h-3 rounded-full bg-[#171717] border border-charcoal/30" />
            <span className="w-3 h-3 rounded-full bg-[#FAF8F4] border border-charcoal/30" />
            <span className="w-3 h-3 rounded-full bg-[#B8926A] border border-charcoal/30" />
            <span className="text-[10px] uppercase tracking-[0.14em] text-charcoal-light ml-1">
              Framed / Unframed
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
