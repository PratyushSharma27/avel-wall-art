import { SIZES, FRAMES } from "./format.js";

const DEFAULT_SPECS = {
  paper:
    "240–300 GSM museum-grade matte archival cotton rag paper, acid-free and lignin-free for lasting tonal depth.",
  printing:
    "12-colour archival pigment giclée printing with anti-fade museum inks rated for 75+ years indoors.",
  frameMaterial:
    "Sustainably sourced kiln-dried solid wood profile with shatter-resistant gallery acrylic glazing and acid-free backing board.",
  frameFinish:
    "Hand-finished matte Black, satin Gallery White, or raw Natural Oak Wood with concealed brass hanging hardware.",
  unframedNote:
    "Unframed editions ship as flat-rolled archival prints inside reinforced rigid art tubes, ready for custom framing.",
  delivery:
    "Made to order in India. Crafted, framed, and quality-inspected in 3–5 business days, followed by insured pan-India courier delivery.",
  care: "Dust gently with a dry microfibre cloth. Avoid direct harsh sunlight, high humidity, or chemical glass cleaners on acrylic glazing.",
};

const SIZE_DELTAS = { A4: 0, A3: 600, "12×18 inches": 1100, "18×24 inches": 1900 };
const FRAME_ADDON = { A4: 900, A3: 1300, "12×18 inches": 1600, "18×24 inches": 2300 };

function makeVariants(productId, basePrice) {
  const variants = [];
  let vid = productId * 100;
  for (const size of SIZES) {
    const unf = basePrice + SIZE_DELTAS[size];
    variants.push({
      id: ++vid,
      product_id: productId,
      size,
      format: "Unframed",
      frame_finish: "None",
      price_inr: unf,
      stock_qty: 30,
    });
    const fr = unf + FRAME_ADDON[size];
    for (const frame of FRAMES) {
      variants.push({
        id: ++vid,
        product_id: productId,
        size,
        format: "Framed",
        frame_finish: frame,
        price_inr: fr,
        stock_qty: 20,
      });
    }
  }
  return variants;
}

export const FALLBACK_COLLECTIONS = [
  {
    id: 1,
    slug: "automotive",
    name: "Automotive",
    tagline: "Porsche, BMW, Mercedes & sculptural motorsport icons",
    description:
      "Monochrome heritage motoring studies and sculpted icons — from Porsche 911 silhouettes to classic BMW and Mercedes-Benz grand tourers — framed for collectors and architectural spaces.",
    image_url: "/images/col-automotive.jpg",
    product_count: 2,
  },
  {
    id: 2,
    slug: "luxury-architecture",
    name: "Luxury & Architecture",
    tagline: "Modernist structure, light & timeless interiors",
    description:
      "Fine-art architectural photography and luxury editorial studies exploring brutalist concrete, sunlit colonnades, travertine forms, and enduring spatial geometry.",
    image_url: "/images/col-architecture.jpg",
    product_count: 2,
  },
  {
    id: 3,
    slug: "anime",
    name: "Anime",
    tagline: "Collector-grade Japanese animation fine-art editions",
    description:
      "Atmospheric, art-house Japanese anime posters curated with gallery restraint — pairing iconic cinematic stills and quiet nocturnal worlds with museum-grade framing.",
    image_url: "/images/col-anime.jpg",
    product_count: 2,
  },
  {
    id: 4,
    slug: "hand-painted",
    name: "Hand Painted",
    tagline: "Expressive brushwork & tactile studio originals",
    description:
      "Tactile, hand-painted compositions featuring organic impasto brushwork, raw mineral pigments, and subtle champagne accents created to bring warmth and depth to modern walls.",
    image_url: "/images/col-hand-painted.jpg",
    product_count: 2,
  },
];

