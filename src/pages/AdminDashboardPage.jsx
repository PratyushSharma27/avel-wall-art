import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2, Edit3, Package, Layers, ShoppingBag, Mail, LogOut, Check } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { formatINR } from "../lib/format.js";

export default function AdminDashboardPage() {
  const { user, refreshUser, logout, showToast } = useStore();
  const [loginForm, setLoginForm] = useState({ email: "admin@avel.in", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [tab, setTab] = useState("products");

  const [products, setProducts] = useState([]);
  const [collections, setCollections] = useState([]);
  const [orders, setOrders] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [messages, setMessages] = useState([]);

  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState({
    title: "",
    subtitle: "",
    collection_slug: "automotive",
    base_price_inr: 1690,
    description: "",
    image1: "/images/col-automotive.jpg",
    image2: "/images/lifestyle-living.jpg",
    is_bestseller: false,
    is_sample: false,
    status: "active",
  });

  const [colForm, setColForm] = useState({
    name: "",
    tagline: "",
    description: "",
    image_url: "/images/col-minimalist.jpg",
  });

  const loadAdminData = useCallback(async () => {
    const [pRes, cRes, oRes, nRes, mRes] = await Promise.all([
      fetch("/api/products?includeAll=true", { credentials: "include" }),
      fetch("/api/collections", { credentials: "include" }),
      fetch("/api/orders?scope=admin", { credentials: "include" }),
      fetch("/api/newsletter", { credentials: "include" }),
      fetch("/api/contact", { credentials: "include" }),
    ]);
    if (pRes.ok) setProducts((await pRes.json()).products || []);
    if (cRes.ok) setCollections((await cRes.json()).collections || []);
    if (oRes.ok) setOrders((await oRes.json()).orders || []);
    if (nRes.ok) setSubscribers((await nRes.json()).subscribers || []);
    if (mRes.ok) setMessages((await mRes.json()).messages || []);
  }, []);

  useEffect(() => {
    if (user?.role === "admin") loadAdminData();
  }, [user, loadAdminData]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm),
      });
      const text = await res.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch {
        setLoginError("Server returned an unexpected response. Please redeploy or check API logs.");
        return;
      }
      if (!res.ok) {
        setLoginError(data.error || "Invalid credentials.");
        return;
      }
      if (data.user?.role !== "admin") {
        setLoginError("This account does not have Studio Admin privileges.");
        return;
      }
      await refreshUser();
      await loadAdminData();
    } catch {
      setLoginError("Network error while contacting AVÉL Studio API.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const images = [productForm.image1, productForm.image2].filter((s) => s.trim());
    const payload = {
      title: productForm.title,
      subtitle: productForm.subtitle,
      collection_slug: productForm.collection_slug,
      base_price_inr: Number(productForm.base_price_inr),
      description: productForm.description,
      images,
      is_bestseller: productForm.is_bestseller,
      is_sample: productForm.is_sample,
      status: productForm.status,
    };

    const res = await fetch(editingProductId ? `/api/products/${editingProductId}` : "/api/products", {
      method: editingProductId ? "PATCH" : "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      showToast(editingProductId ? "Artwork updated" : "Artwork added to catalogue");
      setEditingProductId(null);
      setProductForm({
        title: "",
        subtitle: "",
        collection_slug: "minimalist",
        base_price_inr: 1490,
        description: "",
        image1: "/images/col-minimalist.jpg",
        image2: "/images/lifestyle-living.jpg",
        is_bestseller: false,
        is_sample: false,
        status: "active",
      });
      await loadAdminData();
    } else {
      showToast("Failed to save artwork");
    }
  };

  const startEditProduct = (p) => {
    setEditingProductId(p.id);
    setProductForm({
      title: p.title,
      subtitle: p.subtitle,
      collection_slug: p.collection_slug,
      base_price_inr: p.base_price_inr,
      description: p.description,
      image1: p.images[0] || "/images/col-minimalist.jpg",
      image2: p.images[1] || "/images/lifestyle-living.jpg",
      is_bestseller: p.is_bestseller === 1,
      is_sample: false,
      status: p.status,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteProduct = async (id) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE", credentials: "include" });
    if (res.ok) {
      showToast("Artwork removed");
      await loadAdminData();
    }
  };

  const updateOrderStatus = async (orderNumber, order_status, tracking_number, courier_partner) => {
    const res = await fetch(`/api/orders/${orderNumber}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_status, tracking_number, courier_partner }),
    });
    if (res.ok) {
      showToast(`Order ${orderNumber} updated to ${order_status}`);
      await loadAdminData();
    }
  };

  const handleSaveCollection = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/collections", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(colForm),
    });
    if (res.ok) {
      showToast("Collection saved");
      setColForm({ name: "", tagline: "", description: "", image_url: "/images/col-minimalist.jpg" });
      await loadAdminData();
    }
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-md mx-auto px-6 py-20">
        <div className="text-center mb-8">
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">AVÉL Studio</p>
          <h1 className="font-serif text-4xl text-charcoal">Admin Dashboard</h1>
          <p className="text-xs text-charcoal-muted mt-2 font-light">
            Sign in with your studio administrator account to manage artworks, collections, and orders.
          </p>
        </div>

        <form onSubmit={handleAdminLogin} className="bg-ivory-light border border-charcoal/12 p-7 space-y-4">
          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">Admin Email</label>
            <input type="email" required value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} className="input-luxury" />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-1.5">Password</label>
            <input type="password" required value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} placeholder="••••••••" className="input-luxury" />
          </div>
          {loginError && <p className="text-xs text-red-700">{loginError}</p>}
          <button type="submit" disabled={loggingIn} className="btn-primary w-full">
            {loggingIn ? "Signing In..." : "Enter Studio Admin"}
          </button>
          <div className="pt-3 border-t border-charcoal/10 flex items-center justify-between gap-2 text-[11px] text-charcoal-light">
            <span>
              Default: <code>admin@avel.in</code> / <code>AvelAdmin2026!</code>
            </span>
            <button
              type="button"
              onClick={() => setLoginForm({ email: "admin@avel.in", password: "AvelAdmin2026!" })}
              className="underline text-charcoal hover:text-champagne-dark shrink-0"
            >
              Auto-fill
            </button>
          </div>
        </form>
      </div>
    );
  }

  const totalRevenue = orders.reduce((acc, o) => acc + o.total_inr, 0);

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-charcoal/12">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-1">AVÉL Management Suite</p>
          <h1 className="font-serif text-4xl text-charcoal">Studio Admin Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/" className="btn-secondary">View Storefront</Link>
          <button type="button" onClick={logout} className="btn-primary gap-2"><LogOut className="w-3.5 h-3.5" /> Sign Out</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 my-8">
        <div className="bg-ivory-light border border-charcoal/12 p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal-light">Gross Revenue</p>
          <p className="font-serif text-3xl text-charcoal mt-1">{formatINR(totalRevenue)}</p>
        </div>
        <div className="bg-ivory-light border border-charcoal/12 p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal-light">Total Orders</p>
          <p className="font-serif text-3xl text-charcoal mt-1">{orders.length}</p>
        </div>
        <div className="bg-ivory-light border border-charcoal/12 p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal-light">Catalogue Artworks</p>
          <p className="font-serif text-3xl text-charcoal mt-1">{products.length}</p>
        </div>
        <div className="bg-ivory-light border border-charcoal/12 p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal-light">Subscribers</p>
          <p className="font-serif text-3xl text-charcoal mt-1">{subscribers.length}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 border-b border-charcoal/12 mb-8">
        {[
          { id: "products", label: "Products", icon: ShoppingBag },
          { id: "orders", label: `Orders (${orders.length})`, icon: Package },
          { id: "collections", label: `Collections (${collections.length})`, icon: Layers },
          { id: "messages", label: `Inbox & Newsletter (${messages.length + subscribers.length})`, icon: Mail },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-3.5 text-xs uppercase tracking-[0.2em] inline-flex items-center gap-2 border-b-2 ${
                tab === t.id ? "border-charcoal text-charcoal font-medium" : "border-transparent text-charcoal-light hover:text-charcoal"
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === "products" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <form onSubmit={handleSaveProduct} className="lg:col-span-5 bg-ivory-light border border-charcoal/12 p-6 space-y-4 self-start">
            <div className="flex items-center justify-between pb-3 border-b border-charcoal/10">
              <h2 className="font-serif text-2xl text-charcoal">{editingProductId ? "Edit Artwork" : "Add New Artwork"}</h2>
              {editingProductId && (
                <button type="button" onClick={() => setEditingProductId(null)} className="text-xs underline text-charcoal-muted">Cancel</button>
              )}
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-charcoal-muted mb-1">Artwork Title *</label>
              <input type="text" required value={productForm.title} onChange={(e) => setProductForm({ ...productForm, title: e.target.value })} placeholder="e.g. Solitude in Concrete" className="input-luxury" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-charcoal-muted mb-1">Collection</label>
                <select value={productForm.collection_slug} onChange={(e) => setProductForm({ ...productForm, collection_slug: e.target.value })} className="input-luxury">
                  {collections.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-charcoal-muted mb-1">Base Price (INR)</label>
                <input type="number" required min={299} value={productForm.base_price_inr} onChange={(e) => setProductForm({ ...productForm, base_price_inr: Number(e.target.value) })} className="input-luxury" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-charcoal-muted mb-1">Primary Framed Image URL</label>
              <input type="text" value={productForm.image1} onChange={(e) => setProductForm({ ...productForm, image1: e.target.value })} className="input-luxury text-xs" />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-charcoal-muted mb-1">Room Mockup Image URL</label>
              <input type="text" value={productForm.image2} onChange={(e) => setProductForm({ ...productForm, image2: e.target.value })} className="input-luxury text-xs" />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-charcoal-muted mb-1">Description</label>
              <textarea rows={3} value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} className="input-luxury resize-none" />
            </div>
            <div className="flex items-center gap-6 text-xs pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={productForm.is_bestseller} onChange={(e) => setProductForm({ ...productForm, is_bestseller: e.target.checked })} className="accent-charcoal" />
                Feature in Bestsellers
              </label>
              <select value={productForm.status} onChange={(e) => setProductForm({ ...productForm, status: e.target.value })} className="bg-ivory border border-charcoal/20 px-2.5 py-1 text-xs">
                <option value="active">Active</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <button type="submit" className="btn-primary w-full gap-2">
              <Plus className="w-4 h-4" /> {editingProductId ? "Save Changes" : "Publish Artwork (Auto-Generates Variants)"}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {products.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-4 p-4 border border-charcoal/12 bg-ivory-light">
                <div className="flex items-center gap-4 min-w-0">
                  <img src={p.images[0]} alt={p.title} className="w-14 h-18 object-cover border border-charcoal/10 shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-serif text-lg text-charcoal truncate">{p.title}</p>
                      {p.is_sample === 1 && <span className="text-[9px] uppercase tracking-[0.14em] px-2 py-0.5 bg-ivory-dark text-charcoal-muted">Sample</span>}
                    </div>
                    <p className="text-xs text-charcoal-light mt-0.5">
                      {p.collection_name} · Base {formatINR(p.base_price_inr)} · {p.variants.length} variants · <span className="uppercase">{p.status}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => startEditProduct(p)} className="p-2 border border-charcoal/15 hover:border-charcoal text-charcoal"><Edit3 className="w-4 h-4" /></button>
                  <button type="button" onClick={() => deleteProduct(p.id)} className="p-2 border border-charcoal/15 hover:border-red-600 hover:text-red-700 text-charcoal-muted"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-5">
          {orders.length === 0 ? (
            <p className="text-sm text-charcoal-muted py-12 text-center border border-charcoal/12">No orders placed yet.</p>
          ) : (
            orders.map((order) => <OrderAdminRow key={order.id} order={order} onUpdate={updateOrderStatus} />)
          )}
        </div>
      )}

      {tab === "collections" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <form onSubmit={handleSaveCollection} className="lg:col-span-5 bg-ivory-light border border-charcoal/12 p-6 space-y-4 self-start">
            <h2 className="font-serif text-2xl text-charcoal pb-3 border-b border-charcoal/10">Create or Update Collection</h2>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-charcoal-muted mb-1">Collection Name *</label>
              <input type="text" required value={colForm.name} onChange={(e) => setColForm({ ...colForm, name: e.target.value })} className="input-luxury" />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-charcoal-muted mb-1">Tagline</label>
              <input type="text" value={colForm.tagline} onChange={(e) => setColForm({ ...colForm, tagline: e.target.value })} className="input-luxury" />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-charcoal-muted mb-1">Cover Image URL</label>
              <input type="text" value={colForm.image_url} onChange={(e) => setColForm({ ...colForm, image_url: e.target.value })} className="input-luxury text-xs" />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-charcoal-muted mb-1">Description</label>
              <textarea rows={3} value={colForm.description} onChange={(e) => setColForm({ ...colForm, description: e.target.value })} className="input-luxury resize-none" />
            </div>
            <button type="submit" className="btn-primary w-full">Save Collection</button>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {collections.map((c) => (
              <div key={c.slug} className="flex gap-4 p-4 border border-charcoal/12 bg-ivory-light">
                <img src={c.image_url} alt={c.name} className="w-16 h-20 object-cover border border-charcoal/10 shrink-0" />
                <div>
                  <p className="font-serif text-xl text-charcoal">{c.name}</p>
                  <p className="text-[11px] text-charcoal-light">/{c.slug}</p>
                  <p className="text-xs text-charcoal-muted mt-1 line-clamp-2">{c.tagline}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "messages" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <h2 className="font-serif text-2xl text-charcoal mb-4">Client Inquiries ({messages.length})</h2>
            <div className="space-y-4">
              {messages.length === 0 ? (
                <p className="text-xs text-charcoal-light">No contact messages yet.</p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="p-4 border border-charcoal/12 bg-ivory-light text-xs space-y-1.5">
                    <div className="flex justify-between font-medium text-charcoal">
                      <span>{m.name} ({m.email})</span>
                      <span className="text-champagne-dark">{m.subject}</span>
                    </div>
                    <p className="text-charcoal-muted leading-relaxed">{m.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-charcoal mb-4">Newsletter Subscribers ({subscribers.length})</h2>
            <div className="border border-charcoal/12 bg-ivory-light divide-y divide-charcoal/10">
              {subscribers.length === 0 ? (
                <p className="p-5 text-xs text-charcoal-light">No subscribers yet.</p>
              ) : (
                subscribers.map((s) => (
                  <div key={s.id} className="px-4 py-3 flex justify-between text-xs">
                    <span className="text-charcoal">{s.email}</span>
                    <span className="text-charcoal-light">{new Date(s.created_at).toLocaleDateString("en-IN")}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderAdminRow({ order, onUpdate }) {
  const [status, setStatus] = useState(order.order_status);
  const [tracking, setTracking] = useState(order.tracking_number);
  const [courier, setCourier] = useState(order.courier_partner);

  return (
    <div className="border border-charcoal/12 bg-ivory-light p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-charcoal/10">
        <div>
          <p className="font-serif text-2xl text-charcoal">{order.order_number}</p>
          <p className="text-xs text-charcoal-muted mt-0.5">{order.full_name} · {order.email} · {order.phone}</p>
          <p className="text-xs text-charcoal-light">{order.city}, {order.state} — {order.pincode}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-medium text-charcoal">{formatINR(order.total_inr)}</p>
          <p className="text-[11px] uppercase tracking-[0.14em] text-champagne-dark">{order.payment_method} · {order.payment_status}</p>
        </div>
      </div>

      <div className="text-xs text-charcoal-muted space-y-1">
        {order.items.map((i) => (
          <p key={i.id}>• {i.title} — {i.size} · {i.format}{i.format === "Framed" ? ` (${i.frame_finish})` : ""} × {i.quantity}</p>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-luxury py-2 text-xs">
          <option value="confirmed">Confirmed</option>
          <option value="printing">Archival Printing</option>
          <option value="framing">Hand Framing &amp; QC</option>
          <option value="dispatched">Dispatched</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input type="text" value={courier} onChange={(e) => setCourier(e.target.value)} className="input-luxury py-2 text-xs" />
        <input type="text" value={tracking} onChange={(e) => setTracking(e.target.value)} className="input-luxury py-2 text-xs" />
        <button type="button" onClick={() => onUpdate(order.order_number, status, tracking, courier)} className="btn-primary py-2 gap-1.5">
          <Check className="w-3.5 h-3.5" /> Update Order
        </button>
      </div>
    </div>
  );
}
