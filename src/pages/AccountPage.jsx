import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { LogOut, Package, Heart, Shield, ArrowRight } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { formatINR } from "../lib/format.js";
import ProductCard from "../components/ProductCard.jsx";

export default function AccountPage() {
  const { user, refreshUser, refreshCart, refreshWishlist, logout } = useStore();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [orders, setOrders] = useState([]);
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [activeTab, setActiveTab] = useState("orders");

  const loadAccountData = useCallback(async () => {
    const [oRes, wRes] = await Promise.all([
      fetch("/api/orders", { credentials: "include" }),
      fetch("/api/wishlist", { credentials: "include" }),
    ]);
    if (oRes.ok) setOrders((await oRes.json()).orders || []);
    if (wRes.ok) setWishlistProducts((await wRes.json()).products || []);
  }, []);

  useEffect(() => {
    if (user) loadAccountData();
  }, [user, loadAccountData]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      await refreshUser();
      await refreshCart();
      await refreshWishlist();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-6 py-16 sm:py-24">
        <div className="text-center mb-8">
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">Collector Access</p>
          <h1 className="font-serif text-4xl text-charcoal">{mode === "login" ? "Sign In" : "Create Account"}</h1>
        </div>

        <div className="bg-ivory-light border border-charcoal/12 p-7 sm:p-8">
          <div className="grid grid-cols-2 border-b border-charcoal/12 mb-6">
            <button
              type="button"
              onClick={() => { setMode("login"); setError(""); }}
              className={`pb-3 text-[11px] uppercase tracking-[0.2em] border-b-2 ${
                mode === "login" ? "border-charcoal text-charcoal font-medium" : "border-transparent text-charcoal-light"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode("register"); setError(""); }}
              className={`pb-3 text-[11px] uppercase tracking-[0.2em] border-b-2 ${
                mode === "register" ? "border-charcoal text-charcoal font-medium" : "border-transparent text-charcoal-light"
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">Full Name</label>
                  <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-luxury" placeholder="Your full name" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">Phone (Optional)</label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-luxury" placeholder="+91 98200 00000" />
                </div>
              </>
            )}

            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">Email Address</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-luxury" placeholder="collector@avel.in" />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">Password</label>
              <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-luxury" placeholder="••••••••" />
            </div>

            {error && <p className="text-xs text-red-700">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? "Please wait..." : mode === "login" ? "Sign In to AVÉL" : "Create Account"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-charcoal/10 text-[11px] text-charcoal-light space-y-1">
            <p className="uppercase tracking-[0.16em] text-charcoal-muted font-medium">Demo Credentials</p>
            <p>Collector: collector@avel.in / AvelCollector2026!</p>
            <p>Studio Admin: admin@avel.in / AvelAdmin2026!</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-14 sm:py-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-charcoal/12">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-1">My Account</p>
          <h1 className="font-serif text-4xl text-charcoal">{user.name}</h1>
          <p className="text-xs text-charcoal-muted mt-1">{user.email}</p>
        </div>

        <div className="flex items-center gap-3">
          {user.role === "admin" && (
            <Link to="/admin" className="btn-champagne gap-2">
              <Shield className="w-3.5 h-3.5" /> Studio Admin
            </Link>
          )}
          <button type="button" onClick={logout} className="btn-secondary gap-2">
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      <div className="flex items-center gap-8 border-b border-charcoal/12 mt-6">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`py-4 text-xs uppercase tracking-[0.2em] inline-flex items-center gap-2 border-b-2 ${
            activeTab === "orders" ? "border-charcoal text-charcoal font-medium" : "border-transparent text-charcoal-light"
          }`}
        >
          <Package className="w-4 h-4" /> Order History ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("wishlist")}
          className={`py-4 text-xs uppercase tracking-[0.2em] inline-flex items-center gap-2 border-b-2 ${
            activeTab === "wishlist" ? "border-charcoal text-charcoal font-medium" : "border-transparent text-charcoal-light"
          }`}
        >
          <Heart className="w-4 h-4" /> Wishlist ({wishlistProducts.length})
        </button>
      </div>

      {activeTab === "orders" ? (
        <div className="mt-8 space-y-6">
          {orders.length === 0 ? (
            <div className="py-16 text-center border border-charcoal/12 bg-ivory-light">
              <p className="font-serif text-2xl text-charcoal mb-2">No orders yet</p>
              <Link to="/shop" className="btn-primary mt-4">Explore Collection</Link>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="border border-charcoal/12 bg-ivory-light p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-charcoal/10">
                  <div className="flex flex-wrap items-center gap-6 text-xs">
                    <div>
                      <span className="uppercase tracking-[0.16em] text-charcoal-light block">Order</span>
                      <span className="font-medium text-charcoal">{order.order_number}</span>
                    </div>
                    <div>
                      <span className="uppercase tracking-[0.16em] text-charcoal-light block">Status</span>
                      <span className="uppercase tracking-[0.14em] text-champagne-dark font-medium">{order.order_status}</span>
                    </div>
                    <div>
                      <span className="uppercase tracking-[0.16em] text-charcoal-light block">Total</span>
                      <span className="font-medium text-charcoal">{formatINR(order.total_inr)}</span>
                    </div>
                  </div>
                  <Link to={`/track?order=${order.order_number}`} className="text-[11px] uppercase tracking-[0.18em] text-charcoal hover:text-champagne-dark inline-flex items-center gap-1.5">
                    Track Shipment <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex gap-3.5 items-center">
                      <img src={item.image_url} alt={item.title} className="w-14 h-18 object-cover border border-charcoal/10" />
                      <div className="text-xs">
                        <p className="font-serif text-base text-charcoal">{item.title}</p>
                        <p className="text-charcoal-light">
                          {item.size} · {item.format}{item.format === "Framed" ? ` (${item.frame_finish})` : ""} × {item.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="mt-8">
          {wishlistProducts.length === 0 ? (
            <div className="py-16 text-center border border-charcoal/12 bg-ivory-light">
              <p className="font-serif text-2xl text-charcoal mb-2">Your wishlist is empty</p>
              <Link to="/shop" className="btn-primary mt-4">Browse Artworks</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {wishlistProducts.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
