import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, User, ShoppingBag, Menu, X } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { ScrollProgressBar } from "./Parallax.jsx";

const NAV_LINKS = [
  { to: "/shop", label: "Shop" },
  { to: "/collections", label: "Collections" },
  { to: "/shop?bestseller=true", label: "Bestsellers" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact" },
];

export default function Header() {
  const location = useLocation();
  const { cart, user, setIsCartOpen, setIsSearchOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="bg-charcoal text-ivory/90 text-[10px] sm:text-[11px] uppercase tracking-[0.22em] py-2.5 px-4 text-center border-b border-champagne/25">
        Curated Framed Wall Art · Crafted to Order in India · Insured Pan-India Delivery
      </div>

      <div className="bg-ivory/95 backdrop-blur-md border-b border-charcoal/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 sm:h-20 flex items-center justify-between">
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 -ml-2 text-charcoal hover:text-champagne-dark transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            to="/"
            className="font-serif text-2xl sm:text-3xl tracking-[0.28em] text-charcoal font-medium hover:opacity-80 transition-opacity"
          >
            AVÉL
          </Link>

          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-9">
            {NAV_LINKS.map((link) => {
              const active =
                link.to === location.pathname + location.search ||
                (link.to === "/collections" && location.pathname.startsWith("/collections"));
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-[11px] uppercase tracking-[0.2em] transition-colors relative py-1 ${
                    active
                      ? "text-charcoal font-medium after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1px] after:bg-champagne"
                      : "text-charcoal-muted hover:text-charcoal"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              aria-label="Search artworks"
              onClick={() => setIsSearchOpen(true)}
              className="text-charcoal hover:text-champagne-dark transition-colors p-1"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.5]" />
            </button>

            <Link
              to={user?.role === "admin" ? "/admin" : "/account"}
              aria-label={user ? "Account" : "Sign in"}
              className="text-charcoal hover:text-champagne-dark transition-colors p-1 relative flex items-center gap-1.5"
            >
              <User className="w-[18px] h-[18px] stroke-[1.5]" />
              {user && (
                <span className="hidden xl:inline text-[10px] uppercase tracking-[0.16em] text-charcoal-muted">
                  {user.role === "admin" ? "Studio" : user.name.split(" ")[0]}
                </span>
              )}
            </Link>

            <button
              type="button"
              aria-label="Open shopping bag"
              onClick={() => setIsCartOpen(true)}
              className="text-charcoal hover:text-champagne-dark transition-colors p-1 relative flex items-center"
            >
              <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5]" />
              {cart.item_count > 0 && (
                <span className="ml-1.5 min-w-[18px] h-[18px] px-1 bg-charcoal text-ivory text-[10px] flex items-center justify-center rounded-full">
                  {cart.item_count}
                </span>
              )}
            </button>
          </div>
        </div>
        <ScrollProgressBar />
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-ivory border-b border-charcoal/15 px-6 py-6 space-y-4 animate-editorial">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className="block text-xs uppercase tracking-[0.22em] text-charcoal py-2 border-b border-charcoal/8"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-charcoal-muted">
            <Link to="/account" onClick={() => setMobileOpen(false)}>
              {user ? `Account (${user.name.split(" ")[0]})` : "Account / Sign In"}
            </Link>
            <Link to="/track" onClick={() => setMobileOpen(false)}>
              Track Order
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
