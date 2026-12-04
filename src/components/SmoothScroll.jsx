import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";
import { useStore } from "../context/StoreContext.jsx";

/**
 * Luxury inertia smooth scroll powered by Lenis.
 * - Integrates natively with window.scrollY so all parallax layers stay silky-smooth.
 * - Automatically pauses when CartDrawer, SearchModal, or QuickViewModal is open.
 * - Smoothly animates in-page anchor links (e.g. #collections).
 * - Respects prefers-reduced-motion.
 */
export default function SmoothScroll() {
  const { pathname } = useLocation();
  const { isCartOpen, isSearchOpen, quickViewProduct } = useStore();
  const lenisRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
      infinite: false,
    });

    lenisRef.current = lenis;

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    }
    rafId = window.requestAnimationFrame(raf);

    // Smooth-scroll in-page anchor links like <a href="#collections">
    const handleAnchorClick = (e) => {
      const link = e.target.closest?.('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -80, duration: 1.35 });
      }
    };

    document.addEventListener("click", handleAnchorClick);

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause background smooth scroll when an overlay/drawer is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isCartOpen || isSearchOpen || Boolean(quickViewProduct)) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isCartOpen, isSearchOpen, quickViewProduct]);

  // Reset scroll position cleanly on page navigation
  useEffect(() => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
}
