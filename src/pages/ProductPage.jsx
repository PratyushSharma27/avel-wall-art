import React, { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Heart, Plus, Minus, ChevronDown, ShieldCheck, Truck, Frame, Sparkles } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { formatINR, SIZES, FRAMES } from "../lib/format.js";
import { FALLBACK_PRODUCTS } from "../lib/fallbackCatalog.js";
import ProductCard from "../components/ProductCard.jsx";

export default function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, wishlistIds, toggleWishlist } = useStore();

  const fallbackProd = FALLBACK_PRODUCTS.find((p) => p.slug === slug) || null;
  const [product, setProduct] = useState(fallbackProd);
  const [related, setRelated] = useState(
    FALLBACK_PRODUCTS.filter((p) => p.slug !== slug).slice(0, 4)
  );
  const [loading, setLoading] = useState(!fallbackProd);

  const [activeImage, setActiveImage] = useState(0);
  const [format, setFormat] = useState("Framed");
  const [size, setSize] = useState("A3");
  const [frame, setFrame] = useState("Black");
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(null);
  const [openAccordion, setOpenAccordion] = useState("paper");

  useEffect(() => {
    const fb = FALLBACK_PRODUCTS.find((p) => p.slug === slug) || null;
    if (fb) {
      setProduct(fb);
      setRelated(FALLBACK_PRODUCTS.filter((p) => p.slug !== slug).slice(0, 4));
      setLoading(false);
    } else {
      setLoading(true);
    }
    setActiveImage(0);
    setQuantity(1);
    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.product) {
          setProduct(data.product);
          setRelated(data.related || []);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="py-28 text-center text-xs uppercase tracking-[0.22em] text-charcoal-light">
        Loading artwork...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="font-serif text-3xl text-charcoal mb-3">Artwork not found</h1>
        <Link to="/shop" className="btn-primary">
          Explore Collection
        </Link>
      </div>
    );
  }

  const isSaved = wishlistIds.includes(product.id);
  const selectedVariant =
    product.variants.find(
      (v) =>
        v.format === format &&
        v.size === size &&
        (format === "Unframed" ? v.frame_finish === "None" : v.frame_finish === frame)
    ) || product.variants[0];

  const handleAddToCart = async () => {
    if (!selectedVariant) return;
    setSubmitting("cart");
    await addToCart(product.id, selectedVariant.id, quantity, true);
    setSubmitting(null);
  };

  const handleBuyNow = async () => {
    if (!selectedVariant) return;
    setSubmitting("buy");
    const ok = await addToCart(product.id, selectedVariant.id, quantity, false);
    setSubmitting(null);
    if (ok) navigate("/checkout");
  };

  const accordionItems = [
    {
      id: "paper",
      title: "Paper & Archival Printing Specifications",
      content: `${product.specs.paper}\n\n${product.specs.printing}`,
    },
    {
      id: "frame",
      title: "Frame Material & Finish (Framed vs Unframed)",
      content: `${product.specs.frameMaterial}\n\n${product.specs.frameFinish}\n\nUnframed Option: ${product.specs.unframedNote}`,
    },
    {
      id: "delivery",
      title: "Delivery & Packaging Across India",
      content: product.specs.delivery,
    },
    {
      id: "care",
      title: "Care Instructions",
      content: product.specs.care,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-10 sm:py-16">
      <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.18em] text-charcoal-light mb-8 flex items-center gap-2">
        <Link to="/" className="hover:text-charcoal">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-charcoal">Shop</Link>
        <span>/</span>
        <Link to={`/collections/${product.collection_slug}`} className="hover:text-charcoal">
          {product.collection_name || product.collection_slug}
        </Link>
        <span>/</span>
        <span className="text-charcoal truncate">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[4/5] bg-ivory-dark border border-charcoal/12 overflow-hidden">
            <img
              src={product.images[activeImage] || product.images[0]}
              alt={`${product.title} — view ${activeImage + 1}`}
              className="w-full h-full object-cover transition-all duration-500"
            />
            <div className="absolute bottom-4 left-4 bg-ivory/92 backdrop-blur-sm border border-charcoal/12 px-3.5 py-2 flex items-center gap-2.5">
              <span
                className={`w-3 h-3 rounded-full border border-charcoal/30 ${
                  format === "Unframed"
                    ? "bg-transparent border-dashed"
                    : frame === "Black"
                    ? "bg-[#171717]"
                    : frame === "White"
                    ? "bg-[#FAF8F4]"
                    : "bg-[#B8926A]"
                }`}
              />
              <span className="text-[10px] uppercase tracking-[0.18em] text-charcoal">
                {format === "Framed" ? `Framed · ${frame} · ${size}` : `Unframed Archival Print · ${size}`}
              </span>
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`relative aspect-[4/5] overflow-hidden border transition-all ${
                    activeImage === idx ? "border-charcoal opacity-100" : "border-charcoal/12 opacity-65 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt={`${product.title} thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  <span className="absolute bottom-1 left-1 right-1 bg-charcoal/65 text-ivory text-[9px] uppercase tracking-[0.14em] py-0.5 text-center">
                    {idx === 0 ? "Framed Art" : `Room Mockup ${idx}`}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Controls */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="pb-6 border-b border-charcoal/12">
            <div className="flex items-center justify-between gap-2 mb-2">
              <Link
                to={`/collections/${product.collection_slug}`}
                className="text-[11px] uppercase tracking-[0.22em] text-champagne-dark hover:text-charcoal"
              >
                {product.collection_name || product.collection_slug} Collection
              </Link>
              {product.is_sample === 1 && (
                <span className="text-[10px] uppercase tracking-[0.16em] px-2.5 py-0.5 border border-champagne text-charcoal-muted">
                  Editable Sample
                </span>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl text-charcoal leading-tight">{product.title}</h1>
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-medium text-charcoal">
                {selectedVariant ? formatINR(selectedVariant.price_inr) : formatINR(product.base_price_inr)}
              </span>
              <span className="text-xs text-charcoal-light">
                Inclusive of all taxes · Free shipping above ₹3,500
              </span>
            </div>
          </div>

          <div className="py-6 border-b border-charcoal/12 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] uppercase tracking-[0.2em] text-charcoal font-medium">
                  1. Presentation
                </span>
                <span className="text-[11px] text-charcoal-light">
                  {format === "Framed" ? "Ready to hang" : "Print only · Ships rolled"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormat("Framed")}
                  className={`p-3.5 text-left border transition-colors ${
                    format === "Framed"
                      ? "bg-charcoal text-ivory border-charcoal"
                      : "bg-ivory-light text-charcoal border-charcoal/20 hover:border-charcoal"
                  }`}
                >
                  <span className="block text-xs uppercase tracking-[0.16em] font-medium">Framed Artwork</span>
                  <span className={`block text-[11px] mt-0.5 ${format === "Framed" ? "text-ivory/70" : "text-charcoal-light"}`}>
                    Solid wood + acrylic glazing
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormat("Unframed")}
                  className={`p-3.5 text-left border transition-colors ${
                    format === "Unframed"
                      ? "bg-charcoal text-ivory border-charcoal"
                      : "bg-ivory-light text-charcoal border-charcoal/20 hover:border-charcoal"
                  }`}
                >
                  <span className="block text-xs uppercase tracking-[0.16em] font-medium">Unframed Print</span>
                  <span className={`block text-[11px] mt-0.5 ${format === "Unframed" ? "text-ivory/70" : "text-charcoal-light"}`}>
                    Archival cotton paper only
                  </span>
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] uppercase tracking-[0.2em] text-charcoal font-medium">2. Size</span>
                <span className="text-[11px] text-charcoal-light">Selected: {size}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`py-2.5 px-2 text-xs border transition-colors ${
                      size === s
                        ? "bg-charcoal text-ivory border-charcoal font-medium"
                        : "bg-ivory-light text-charcoal border-charcoal/20 hover:border-charcoal"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {format === "Framed" && (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-charcoal font-medium">
                    3. Frame Finish
                  </span>
                  <span className="text-[11px] text-charcoal-light">{frame}</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {FRAMES.map((f) => {
                    const swatch = f === "Black" ? "bg-[#171717]" : f === "White" ? "bg-[#FAF8F4]" : "bg-[#B8926A]";
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFrame(f)}
                        className={`flex items-center justify-center gap-2 py-2.5 px-3 border text-xs transition-colors ${
                          frame === f
                            ? "border-charcoal bg-ivory-dark text-charcoal font-medium"
                            : "border-charcoal/20 bg-ivory-light text-charcoal-muted hover:border-charcoal"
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

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-charcoal/25 bg-ivory-light">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 py-3 text-charcoal hover:bg-ivory-dark"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-sm font-medium min-w-[40px] text-center">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="px-3.5 py-3 text-charcoal hover:bg-ivory-dark"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button type="button" disabled={submitting !== null} onClick={handleAddToCart} className="btn-primary flex-1">
                  {submitting === "cart" ? "Adding to Bag..." : "Add to Cart"}
                </button>

                <button
                  type="button"
                  aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
                  onClick={() => toggleWishlist(product.id)}
                  className="p-3.5 border border-charcoal/25 bg-ivory-light text-charcoal hover:border-charcoal"
                >
                  <Heart className={`w-4 h-4 stroke-[1.5] ${isSaved ? "fill-charcoal" : ""}`} />
                </button>
              </div>

              <button type="button" disabled={submitting !== null} onClick={handleBuyNow} className="btn-champagne w-full">
                {submitting === "buy" ? "Preparing Checkout..." : "Buy Now"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 py-5 border-b border-charcoal/12 text-center">
            <div className="space-y-1">
              <Sparkles className="w-4 h-4 mx-auto text-champagne-dark stroke-[1.5]" />
              <p className="text-[10px] uppercase tracking-[0.14em] text-charcoal-muted">Museum Cotton</p>
            </div>
            <div className="space-y-1">
              <Frame className="w-4 h-4 mx-auto text-champagne-dark stroke-[1.5]" />
              <p className="text-[10px] uppercase tracking-[0.14em] text-charcoal-muted">Solid Wood Frame</p>
            </div>
            <div className="space-y-1">
              <Truck className="w-4 h-4 mx-auto text-champagne-dark stroke-[1.5]" />
              <p className="text-[10px] uppercase tracking-[0.14em] text-charcoal-muted">Insured Delivery</p>
            </div>
          </div>

          <div className="py-6 border-b border-charcoal/12">
            <h2 className="text-[11px] uppercase tracking-[0.22em] text-charcoal font-medium mb-3">
              About This Artwork
            </h2>
            <p className="text-sm text-charcoal-muted leading-relaxed font-light">{product.description}</p>
          </div>

          <div className="divide-y divide-charcoal/12 border-b border-charcoal/12">
            {accordionItems.map((item) => {
              const isOpen = openAccordion === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? "" : item.id)}
                    className="w-full py-4 flex items-center justify-between text-left"
                  >
                    <span className="text-[11px] uppercase tracking-[0.18em] text-charcoal font-medium">
                      {item.title}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-charcoal-light transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="pb-5 text-xs text-charcoal-muted leading-relaxed whitespace-pre-line font-light">
                      {item.content}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex items-center gap-2.5 text-xs text-charcoal-light">
            <ShieldCheck className="w-4 h-4 text-champagne-dark shrink-0" />
            <span>Damage-free transit guarantee — instant replacement if damaged in shipping.</span>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24 pt-16 border-t border-charcoal/12">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-champagne-dark mb-2">
                Curated Pairings
              </p>
              <h2 className="font-serif text-3xl text-charcoal">You May Also Appreciate</h2>
            </div>
            <Link to="/shop" className="text-[11px] uppercase tracking-[0.18em] text-charcoal hover:text-champagne-dark">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
