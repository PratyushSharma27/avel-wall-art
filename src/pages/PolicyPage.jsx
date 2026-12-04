import React from "react";
import { Link, useParams } from "react-router-dom";

const POLICIES = {
  shipping: {
    title: "Shipping & Delivery",
    subtitle: "Insured pan-India dispatch from our New Delhi framing studio.",
    sections: [
      {
        heading: "Made-to-Order Production",
        body: "Every AVÉL artwork is printed and hand-framed to order. Studio crafting and quality inspection take 3–5 business days prior to dispatch.",
      },
      {
        heading: "Pan-India Delivery Timelines",
        body: "Once dispatched via our insured courier partners (Blue Dart Express / Delhivery Air), metro cities typically receive deliveries within 2–4 business days, and non-metro pin codes within 4–7 business days.",
      },
      {
        heading: "Shipping Charges",
        body: "Complimentary insured shipping is included on orders of ₹3,500 and above. Orders below ₹3,500 carry a flat ₹199 insured packaging and courier fee.",
      },
    ],
  },
  returns: {
    title: "Returns & Refunds",
    subtitle: "Our commitment to transit safety and collector satisfaction.",
    sections: [
      {
        heading: "Damaged-in-Transit Replacement",
        body: "Every shipment is covered by our damage-free guarantee. If your framed artwork or print arrives damaged, notify us within 48 hours of delivery with photographs and we will ship a complimentary replacement.",
      },
      {
        heading: "Made-to-Order Policy",
        body: "Because each artwork is custom-printed and framed to your selected size and finish, cancellations are accepted within 12 hours of placing an order.",
      },
      {
        heading: "Refund Processing",
        body: "Approved refunds are issued to your original payment method (UPI, Card, or Bank Account) within 5–7 business days.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    subtitle: "How AVÉL protects your personal information.",
    sections: [
      {
        heading: "Information We Collect",
        body: "We collect only the information necessary to craft and deliver your order: your name, email address, phone number, shipping address, and order history. Payment credentials are handled exclusively by Razorpay and never stored on AVÉL servers.",
      },
      {
        heading: "Data Security & Rights",
        body: "You may request deletion or export of your account information at any time by writing to concierge@avel.in.",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    subtitle: "Terms governing purchases from AVÉL Studio India.",
    sections: [
      {
        heading: "Pricing & Currency",
        body: "All prices on AVÉL are listed in Indian Rupees (INR) inclusive of applicable GST.",
      },
      {
        heading: "Intellectual Property",
        body: "All artwork editions, photography, typography, and brand assets on this website remain the intellectual property of AVÉL and its contributing artists.",
      },
    ],
  },
};

export default function PolicyPage() {
  const { type } = useParams();
  const policy = POLICIES[type];

  if (!policy) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="font-serif text-3xl text-charcoal mb-3">Policy not found</h1>
        <Link to="/" className="btn-secondary">Return Home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 sm:px-8 py-14 sm:py-20">
      <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">
        Client Care &amp; Policies
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-charcoal tracking-[0.04em]">
        {policy.title}
      </h1>
      <p className="text-sm text-charcoal-muted mt-3 font-light">{policy.subtitle}</p>

      <div className="mt-12 space-y-8 border-t border-charcoal/12 pt-10">
        {policy.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="font-serif text-2xl text-charcoal mb-2">{s.heading}</h2>
            <p className="text-sm text-charcoal-muted leading-relaxed font-light">{s.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-14 pt-8 border-t border-charcoal/12 flex items-center justify-between text-xs uppercase tracking-[0.18em]">
        <Link to="/faq" className="text-charcoal-muted hover:text-charcoal">View FAQs</Link>
        <Link to="/contact" className="text-charcoal hover:text-champagne-dark">Contact Concierge</Link>
      </div>
    </div>
  );
}
