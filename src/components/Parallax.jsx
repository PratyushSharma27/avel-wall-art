import React, { useEffect, useRef, useState } from "react";

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Full-bleed hero image + foreground subtle parallax on scroll.
 * GPU-accelerated via translate3d, with automatic scale buffer so edges never expose gaps.
 */
export function ParallaxHero({ imageSrc, imageAlt, children, className = "" }) {
  const sectionRef = useRef(null);
  const imgRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let rafId = null;

    const update = () => {
      rafId = null;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;

      // Only compute while hero is near/in viewport
      if (rect.bottom < -100 || rect.top > vh + 100) return;

      const scrolled = Math.max(0, -rect.top);
      const progress = Math.min(1, scrolled / Math.max(1, rect.height));

      if (imgRef.current) {
        const y = scrolled * 0.32;
        const scale = 1.12 + progress * 0.05;
        imgRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      }

      if (contentRef.current) {
        const cy = scrolled * 0.14;
        const opacity = Math.max(0.15, 1 - progress * 0.85);
        contentRef.current.style.transform = `translate3d(0, ${cy.toFixed(1)}px, 0)`;
        contentRef.current.style.opacity = opacity.toFixed(3);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`relative overflow-hidden ${className}`}
    >
      <div className="absolute inset-0 overflow-hidden">
        <img
          ref={imgRef}
          src={imageSrc}
          alt={imageAlt}
          style={{ transform: "translate3d(0, 0, 0) scale(1.12)" }}
          className="w-full h-full object-cover object-center will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/78 via-charcoal/45 to-charcoal/15" />
      </div>

      <div ref={contentRef} className="relative z-10 w-full will-change-transform">
        {children}
      </div>
    </section>
  );
}

/**
 * Masked editorial image frame that smoothly glides inside its bounds as the user scrolls.
 */
export function ParallaxImage({
  src,
  alt,
  speed = 40,
  className = "",
  imgClassName = "",
}) {
  const wrapRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let rafId = null;

    const update = () => {
      rafId = null;
      const wrap = wrapRef.current;
      const img = imgRef.current;
      if (!wrap || !img) return;

      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      if (rect.bottom < -120 || rect.top > vh + 120) return;

      // Normalized -1 (entering bottom) to +1 (leaving top)
      const center = rect.top + rect.height / 2;
      const normalized = (vh / 2 - center) / (vh / 2 + rect.height / 2);
      const offset = normalized * speed;

      img.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.16)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [speed]);

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        style={{ transform: "translate3d(0, 0, 0) scale(1.16)" }}
        className={`w-full h-full object-cover will-change-transform ${imgClassName}`}
      />
    </div>
  );
}

/**
 * Floating editorial column/layer that drifts subtly at a custom speed relative to scroll.
 * Disabled on small mobile screens to keep vertical rhythm crisp.
 */
export function ParallaxLayer({ speed = 24, children, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let rafId = null;

    const update = () => {
      rafId = null;
      const el = ref.current;
      if (!el) return;
      if (window.innerWidth < 768) {
        el.style.transform = "translate3d(0, 0, 0)";
        return;
      }

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      if (rect.bottom < -160 || rect.top > vh + 160) return;

      const center = rect.top + rect.height / 2;
      const normalized = (vh / 2 - center) / (vh / 2 + rect.height / 2);
      const y = normalized * speed;
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [speed]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}

/**
 * Restrained editorial reveal as elements enter the viewport.
 */
export function RevealOnScroll({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`transition-all duration-700 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-7"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Ultra-thin champagne scroll progress indicator integrated under the sticky navbar.
 */
export function ScrollProgressBar() {
  const barRef = useRef(null);

  useEffect(() => {
    let rafId = null;

    const update = () => {
      rafId = null;
      const bar = barRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${pct.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="w-full h-[2px] bg-transparent overflow-hidden pointer-events-none">
      <div
        ref={barRef}
        style={{ transform: "scaleX(0)", transformOrigin: "left center" }}
        className="w-full h-full bg-champagne will-change-transform"
      />
    </div>
  );
}
