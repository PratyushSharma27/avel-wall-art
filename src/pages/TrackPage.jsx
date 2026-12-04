import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Check, Package } from "lucide-react";
import { formatINR, ORDER_STATUS_STEPS } from "../lib/format.js";

export default function TrackPage() {
  const [searchParams] = useSearchParams();
  const initialOrder = searchParams.get("order") || "";
  const [query, setQuery] = useState(initialOrder);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lookupOrder = async (orderNum) => {
    if (!orderNum.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderNum.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Order not found.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Unable to retrieve tracking information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrder) lookupOrder(initialOrder);
  }, [initialOrder]);

  const currentStepIdx = order
    ? ORDER_STATUS_STEPS.findIndex((s) => s.key === order.order_status)
    : -1;

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-8 py-14 sm:py-20">
      <div className="text-center max-w-xl mx-auto mb-10">
        <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">Studio &amp; Courier Status</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-charcoal">Track Your Order</h1>
        <p className="text-sm text-charcoal-muted mt-3 font-light">
          Enter your AVÉL order number (e.g. AVL-2026-1042) to follow printing, framing, and insured pan-India courier progress.
        </p>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); lookupOrder(query); }}
        className="max-w-lg mx-auto flex gap-3 mb-12"
      >
        <input type="text" required value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Enter order number (AVL-...)" className="input-luxury flex-1" />
        <button type="submit" disabled={loading} className="btn-primary gap-2 shrink-0">
          <Search className="w-3.5 h-3.5" /> {loading ? "Checking..." : "Track"}
        </button>
      </form>

      {error && (
        <div className="max-w-lg mx-auto p-4 border border-red-300 bg-red-50 text-red-800 text-xs text-center">{error}</div>
      )}

      {order && (
        <div className="bg-ivory-light border border-charcoal/12 p-7 sm:p-10 space-y-8 animate-editorial">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-charcoal/12">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-champagne-dark">Order {order.order_number}</p>
              <h2 className="font-serif text-2xl sm:text-3xl text-charcoal mt-1">
                {order.full_name} · {order.city}, {order.state}
              </h2>
            </div>
            <div className="text-right text-xs">
              <p className="text-charcoal-light uppercase tracking-[0.16em]">Courier Partner</p>
              <p className="font-medium text-charcoal mt-0.5">{order.courier_partner}</p>
              <p className="text-charcoal-muted mt-0.5">AWB: {order.tracking_number}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            {ORDER_STATUS_STEPS.map((step, idx) => {
              const completed = currentStepIdx >= idx;
              return (
                <div
                  key={step.key}
                  className={`p-3.5 border ${
                    completed ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/15 bg-ivory text-charcoal-light"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] uppercase tracking-[0.16em]">0{idx + 1}</span>
                    {completed && <Check className="w-3.5 h-3.5 text-champagne" />}
                  </div>
                  <p className="text-xs font-medium">{step.label}</p>
                </div>
              );
            })}
          </div>

          <div className="space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-charcoal font-medium">Activity Log</h3>
            <div className="space-y-3 border-l border-champagne pl-5">
              {order.tracking_history.map((h, i) => (
                <div key={i} className="text-xs">
                  <p className="font-medium text-charcoal">
                    {h.label} — <span className="font-normal text-charcoal-muted">{h.location}</span>
                  </p>
                  <p className="text-charcoal-muted font-light mt-0.5">{h.note}</p>
                  <p className="text-[10px] text-charcoal-light mt-0.5">{new Date(h.timestamp).toLocaleString("en-IN")}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-charcoal/12">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[11px] uppercase tracking-[0.2em] text-charcoal font-medium inline-flex items-center gap-2">
                <Package className="w-4 h-4 text-champagne-dark" /> Artworks in Shipment
              </h3>
              <span className="text-sm font-medium text-charcoal">Total: {formatINR(order.total_inr)}</span>
            </div>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <img src={item.image_url} alt={item.title} className="w-12 h-14 object-cover border border-charcoal/10" />
                    <div>
                      <p className="font-serif text-base text-charcoal">{item.title}</p>
                      <p className="text-charcoal-light">
                        {item.size} · {item.format}{item.format === "Framed" ? ` (${item.frame_finish})` : ""} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-medium text-charcoal">{formatINR(item.unit_price_inr * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