export const FALLBACK_PRODUCTS = [
  {
    id: 1,
    slug: "sample-automotive-gt-01",
    title: "Sample Artwork 01 — Stuttgart Silhouette",
    subtitle: "Editable sample entry · Automotive Edition",
    collection_slug: "automotive",
    collection_name: "Automotive",
    description:
      "Editable sample description. Replace with your real Porsche, BMW, or Mercedes artwork title, edition notes, and INR pricing in the AVÉL Studio Admin Dashboard.",
    base_price_inr: 1690,
    is_bestseller: 1,
    is_sample: 1,
    status: "active",
    images: ["/images/col-automotive.jpg", "/images/lifestyle-office.jpg", "/images/hero-interior.jpg"],
    specs: DEFAULT_SPECS,
    variants: makeVariants(1, 1690),
  },
  {
    id: 2,
    slug: "sample-luxury-colonnade-02",
    title: "Sample Artwork 02 — Travertine Colonnade",
    subtitle: "Editable sample entry · Luxury & Architecture Edition",
    collection_slug: "luxury-architecture",
    collection_name: "Luxury & Architecture",
    description:
      "Editable sample description. Replace with your final Luxury & Architecture series details in the Admin Dashboard.",
    base_price_inr: 1590,
    is_bestseller: 1,
    is_sample: 1,
    status: "active",
    images: ["/images/col-architecture.jpg", "/images/lifestyle-living.jpg", "/images/hero-interior.jpg"],
    specs: DEFAULT_SPECS,
    variants: makeVariants(2, 1590),
  },
  {
    id: 3,
    slug: "sample-anime-nocturne-03",
    title: "Sample Artwork 03 — Kyoto Twilight Study",
    subtitle: "Editable sample entry · Anime Collector Edition",
    collection_slug: "anime",
    collection_name: "Anime",
    description:
      "Editable sample description. Replace with your real Anime poster title and details in the AVÉL Studio Admin Dashboard.",
    base_price_inr: 1490,
    is_bestseller: 1,
    is_sample: 1,
    status: "active",
    images: ["/images/col-anime.jpg", "/images/lifestyle-studio.jpg", "/images/lifestyle-office.jpg"],
    specs: DEFAULT_SPECS,
    variants: makeVariants(3, 1490),
  },
  {
    id: 4,
    slug: "sample-hand-painted-04",
    title: "Sample Artwork 04 — Raw Ochre Impasto",
    subtitle: "Editable sample entry · Hand Painted Edition",
    collection_slug: "hand-painted",
    collection_name: "Hand Painted",
    description:
      "Editable sample description. Replace with your real Hand Painted piece details, medium, and pricing in the Admin Dashboard.",
    base_price_inr: 2490,
    is_bestseller: 1,
    is_sample: 1,
    status: "active",
    images: ["/images/col-hand-painted.jpg", "/images/lifestyle-bedroom.jpg", "/images/hero-interior.jpg"],
    specs: DEFAULT_SPECS,
    variants: makeVariants(4, 2490),
  },
  {
    id: 5,
    slug: "sample-automotive-munich-05",
    title: "Sample Artwork 05 — Munich Coupe Study",
    subtitle: "Editable sample entry · Automotive Edition",
    collection_slug: "automotive",
    collection_name: "Automotive",
    description: "Editable sample description. Replace with your real BMW, Mercedes, or motorsport edition copy in the Admin Dashboard.",
    base_price_inr: 1690,
    is_bestseller: 0,
    is_sample: 1,
    status: "active",
    images: ["/images/col-automotive.jpg", "/images/hero-interior.jpg"],
    specs: DEFAULT_SPECS,
    variants: makeVariants(5, 1690),
  },
  {
    id: 6,
    slug: "sample-luxury-brutalist-06",
    title: "Sample Artwork 06 — Brutalist Pavilion",
    subtitle: "Editable sample entry · Luxury & Architecture Edition",
    collection_slug: "luxury-architecture",
    collection_name: "Luxury & Architecture",
    description: "Editable sample description. Replace with your curated architectural photography narrative in the Admin Dashboard.",
    base_price_inr: 1590,
    is_bestseller: 0,
    is_sample: 1,
    status: "active",
    images: ["/images/lifestyle-office.jpg", "/images/col-architecture.jpg"],
    specs: DEFAULT_SPECS,
    variants: makeVariants(6, 1590),
  },
  {
    id: 7,
    slug: "sample-anime-horizon-07",
    title: "Sample Artwork 07 — Shibuya Rain Study",
    subtitle: "Editable sample entry · Anime Collector Edition",
    collection_slug: "anime",
    collection_name: "Anime",
    description: "Editable sample description. Replace with your curated anime artwork title and edition story in the Admin Dashboard.",
    base_price_inr: 1490,
    is_bestseller: 0,
    is_sample: 1,
    status: "active",
    images: ["/images/col-anime.jpg", "/images/lifestyle-living.jpg"],
    specs: DEFAULT_SPECS,
    variants: makeVariants(7, 1490),
  },
  {
    id: 8,
    slug: "sample-hand-painted-08",
    title: "Sample Artwork 08 — Charcoal & Limestone",
    subtitle: "Editable sample entry · Hand Painted Edition",
    collection_slug: "hand-painted",
    collection_name: "Hand Painted",
    description: "Editable sample description. Replace with your curated hand-painted artwork story and dimensions in the Admin Dashboard.",
    base_price_inr: 2690,
    is_bestseller: 0,
    is_sample: 1,
    status: "active",
    images: ["/images/col-hand-painted.jpg", "/images/lifestyle-living.jpg"],
    specs: DEFAULT_SPECS,
    variants: makeVariants(8, 2690),
  },
];
