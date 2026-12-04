import React from "react";
import { Link } from "react-router-dom";
import { ParallaxImage, RevealOnScroll } from "../components/Parallax.jsx";

export default function AboutPage() {
  return (
    <div>
      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6">
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-3">
            The House of AVÉL
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl text-charcoal leading-[1.08] tracking-[0.03em]">
            More Than Art. A Reflection of You.
          </h1>
          <p className="text-sm sm:text-base text-charcoal-muted mt-6 leading-relaxed font-light">
            Founded in New Delhi by <span className="text-charcoal font-normal">Pratyush Sharma</span> and <span className="text-charcoal font-normal">Aditya Sharma</span>, AVÉL was built on a singular conviction: contemporary spaces deserve artwork with the restraint, material integrity, and quiet presence of a gallery — without the gatekeeping of traditional fine-art institutions.
          </p>
          <p className="text-sm sm:text-base text-charcoal-muted mt-4 leading-relaxed font-light">
            Every edition is curated to harmonize with modern Indian architecture — warm plaster, travertine, natural timber, and sunlit linen — transforming blank walls into deeply personal statements.
          </p>
        </div>
        <div className="lg:col-span-6">
          <RevealOnScroll delay={100}>
            <ParallaxImage
              src="/images/lifestyle-living.jpg"
              alt="AVÉL framed artwork inside a serene modern living room"
              speed={32}
              className="aspect-[4/3] border border-charcoal/12 bg-ivory-dark"
            />
          </RevealOnScroll>
        </div>
      </section>

      <section className="bg-charcoal text-ivory py-20 sm:py-24 border-y border-champagne/25">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="max-w-xl mb-14">
            <p className="text-[11px] uppercase tracking-[0.24em] text-champagne mb-2">Our Standards</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light">Crafted with Archival Discipline</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="border-t border-ivory/20 pt-6">
              <span className="text-xs font-serif text-champagne">01</span>
              <h3 className="font-serif text-2xl mt-2 mb-3">Museum-Grade Paper</h3>
              <p className="text-xs text-ivory/70 leading-relaxed font-light">
                We print exclusively on heavy 240–300 GSM acid-free cotton rag stock with a dead-matte finish that eliminates glare and preserves subtle shadow detail.
              </p>
            </div>
            <div className="border-t border-ivory/20 pt-6">
              <span className="text-xs font-serif text-champagne">02</span>
              <h3 className="font-serif text-2xl mt-2 mb-3">Solid Wood Framing</h3>
              <p className="text-xs text-ivory/70 leading-relaxed font-light">
                Each frame is milled from sustainably sourced solid wood and finished by hand in Matte Black, Gallery White, or Natural Oak, fitted with clarity-grade acrylic glazing.
              </p>
            </div>
            <div className="border-t border-ivory/20 pt-6">
              <span className="text-xs font-serif text-champagne">03</span>
              <h3 className="font-serif text-2xl mt-2 mb-3">Made to Order in India</h3>
              <p className="text-xs text-ivory/70 leading-relaxed font-light">
                We avoid mass warehousing. Every artwork is printed, framed, inspected, and packed in reinforced transit protection upon order for delivery across India.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-20 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 order-2 lg:order-1">
          <RevealOnScroll>
            <ParallaxImage
              src="/images/lifestyle-studio.jpg"
              alt="AVÉL studio curation and gallery wall"
              speed={32}
              className="aspect-[4/3] border border-charcoal/12"
            />
          </RevealOnScroll>
        </div>
        <div className="lg:col-span-6 order-1 lg:order-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-3">Affordable Luxury</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-charcoal">
            Designed for the Next Generation of Collectors
          </h2>
          <p className="text-sm text-charcoal-muted mt-5 leading-relaxed font-light">
            Whether you are styling your first apartment, curating a creative studio, or commissioning a gallery wall for a residence, AVÉL offers enduring design that grows with your space.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/shop" className="btn-primary">Explore Collection</Link>
            <Link to="/contact" className="btn-secondary">Contact Our Studio</Link>
          </div>
        </div>
      </section>

      {/* Founders Section */}
      <section className="border-t border-charcoal/12 bg-ivory-light/70 py-20 sm:py-24">
        <div className="max-w-5xl mx-auto px-6 sm:px-8">
          <RevealOnScroll>
            <div className="text-center max-w-2xl mx-auto mb-14">
              <p className="text-[11px] uppercase tracking-[0.24em] text-champagne-dark mb-2">
                The Founders
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-charcoal tracking-[0.04em]">
                Built with an Eye for Detail
              </h2>
              <p className="text-sm text-charcoal-muted mt-3 font-light leading-relaxed">
                Born in New Delhi, AVÉL brings together motorsport heritage, architectural minimalism, collector-grade anime art, and tactile hand-painted editions under one considered house.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <RevealOnScroll delay={60}>
              <div className="border border-charcoal/12 bg-ivory p-8 sm:p-10">
                <p className="text-[10px] uppercase tracking-[0.22em] text-champagne-dark mb-2">
                  Co-Founder
                </p>
                <h3 className="font-serif text-3xl text-charcoal">Pratyush Sharma</h3>
                <div className="w-10 h-[1px] bg-champagne my-5" />
                <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed font-light">
                  Co-founder of AVÉL, shaping the house&apos;s visual direction, curation standards, and digital gallery experience across India.
                </p>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={140}>
              <div className="border border-charcoal/12 bg-ivory p-8 sm:p-10">
                <p className="text-[10px] uppercase tracking-[0.22em] text-champagne-dark mb-2">
                  Co-Founder
                </p>
                <h3 className="font-serif text-3xl text-charcoal">Aditya Sharma</h3>
                <div className="w-10 h-[1px] bg-champagne my-5" />
                <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed font-light">
                  Co-founder of AVÉL, overseeing archival print craftsmanship, framing material quality, and collector delivery across India.
                </p>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>
    </div>
  );
}
