import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { X, ArrowRight } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { formatINR, SIZES, FRAMES } from "../lib/format.js";

export default function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart } = useStore();
  const [format, setFormat] = useState("Framed");
  const [size, setSize] = useState("A3");
  const [frame, setFrame] = useState("Black");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (quickViewProduct) {
      setFormat("Framed");
      setSize("A3");
      setFrame("Black");
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const selectedVariant =
    quickViewProduct.variants.find(
      (v) =>
        v.format === format &&
        v.size === size &&
        (format === "Unframed" ? v.frame_finish === "None" : v.frame_finish === frame)
    ) || quickViewProduct.variants[0];

  const handleAdd = async () => {
    if (!selectedVariant) return;
    setAdding(true);
    await addToCart(quickViewProduct.id, selectedVariant.id, 1, true);
    setAdding(false);
    setQuickViewProduct(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        className="fixed inset-0 bg-charcoal/60 backdrop-blur-[2px]"
        onClick={() => setQuickViewProduct(null)}
      />
      <div data-lenis-prevent className="relative z-10 bg-ivory max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 border border-charcoal/15 shadow-2xl max-h-[90vh] overflow-y-auto animate-editorial">
        <button
          type="button"
          aria-label="Close quick view"
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-4 right-4 z-20 p-2 bg-ivory/80 text-charcoal hover:text-champagne-dark"
        >
          <X className="w-5 h-5 stroke-[1.5]" />
        </button>

        <div className="bg-ivory-dark aspect-[3/4] md:aspect-auto overflow-hidden">
          <img
            src={quickViewProduct.images[0]}
            alt={quickViewProduct.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-champagne-dark">
              {quickViewProduct.collection_name || quickViewProduct.collection_slug}
              {quickViewProduct.is_sample === 1 ? " · Editable Sample" : ""}
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl text-charcoal mt-1.5 leading-tight">
              {quickViewProduct.title}
            </h3>
            <p className="text-lg font-medium text-charcoal mt-3">
              {selectedVariant
                ? formatINR(selectedVariant.price_inr)
                : formatINR(quickViewProduct.base_price_inr)}
              <span className="text-xs font-normal text-charcoal-light ml-2">
                ({format === "Framed" ? `Framed · ${frame}` : "Unframed Fine-Art Print"})
              </span>
            </p>

            <div className="mt-6">
              <span className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-2">
                Presentation
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {["Framed", "Unframed"].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFormat(opt)}
                    className={`py-2.5 text-xs uppercase tracking-[0.15em] border transition-colors ${
                      format === opt
                        ? "bg-charcoal text-ivory border-charcoal"
                        : "bg-transparent text-charcoal border-charcoal/20 hover:border-charcoal"
                    }`}
                  >
                    {opt === "Framed" ? "Framed Artwork" : "Unframed Print"}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <span className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-2">
                Size
              </span>
              <div className="grid grid-cols-2 gap-2">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`py-2 text-xs border transition-colors ${
                      size === s
                        ? "border-charcoal bg-ivory-dark text-charcoal font-medium"
                        : "border-charcoal/15 text-charcoal-muted hover:border-charcoal/50"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {format === "Framed" && (
              <div className="mt-5">
                <span className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-2">
                  Frame Finish — {frame}
                </span>
                <div className="flex items-center gap-3">
                  {FRAMES.map((f) => {
                    const swatch =
                      f === "Black" ? "bg-[#171717]" : f === "White" ? "bg-[#FAF8F4]" : "bg-[#B8926A]";
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFrame(f)}
                        className={`flex items-center gap-2 px-3 py-1.5 border text-xs transition-colors ${
                          frame === f
                            ? "border-charcoal bg-ivory-dark"
                            : "border-charcoal/15 hover:border-charcoal/50"
                        }`}
                      >
                        <span className={`w-3.5 h-3.5 rounded-full border border-charcoal/30 ${swatch}`} />
                        <span>{f}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 space-y-3">
            <button type="button" disabled={adding} onClick={handleAdd} className="btn-primary w-full">
              {adding ? "Adding to Bag..." : "Add to Bag"}
            </button>
            <Link
              to={`/product/${quickViewProduct.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="w-full inline-flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.2em] text-charcoal-muted hover:text-charcoal py-2"
            >
              View Full Artwork Details <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
