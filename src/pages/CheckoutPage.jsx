import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Lock, CheckCircle2, AlertCircle, ArrowRight, Truck } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { formatINR, INDIAN_STATES } from "../lib/format.js";

export default function CheckoutPage() {
  const { cart, user, refreshCart } = useStore();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
    payment_method: "razorpay",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [razorpayNotice, setRazorpayNotice] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        full_name: prev.full_name || user.name,
        email: prev.email || user.email,
        phone: prev.phone || user.phone,
      }));
    }
  }, [user]);

  const placeOrderRecord = async (extra = {}) => {
    const res = await fetch("/api/orders", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, ...extra }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Unable to complete order.");
    setConfirmedOrder(data.order);
    await refreshCart();
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError("");
    setRazorpayNotice(null);

    if (!/^\d{6}$/.test(form.pincode.trim())) {
      setError("Please enter a valid 6-digit Indian PIN code.");
      return;
    }

    setSubmitting(true);
    try {
      if (form.payment_method === "cod") {
        await placeOrderRecord();
        return;
      }

      const rzpInit = await fetch("/api/checkout/razorpay", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount_inr: cart.total_inr }),
      });
      const rzpData = await rzpInit.json();
      if (!rzpInit.ok) throw new Error(rzpData.error || "Could not initialize Razorpay checkout.");

      if (rzpData.mode === "live") {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Failed to load Razorpay SDK"));
          document.body.appendChild(script);
        });

        const rzp = new window.Razorpay({
          key: rzpData.keyId,
          amount: rzpData.amount,
          currency: "INR",
          name: "AVÉL",
          description: "Curated Framed Wall Art",
          order_id: rzpData.razorpayOrderId,
          prefill: { name: form.full_name, email: form.email, contact: form.phone },
          theme: { color: "#171717" },
          handler: async (response) => {
            try {
              await placeOrderRecord({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
            } catch (err) {
              setError(err.message || "Verification failed.");
            } finally {
              setSubmitting(false);
            }
          },
          modal: { ondismiss: () => setSubmitting(false) },
        });
        rzp.open();
        return;
      }

      setRazorpayNotice(rzpData.setupMessage);
      await placeOrderRecord({ razorpay_order_id: rzpData.razorpayOrderId });
    } catch (err) {
      setError(err.message || "Checkout failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <CheckCircle2 className="w-12 h-12 mx-auto text-champagne-dark stroke-[1.4] mb-5" />
        <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">Order Confirmed</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-charcoal">Thank You for Collecting with AVÉL</h1>
        <p className="text-sm text-charcoal-muted mt-4 leading-relaxed font-light">
          Your order <span className="text-charcoal font-medium">{confirmedOrder.order_number}</span> has been queued for archival printing and studio framing.
        </p>

        {confirmedOrder.payment_status === "sandbox_paid" && (
          <div className="mt-6 p-4 bg-ivory-dark/70 border border-champagne text-left text-xs text-charcoal-muted leading-relaxed">
            <strong className="text-charcoal uppercase tracking-wider block mb-1">Sandbox Payment Mode</strong>
            Completed in Razorpay Test/Sandbox mode because <code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code> are not set in <code>.env</code>.
          </div>
        )}

        <div className="mt-8 bg-ivory-light border border-charcoal/12 p-6 text-left grid grid-cols-2 gap-4 text-xs">
          <div>
            <p className="uppercase tracking-[0.18em] text-charcoal-light">Order Number</p>
            <p className="text-charcoal font-medium mt-1">{confirmedOrder.order_number}</p>
          </div>
          <div>
            <p className="uppercase tracking-[0.18em] text-charcoal-light">Tracking ID</p>
            <p className="text-charcoal font-medium mt-1">{confirmedOrder.tracking_number}</p>
          </div>
          <div>
            <p className="uppercase tracking-[0.18em] text-charcoal-light">Total Paid</p>
            <p className="text-charcoal font-medium mt-1">{formatINR(confirmedOrder.total_inr)}</p>
          </div>
          <div>
            <p className="uppercase tracking-[0.18em] text-charcoal-light">Payment</p>
            <p className="text-charcoal font-medium mt-1 uppercase">
              {confirmedOrder.payment_method === "cod" ? "Cash on Delivery" : "Razorpay"}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link to={`/track?order=${confirmedOrder.order_number}`} className="btn-primary gap-2">
            <Truck className="w-4 h-4" /> Track Your Order
          </Link>
          <Link to="/shop" className="btn-secondary">Continue Exploring</Link>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="font-serif text-3xl text-charcoal mb-3">Your bag is empty</h1>
        <p className="text-sm text-charcoal-muted mb-6 font-light">Add an artwork to your bag before proceeding to checkout.</p>
        <Link to="/shop" className="btn-primary">Shop Artworks</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12 sm:py-16">
      <div className="mb-10 pb-5 border-b border-charcoal/12 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-1">Secure Checkout · India</p>
          <h1 className="font-serif text-3xl sm:text-4xl text-charcoal">Complete Your Order</h1>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-charcoal-muted">
          <Lock className="w-4 h-4 text-champagne-dark" /> 256-bit Encrypted Checkout
        </div>
      </div>

      <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 space-y-10">
          <section className="space-y-5">
            <h2 className="font-serif text-2xl text-charcoal border-b border-charcoal/10 pb-3">1. Delivery Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">Full Name *</label>
                <input type="text" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Recipient full name" className="input-luxury" />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">Email Address *</label>
                <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="input-luxury" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">Mobile Number (India) *</label>
              <input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98200 00000" className="input-luxury" />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">Street Address / Flat &amp; Building *</label>
              <input type="text" required value={form.address_line1} onChange={(e) => setForm({ ...form, address_line1: e.target.value })} placeholder="Apartment, floor, street name" className="input-luxury" />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">Landmark / Locality (Optional)</label>
              <input type="text" value={form.address_line2} onChange={(e) => setForm({ ...form, address_line2: e.target.value })} placeholder="Near landmark" className="input-luxury" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">City *</label>
                <input type="text" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Mumbai" className="input-luxury" />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">State *</label>
                <select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="input-luxury">
                  {INDIAN_STATES.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">PIN Code *</label>
                <input type="text" required maxLength={6} pattern="\d{6}" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "") })} placeholder="400001" className="input-luxury" />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-charcoal border-b border-charcoal/10 pb-3">2. Payment Method (India)</h2>
            <div className="space-y-3">
              <label className={`block p-5 border cursor-pointer ${form.payment_method === "razorpay" ? "border-charcoal bg-ivory-light" : "border-charcoal/15"}`}>
                <div className="flex items-start gap-3">
                  <input type="radio" name="payment_method" checked={form.payment_method === "razorpay"} onChange={() => setForm({ ...form, payment_method: "razorpay" })} className="mt-1 accent-charcoal" />
                  <div>
                    <p className="text-sm font-medium text-charcoal">Razorpay — UPI, Cards, Netbanking &amp; Wallets</p>
                    <p className="text-xs text-charcoal-muted mt-1 font-light">Pay securely with GPay, PhonePe, Paytm UPI, RuPay, Visa, Mastercard, or Indian Netbanking.</p>
                    <p className="text-[11px] text-champagne-dark mt-2">
                      Note: Runs in Razorpay Sandbox Mode until <code>RAZORPAY_KEY_ID</code> &amp; <code>RAZORPAY_KEY_SECRET</code> are added to <code>.env</code>.
                    </p>
                  </div>
                </div>
              </label>

              <label className={`block p-5 border cursor-pointer ${form.payment_method === "cod" ? "border-charcoal bg-ivory-light" : "border-charcoal/15"}`}>
                <div className="flex items-start gap-3">
                  <input type="radio" name="payment_method" checked={form.payment_method === "cod"} onChange={() => setForm({ ...form, payment_method: "cod" })} className="mt-1 accent-charcoal" />
                  <div>
                    <p className="text-sm font-medium text-charcoal">Cash on Delivery (COD)</p>
                    <p className="text-xs text-charcoal-muted mt-1 font-light">Pay in cash or UPI upon delivery across serviceable Indian PIN codes.</p>
                  </div>
                </div>
              </label>
            </div>
          </section>

          {error && (
            <div className="p-4 border border-red-300 bg-red-50 text-red-800 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" /> <span>{error}</span>
            </div>
          )}
          {razorpayNotice && <div className="p-4 border border-champagne bg-ivory-light text-xs text-charcoal-muted">{razorpayNotice}</div>}

          <button type="submit" disabled={submitting} className="btn-primary w-full py-4 gap-2">
            {submitting
              ? "Processing Order..."
              : form.payment_method === "cod"
              ? `Place COD Order · ${formatINR(cart.total_inr)}`
              : `Pay ${formatINR(cart.total_inr)} via Razorpay`}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-ivory-light border border-charcoal/12 p-7 space-y-5 sticky top-28">
            <h2 className="font-serif text-2xl text-charcoal pb-3 border-b border-charcoal/10">In Your Bag ({cart.item_count})</h2>
            <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div key={item.id} className="flex gap-3.5">
                  <img src={item.image_url} alt={item.title} className="w-16 h-20 object-cover border border-charcoal/10 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-base text-charcoal truncate">{item.title}</p>
                    <p className="text-[11px] text-charcoal-light mt-0.5">
                      {item.size} · {item.format}
                      {item.format === "Framed" ? ` (${item.frame_finish})` : ""} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-xs font-medium text-charcoal shrink-0">{formatINR(item.line_total_inr)}</p>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-charcoal/12 space-y-2.5 text-sm">
              <div className="flex justify-between text-charcoal-muted"><span>Subtotal</span><span>{formatINR(cart.subtotal_inr)}</span></div>
              <div className="flex justify-between text-charcoal-muted"><span>Insured Pan-India Delivery</span><span>{cart.shipping_inr === 0 ? "Complimentary" : formatINR(cart.shipping_inr)}</span></div>
              <div className="flex justify-between text-base font-medium text-charcoal pt-3 border-t border-charcoal/12"><span>Total (incl. GST)</span><span>{formatINR(cart.total_inr)}</span></div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
