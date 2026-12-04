import React from "react";
import { Link } from "react-router-dom";
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight, ShieldCheck } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { formatINR } from "../lib/format.js";

export default function CartPage() {
  const { cart, updateCartQuantity, removeCartItem } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-14 sm:py-20">
      <div className="mb-10 pb-6 border-b border-charcoal/12 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">Your Selection</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-charcoal tracking-[0.04em]">Shopping Bag</h1>
        </div>
        <Link to="/shop" className="text-[11px] uppercase tracking-[0.18em] text-charcoal-muted hover:text-charcoal">
          Continue Shopping
        </Link>
      </div>

      {cart.items.length === 0 ? (
        <div className="py-24 text-center border border-charcoal/12 bg-ivory-light">
          <ShoppingBag className="w-10 h-10 mx-auto text-champagne stroke-[1.2] mb-4" />
          <h2 className="font-serif text-2xl text-charcoal mb-2">Your shopping bag is empty</h2>
          <p className="text-xs text-charcoal-muted mb-7 max-w-sm mx-auto font-light">
            Explore our curated framed wall art and unframed archival editions.
          </p>
          <Link to="/shop" className="btn-primary">Explore Collection</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 divide-y divide-charcoal/12 border-b border-charcoal/12">
            {cart.items.map((item) => (
              <div key={item.id} className="py-6 flex flex-col sm:flex-row gap-6">
                <Link to={`/product/${item.slug}`} className="w-28 h-36 shrink-0 bg-ivory-dark border border-charcoal/10 overflow-hidden">
                  <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                </Link>

                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link to={`/product/${item.slug}`} className="font-serif text-2xl text-charcoal hover:text-champagne-dark">
                        {item.title}
                      </Link>
                      <p className="text-xs uppercase tracking-[0.16em] text-charcoal-light mt-1.5">
                        Size: {item.size} · {item.format}
                        {item.format === "Framed" ? ` (${item.frame_finish} Wood)` : " Fine-Art Print"}
                      </p>
                      <p className="text-xs text-charcoal-muted mt-1">Unit price: {formatINR(item.price_inr)}</p>
                    </div>
                    <p className="text-base font-medium text-charcoal">{formatINR(item.line_total_inr)}</p>
                  </div>

                  <div className="flex items-center justify-between mt-5">
                    <div className="inline-flex items-center border border-charcoal/20 bg-ivory-light">
                      <button type="button" onClick={() => updateCartQuantity(item.id, item.quantity - 1)} className="px-3 py-1.5 text-charcoal hover:bg-ivory-dark">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-4 text-xs font-medium">{item.quantity}</span>
                      <button type="button" onClick={() => updateCartQuantity(item.id, item.quantity + 1)} className="px-3 py-1.5 text-charcoal hover:bg-ivory-dark">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCartItem(item.id)}
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-charcoal-light hover:text-charcoal"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="bg-ivory-light border border-charcoal/12 p-7 space-y-5 sticky top-28">
              <h2 className="font-serif text-2xl text-charcoal pb-4 border-b border-charcoal/10">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-charcoal-muted">
                  <span>Subtotal ({cart.item_count} {cart.item_count === 1 ? "item" : "items"})</span>
                  <span>{formatINR(cart.subtotal_inr)}</span>
                </div>
                <div className="flex justify-between text-charcoal-muted">
                  <span>Insured Shipping (India)</span>
                  <span>{cart.shipping_inr === 0 ? "Complimentary" : formatINR(cart.shipping_inr)}</span>
                </div>
                {cart.shipping_inr > 0 && (
                  <p className="text-[11px] text-champagne-dark">
                    Add {formatINR(3500 - cart.subtotal_inr)} more for complimentary pan-India shipping.
                  </p>
                )}
                <div className="flex justify-between text-base font-medium text-charcoal pt-4 border-t border-charcoal/12">
                  <span>Total (incl. GST)</span>
                  <span>{formatINR(cart.total_inr)}</span>
                </div>
              </div>
              <Link to="/checkout" className="btn-primary w-full gap-2">
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>
              <div className="pt-3 flex items-start gap-2.5 text-[11px] text-charcoal-light leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-champagne-dark shrink-0 mt-0.5" />
                <span>Crafted to order in 3–5 business days. Covered by our 100% transit damage replacement guarantee.</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
