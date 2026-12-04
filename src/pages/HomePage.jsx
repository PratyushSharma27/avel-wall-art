import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowDown } from "lucide-react";
import ProductCard from "../components/ProductCard.jsx";
import NewsletterForm from "../components/NewsletterForm.jsx";
import {
  ParallaxHero,
  ParallaxImage,
  ParallaxLayer,
  RevealOnScroll,
} from "../components/Parallax.jsx";
import { FALLBACK_COLLECTIONS, FALLBACK_PRODUCTS } from "../lib/fallbackCatalog.js";

const LIFESTYLE_SPACES = [
  {
    title: "The Living Room",
    caption: "Luxury & architectural presence above warm linen",
    image: "/images/lifestyle-living.jpg",
    to: "/collections/luxury-architecture",
    layerSpeed: -16,
  },
  {
    title: "The Bedroom",
    caption: "Tactile hand-painted depth for serene spaces",
    image: "/images/lifestyle-bedroom.jpg",
    to: "/collections/hand-painted",
    layerSpeed: 22,
  },
  {
    title: "The Study",
    caption: "Iconic Porsche, BMW & Mercedes automotive studies",
    image: "/images/lifestyle-office.jpg",
    to: "/collections/automotive",
    layerSpeed: -14,
  },
  {
    title: "The Creative Studio",
    caption: "Collector-grade anime & curated gallery walls",
    image: "/images/lifestyle-studio.jpg",
    to: "/collections/anime",
    layerSpeed: 20,
  },
];

