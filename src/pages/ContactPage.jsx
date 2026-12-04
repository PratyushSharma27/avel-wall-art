import React, { useState } from "react";
import { Mail, MapPin, Clock, Check } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "Artwork & Framing Inquiry",
    order_number: "",
    message: "",
  });
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Unable to send your message.");
        return;
      }
      setStatus("done");
      setForm({ name: "", email: "", subject: "Artwork & Framing Inquiry", order_number: "", message: "" });
    } catch {
      setStatus("error");
      setErrorMsg("Network error. Please try again.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-14 sm:py-20">
      <div className="max-w-2xl mb-14">
        <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">Client Concierge</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-charcoal tracking-[0.04em]">Contact AVÉL</h1>
        <p className="text-sm text-charcoal-muted mt-3 font-light leading-relaxed">
          Have a question about sizing, framing, trade orders, or an existing shipment? Our studio team responds within one business day.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 bg-ivory-light border border-charcoal/12 p-7 sm:p-10">
          {status === "done" ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-charcoal text-ivory flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-2xl text-charcoal">Message Received</h2>
              <p className="text-sm text-charcoal-muted max-w-md mx-auto font-light">
                Thank you for writing to AVÉL. A member of our client concierge will reply to your email shortly.
              </p>
              <button type="button" onClick={() => setStatus("idle")} className="btn-secondary mt-4">
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-2">Full Name *</label>
                  <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className="input-luxury" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-2">Email Address *</label>
                  <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="input-luxury" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-2">Subject</label>
                  <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="input-luxury">
                    <option>Artwork &amp; Framing Inquiry</option>
                    <option>Order Status &amp; Delivery</option>
                    <option>Interior Designer / Trade Inquiry</option>
                    <option>Damaged Transit Replacement</option>
                    <option>General Inquiry</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-2">Order Number (Optional)</label>
                  <input type="text" value={form.order_number} onChange={(e) => setForm({ ...form, order_number: e.target.value })} placeholder="e.g. AVL-2026-1042" className="input-luxury" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-charcoal-muted mb-2">Message *</label>
                <textarea rows={5} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us about your space, artwork selection, or order..." className="input-luxury resize-none" />
              </div>

              {status === "error" && <p className="text-xs text-red-700">{errorMsg}</p>}
              <button type="submit" disabled={status === "submitting"} className="btn-primary">
                {status === "submitting" ? "Sending..." : "Send Inquiry"}
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-5 space-y-8">
          <div className="border-t border-charcoal/15 pt-6 flex gap-4">
            <Mail className="w-5 h-5 text-champagne-dark shrink-0 mt-0.5 stroke-[1.5]" />
            <div>
              <h3 className="text-xs uppercase tracking-[0.2em] text-charcoal font-medium">Client Support</h3>
              <p className="text-sm text-charcoal-muted mt-1.5 font-light">concierge@avel.in</p>
              <p className="text-xs text-charcoal-light mt-1">For order assistance, framing recommendations, and trade collaborations.</p>
            </div>
          </div>
          <div className="border-t border-charcoal/15 pt-6 flex gap-4">
            <MapPin className="w-5 h-5 text-champagne-dark shrink-0 mt-0.5 stroke-[1.5]" />
            <div>
              <h3 className="text-xs uppercase tracking-[0.2em] text-charcoal font-medium">AVÉL Framing Studio</h3>
              <p className="text-sm text-charcoal-muted mt-1.5 font-light leading-relaxed">
                Mehrauli Design District, South Delhi<br />New Delhi, Delhi 110030, India
              </p>
            </div>
          </div>
          <div className="border-t border-charcoal/15 pt-6 flex gap-4">
            <Clock className="w-5 h-5 text-champagne-dark shrink-0 mt-0.5 stroke-[1.5]" />
            <div>
              <h3 className="text-xs uppercase tracking-[0.2em] text-charcoal font-medium">Studio Hours</h3>
              <p className="text-sm text-charcoal-muted mt-1.5 font-light">Monday – Saturday · 10:00 AM – 7:00 PM IST</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
