import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";

const FAQ_SECTIONS = [
  {
    category: "Printing & Paper",
    items: [
      {
        q: "What paper and printing process does AVÉL use?",
        a: "Every AVÉL edition is produced using 12-colour archival pigment giclée printing on 240–300 GSM acid-free matte cotton rag paper. This museum-grade combination delivers deep blacks, nuanced neutral tones, and fade resistance rated for 75+ years indoors.",
      },
      {
        q: "What is the difference between Framed and Unframed products?",
        a: "Framed artworks arrive completely assembled in our solid wood frame (Black, White, or Natural Wood) with clarity-grade shatter-resistant acrylic glazing, acid-free backing, and pre-installed hanging hardware. Unframed prints consist of the archival fine-art print only, shipped flat-rolled in a reinforced rigid art tube so you can frame it locally.",
      },
    ],
  },
  {
    category: "Sizing & Framing",
    items: [
      {
        q: "Which sizes are available?",
        a: "All artworks are offered in four standard gallery proportions: A4 (8.3 × 11.7 inches), A3 (11.7 × 16.5 inches), 12 × 18 inches, and 18 × 24 inches.",
      },
      {
        q: "What materials are used for AVÉL frames?",
        a: "Our frames are crafted from kiln-dried solid wood finished in Matte Black, Gallery White, or Natural Oak Wood, paired with optical-grade lightweight acrylic glazing.",
      },
    ],
  },
  {
    category: "Shipping, Delivery & Payments in India",
    items: [
      {
        q: "How long does delivery take across India?",
        a: "Studio crafting takes 3–5 business days, followed by 2–4 business days for metro cities and 4–7 business days for other Indian pin codes via insured courier.",
      },
      {
        q: "What payment methods are accepted?",
        a: "We support Indian UPI (GPay, PhonePe, Paytm), Debit & Credit Cards, Netbanking via Razorpay, as well as Cash on Delivery (COD).",
      },
    ],
  },
];

export default function FaqPage() {
  const [openKey, setOpenKey] = useState("0-0");

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-8 py-14 sm:py-20">
      <div className="mb-14">
        <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">Client Care</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-charcoal tracking-[0.04em]">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="space-y-12">
        {FAQ_SECTIONS.map((section, sIdx) => (
          <div key={section.category}>
            <h2 className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-4">
              {section.category}
            </h2>
            <div className="divide-y divide-charcoal/12 border-y border-charcoal/12">
              {section.items.map((item, iIdx) => {
                const key = `${sIdx}-${iIdx}`;
                const isOpen = openKey === key;
                return (
                  <div key={key}>
                    <button
                      type="button"
                      onClick={() => setOpenKey(isOpen ? "" : key)}
                      className="w-full py-5 flex items-center justify-between text-left gap-4"
                    >
                      <span className="font-serif text-xl text-charcoal">{item.q}</span>
                      <ChevronDown className={`w-4 h-4 text-charcoal-light shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    {isOpen && <p className="pb-6 text-sm text-charcoal-muted leading-relaxed font-light">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 p-8 bg-ivory-light border border-charcoal/12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-2xl text-charcoal">Still have a question?</h3>
          <p className="text-xs text-charcoal-muted mt-1 font-light">
            Our concierge team is happy to help with sizing, gallery wall curation, or order updates.
          </p>
        </div>
        <Link to="/contact" className="btn-primary shrink-0">Contact Us</Link>
      </div>
    </div>
  );
}
