import React from "react";
import { Link } from "react-router-dom";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { formatINR } from "../lib/format.js";

export default function CartDrawer() {
  const { cart, isCartOpen, setIsCartOpen, updateCartQuantity, removeCartItem } = useStore();
  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-charcoal/50 backdrop-blur-[2px]"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-ivory h-full flex flex-col border-l border-charcoal/15 shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-charcoal/12">
          <div>
            <h2 className="font-serif text-xl tracking-[0.12em] uppercase text-charcoal">
              Shopping Bag
            </h2>
            <p className="text-[11px] uppercase tracking-[0.18em] text-charcoal-light mt-0.5">
              {cart.item_count} {cart.item_count === 1 ? "piece" : "pieces"} selected
            </p>
          </div>
          <button
            type="button"
            aria-label="Close shopping bag"
            onClick={() => setIsCartOpen(false)}
            className="p-2 text-charcoal hover:text-champagne-dark"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        <div data-lenis-prevent className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <ShoppingBag className="w-10 h-10 text-champagne stroke-[1.2] mb-4" />
              <p className="font-serif text-xl text-charcoal mb-2">Your bag is empty</p>
              <p className="text-xs text-charcoal-light max-w-xs leading-relaxed mb-6">
                Explore our curated collections of framed and unframed archival wall art.
              </p>
              <Link to="/shop" onClick={() => setIsCartOpen(false)} className="btn-primary">
                Explore Collection
              </Link>
            </div>
          ) : (
            cart.items.map((item) => (
              <div key={item.id} className="flex gap-4 pb-6 border-b border-charcoal/10 last:border-0">
                <Link
                  to={`/product/${item.slug}`}
                  onClick={() => setIsCartOpen(false)}
                  className="w-20 h-24 shrink-0 bg-ivory-dark overflow-hidden border border-charcoal/10"
                >
                  <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={() => setIsCartOpen(false)}
                      className="font-serif text-base text-charcoal hover:text-champagne-dark leading-snug"
                    >
                      {item.title}
                    </Link>
                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() => removeCartItem(item.id)}
                      className="text-charcoal-light hover:text-charcoal p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal-light mt-1">
                    {item.size} · {item.format}
                    {item.format === "Framed" ? ` (${item.frame_finish})` : " Print"}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-charcoal/20">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="px-2.5 py-1 text-charcoal hover:bg-ivory-dark"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-xs font-medium">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        className="px-2.5 py-1 text-charcoal hover:bg-ivory-dark"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-medium text-charcoal">
                      {formatINR(item.line_total_inr)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="border-t border-charcoal/12 px-6 py-5 bg-ivory-light space-y-4">
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-charcoal-muted">
                <span>Subtotal</span>
                <span>{formatINR(cart.subtotal_inr)}</span>
              </div>
              <div className="flex justify-between text-charcoal-muted">
                <span>Insured Pan-India Shipping</span>
                <span>{cart.shipping_inr === 0 ? "Complimentary" : formatINR(cart.shipping_inr)}</span>
              </div>
              <div className="flex justify-between text-sm font-medium text-charcoal pt-2 border-t border-charcoal/10">
                <span className="uppercase tracking-[0.14em]">Total (incl. taxes)</span>
                <span>{formatINR(cart.total_inr)}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/cart" onClick={() => setIsCartOpen(false)} className="btn-secondary text-center">
                View Bag
              </Link>
              <Link to="/checkout" onClick={() => setIsCartOpen(false)} className="btn-primary text-center">
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