export default function HomePage() {
  const [collections, setCollections] = useState(FALLBACK_COLLECTIONS);
  const [bestsellers, setBestsellers] = useState(
    FALLBACK_PRODUCTS.filter((p) => p.is_bestseller === 1).slice(0, 4)
  );

  useEffect(() => {
    Promise.all([
      fetch("/api/collections").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/products?bestseller=true").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([cData, pData]) => {
        if (cData?.collections?.length) setCollections(cData.collections);
        if (pData?.products?.length) setBestsellers(pData.products.slice(0, 4));
      })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-ivory overflow-x-clip">
      {/* 1. Editorial Parallax Hero */}
      <ParallaxHero
        imageSrc="/images/hero-interior.jpg"
        imageAlt="Modern luxury interior with framed AVÉL artwork"
        className="min-h-[85vh] lg:min-h-[90vh] flex items-center border-b border-charcoal/10"
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-24 w-full">
          <div className="max-w-2xl animate-editorial">
            <p className="text-[11px] uppercase tracking-[0.28em] text-champagne mb-5">
              AVÉL · Contemporary Wall Art House · India
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[68px] font-light text-ivory leading-[1.06] tracking-[0.04em]">
              ART THAT DEFINES YOUR SPACE.
            </h1>
            <p className="mt-6 text-sm sm:text-base text-ivory/85 max-w-lg leading-relaxed font-light">
              Discover thoughtfully curated wall art that transforms empty walls into personal expressions of style.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center justify-center bg-ivory text-charcoal px-8 py-4 text-[11px] uppercase tracking-[0.22em] font-medium hover:bg-champagne transition-colors"
              >
                Explore Collection
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center justify-center bg-transparent text-ivory px-8 py-4 text-[11px] uppercase tracking-[0.22em] font-medium border border-ivory/60 hover:bg-ivory hover:text-charcoal transition-colors"
              >
                Discover AVÉL
              </Link>
            </div>
          </div>
        </div>

        {/* Subtle editorial scroll cue */}
        <a
          href="#collections"
          className="hidden sm:inline-flex items-center gap-2 absolute bottom-7 right-8 z-20 text-[10px] uppercase tracking-[0.26em] text-ivory/75 hover:text-champagne transition-colors"
        >
          <span>Scroll</span>
          <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
        </a>
      </ParallaxHero>

      {/* 2. Shop by Collection — Staggered Parallax Depth */}
      <section id="collections" className="max-w-7xl mx-auto px-6 sm:px-8 py-20 sm:py-28">
        <RevealOnScroll>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">
                Curated Series
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-charcoal tracking-[0.04em]">
                Shop by Collection
              </h2>
            </div>
            <Link
              to="/collections"
              className="text-[11px] uppercase tracking-[0.2em] text-charcoal hover:text-champagne-dark inline-flex items-center gap-2 border-b border-charcoal/30 pb-1 self-start sm:self-auto"
            >
              View All Collections <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7">
          {collections.map((col, idx) => (
            <RevealOnScroll key={col.slug} delay={idx * 90}>
              <ParallaxLayer speed={idx % 2 === 1 ? 18 : -10}>
                <Link
                  to={`/collections/${col.slug}`}
                  className="group relative block aspect-[3/4] overflow-hidden bg-ivory-dark border border-charcoal/10"
                >
                  <ParallaxImage
                    src={col.image_url}
                    alt={col.name}
                    speed={30}
                    className="w-full h-full"
                    imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.2]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/75 via-charcoal/15 to-transparent pointer-events-none" />
                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 text-ivory">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-champagne mb-1.5">
                      Collection
                    </p>
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <h3 className="font-serif text-2xl sm:text-3xl tracking-[0.04em]">{col.name}</h3>
                        <p className="text-xs text-ivory/75 mt-1 font-light line-clamp-1">{col.tagline}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-champagne shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </ParallaxLayer>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="champagne-rule" />
      </div>

      {/* 3. Bestsellers */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-20 sm:py-28">
        <RevealOnScroll>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">
                Featured Editions
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-charcoal tracking-[0.04em]">
                Bestsellers
              </h2>
              <p className="text-xs text-charcoal-light mt-2 max-w-xl">
                Showing editable sample catalogue entries. Manage titles, photography, and INR pricing anytime in the AVÉL Studio Admin.
              </p>
            </div>
            <Link
              to="/shop"
              className="text-[11px] uppercase tracking-[0.2em] text-charcoal hover:text-champagne-dark inline-flex items-center gap-2 border-b border-charcoal/30 pb-1 self-start sm:self-auto"
            >
              Shop All Artworks <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 sm:gap-8">
          {bestsellers.map((product, idx) => (
            <RevealOnScroll key={product.id} delay={idx * 80}>
              <ProductCard product={product} />
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* 4. Brand Statement — Parallax Editorial Backdrop */}
      <section className="relative bg-charcoal text-ivory py-28 sm:py-36 border-y border-champagne/25 overflow-hidden">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <ParallaxImage
            src="/images/lifestyle-living.jpg"
            alt=""
            speed={55}
            className="w-full h-full"
          />
          <div className="absolute inset-0 bg-charcoal/70" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-8 text-center">
          <RevealOnScroll>
            <p className="text-[11px] uppercase tracking-[0.28em] text-champagne mb-6">
              The AVÉL Philosophy
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-light leading-[1.15] tracking-[0.04em]">
              MORE THAN ART. A REFLECTION OF YOU.
            </h2>
            <p className="mt-8 text-sm sm:text-base text-ivory/80 max-w-2xl mx-auto leading-relaxed font-light">
              At AVÉL, we believe the spaces we live in should tell our stories. Every artwork is selected to bring character, identity and inspiration into your surroundings.
            </p>
          </RevealOnScroll>

          <div className="mt-14 pt-12 border-t border-ivory/15 grid grid-cols-1 sm:grid-cols-3 gap-8 text-left sm:text-center">
            <RevealOnScroll delay={60}>
              <p className="font-serif text-xl text-champagne mb-2">Archival Cotton Paper</p>
              <p className="text-xs text-ivory/70 leading-relaxed">
                240–300 GSM museum-grade matte stock printed with fade-resistant pigment inks.
              </p>
            </RevealOnScroll>
            <RevealOnScroll delay={140}>
              <p className="font-serif text-xl text-champagne mb-2">Solid Wood Framing</p>
              <p className="text-xs text-ivory/70 leading-relaxed">
                Hand-finished in Matte Black, Gallery White, or Natural Wood with crystal-clear acrylic.
              </p>
            </RevealOnScroll>
            <RevealOnScroll delay={220}>
              <p className="font-serif text-xl text-champagne mb-2">Crafted in India</p>
              <p className="text-xs text-ivory/70 leading-relaxed">
                Made to order in our studio and delivered ready to hang with insured pan-India shipping.
              </p>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 5. Lifestyle Gallery — Opposing Parallax Editorial Flow */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-24 sm:py-32">
        <RevealOnScroll>
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">
              In Considered Spaces
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-charcoal tracking-[0.04em]">
              Styled For Everyday Architecture
            </h2>
            <p className="text-sm text-charcoal-muted mt-3 font-light">
              See how framed AVÉL editions bring quiet presence to living rooms, bedrooms, private studies, and creative studios.
            </p>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
          {LIFESTYLE_SPACES.map((space, idx) => (
            <RevealOnScroll key={space.title} delay={(idx % 2) * 110}>
              <ParallaxLayer speed={space.layerSpeed} className={idx % 2 === 1 ? "md:mt-10" : ""}>
                <Link
                  to={space.to}
                  className="group relative block aspect-[4/3] overflow-hidden bg-ivory-dark border border-charcoal/10"
                >
                  <ParallaxImage
                    src={space.image}
                    alt={`${space.title} styled with framed AVÉL wall art`}
                    speed={36}
                    className="w-full h-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/65 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-0 inset-x-0 p-6 sm:p-7 flex items-end justify-between text-ivory">
                    <div>
                      <h3 className="font-serif text-2xl tracking-[0.03em]">{space.title}</h3>
                      <p className="text-xs text-ivory/80 mt-1 font-light">{space.caption}</p>
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-champagne border-b border-champagne/60 pb-0.5">
                      Explore
                    </span>
                  </div>
                </Link>
              </ParallaxLayer>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* 6. Newsletter */}
      <section className="bg-ivory-dark/70 border-t border-charcoal/10 py-20 sm:py-24">
        <RevealOnScroll>
          <div className="max-w-3xl mx-auto px-6 sm:px-8 text-center">
            <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-3">
              The Private List
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-charcoal tracking-[0.05em]">
              A LITTLE ART IN YOUR INBOX.
            </h2>
            <p className="text-sm text-charcoal-muted mt-4 mb-9 max-w-lg mx-auto font-light leading-relaxed">
              Be the first to discover new collections, exclusive releases and inspiration for your space.
            </p>
            <NewsletterForm />
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
}
