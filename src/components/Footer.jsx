import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-charcoal text-ivory/85 border-t border-champagne/25">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="space-y-4">
            <Link to="/" className="font-serif text-3xl tracking-[0.28em] text-ivory block">
              AVÉL
            </Link>
            <p className="text-xs uppercase tracking-[0.2em] text-champagne">
              Art That Defines Your Space.
            </p>
            <p className="text-xs text-ivory/60 leading-relaxed max-w-xs">
              A contemporary Indian wall-art and framing house crafting museum-grade framed posters and archival fine-art prints for considered interiors.
            </p>
            <div className="flex items-center gap-5 pt-2 text-xs uppercase tracking-[0.18em]">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-ivory/75 hover:text-champagne transition-colors"
              >
                Instagram
              </a>
              <span className="text-ivory/25">·</span>
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-ivory/75 hover:text-champagne transition-colors"
              >
                Pinterest
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-champagne mb-5">Shop</h3>
            <ul className="space-y-3 text-xs text-ivory/70">
              <li><Link to="/shop" className="hover:text-ivory transition-colors">Shop All Artworks</Link></li>
              <li><Link to="/collections" className="hover:text-ivory transition-colors">Collections</Link></li>
              <li><Link to="/shop?bestseller=true" className="hover:text-ivory transition-colors">Bestsellers</Link></li>
              <li><Link to="/shop?format=Framed" className="hover:text-ivory transition-colors">Framed Wall Art</Link></li>
              <li><Link to="/shop?format=Unframed" className="hover:text-ivory transition-colors">Unframed Fine-Art Prints</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-champagne mb-5">The House</h3>
            <ul className="space-y-3 text-xs text-ivory/70">
              <li><Link to="/about" className="hover:text-ivory transition-colors">About AVÉL</Link></li>
              <li><Link to="/contact" className="hover:text-ivory transition-colors">Contact</Link></li>
              <li><Link to="/faq" className="hover:text-ivory transition-colors">FAQs</Link></li>
              <li><Link to="/track" className="hover:text-ivory transition-colors">Track Your Order</Link></li>
              <li><Link to="/admin" className="hover:text-ivory transition-colors">Studio Admin</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-champagne mb-5">
              Client Care &amp; Policies
            </h3>
            <ul className="space-y-3 text-xs text-ivory/70">
              <li><Link to="/policies/shipping" className="hover:text-ivory transition-colors">Shipping &amp; Delivery</Link></li>
              <li><Link to="/policies/returns" className="hover:text-ivory transition-colors">Returns &amp; Refunds</Link></li>
              <li><Link to="/policies/privacy" className="hover:text-ivory transition-colors">Privacy Policy</Link></li>
              <li><Link to="/policies/terms" className="hover:text-ivory transition-colors">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-ivory/12 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-ivory/50 tracking-wider">
          <p>© {new Date().getFullYear()} AVÉL Studio India. All rights reserved.</p>
          <p>Archival Giclée Prints &amp; Hand-Finished Solid Wood Framing · INR (₹)</p>
        </div>
      </div>
    </footer>
  );
}
