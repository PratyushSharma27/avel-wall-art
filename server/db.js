import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const SIZES = ["A4", "A3", "12×18 inches", "18×24 inches"];
export const FRAMES = ["Black", "White", "Natural Wood"];

export const DEFAULT_SPECS = {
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

const SIZE_DELTAS_UNFRAMED = {
  A4: 0,
  A3: 600,
  "12×18 inches": 1100,
  "18×24 inches": 1900,
};

const FRAME_ADDON_BY_SIZE = {
  A4: 900,
  A3: 1300,
  "12×18 inches": 1600,
  "18×24 inches": 2300,
};

let dbInstance = null;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const parts = String(stored || "").split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getDb() {
  if (dbInstance) return dbInstance;

  const dbPath =
    process.env.AVEL_DB_PATH ||
    (process.env.VERCEL
      ? "/tmp/avel.db"
      : path.join(process.cwd(), "data", "avel.db"));
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  initSchema(db);
  seedIfEmpty(db);

  dbInstance = db;
  return db;
}

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS collections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      collection_slug TEXT NOT NULL,
      description TEXT NOT NULL,
      base_price_inr INTEGER NOT NULL,
      is_framed_default INTEGER NOT NULL DEFAULT 1,
      is_bestseller INTEGER NOT NULL DEFAULT 0,
      is_sample INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'active',
      images_json TEXT NOT NULL,
      specs_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (collection_slug) REFERENCES collections(slug) ON UPDATE CASCADE
    );

    CREATE TABLE IF NOT EXISTS product_variants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      sku TEXT UNIQUE NOT NULL,
      size TEXT NOT NULL,
      format TEXT NOT NULL,
      frame_finish TEXT NOT NULL,
      price_inr INTEGER NOT NULL,
      stock_qty INTEGER NOT NULL DEFAULT 25,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cart_key TEXT NOT NULL,
      product_id INTEGER NOT NULL,
      variant_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(cart_key, variant_id),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS wishlist_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_key TEXT NOT NULL,
      product_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(owner_key, product_id),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      user_id INTEGER,
      email TEXT NOT NULL,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address_line1 TEXT NOT NULL,
      address_line2 TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      subtotal_inr INTEGER NOT NULL,
      shipping_inr INTEGER NOT NULL DEFAULT 0,
      gst_inr INTEGER NOT NULL DEFAULT 0,
      total_inr INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      razorpay_order_id TEXT,
      razorpay_payment_id TEXT,
      order_status TEXT NOT NULL DEFAULT 'confirmed',
      tracking_number TEXT NOT NULL DEFAULT '',
      courier_partner TEXT NOT NULL DEFAULT 'Blue Dart Express',
      tracking_history_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER,
      variant_id INTEGER,
      title TEXT NOT NULL,
      image_url TEXT NOT NULL,
      size TEXT NOT NULL,
      format TEXT NOT NULL,
      frame_finish TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price_inr INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      order_number TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

export function createStandardVariants(db, productId, slugPrefix, baseUnframedPrice) {
  const insertVariant = db.prepare(`
    INSERT INTO product_variants (product_id, sku, size, format, frame_finish, price_inr, stock_qty)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const shortSlug = slugPrefix.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 8);

  for (const size of SIZES) {
    const sizeCode = size.replace(/[^a-z0-9]/gi, "").toUpperCase();
    const unframedPrice = baseUnframedPrice + SIZE_DELTAS_UNFRAMED[size];

    insertVariant.run(
      productId,
      `AVL-${shortSlug}-${productId}-${sizeCode}-UNF`,
      size,
      "Unframed",
      "None",
      unframedPrice,
      30
    );

    const framedPrice = unframedPrice + FRAME_ADDON_BY_SIZE[size];
    for (const frame of FRAMES) {
      const frameCode = frame === "Black" ? "BLK" : frame === "White" ? "WHT" : "OAK";
      insertVariant.run(
        productId,
        `AVL-${shortSlug}-${productId}-${sizeCode}-${frameCode}`,
        size,
        "Framed",
        frame,
        framedPrice,
        20
      );
    }
  }
}

function seedIfEmpty(db) {
  const existingCols = db.prepare("SELECT COUNT(*) as count FROM collections").get();
  if (existingCols.count > 0) return;

  const collections = [
    {
      slug: "automotive",
      name: "Automotive",
      tagline: "Porsche, BMW, Mercedes & sculptural motorsport icons",
      description:
        "Monochrome heritage motoring studies and sculpted icons — from Porsche 911 silhouettes to classic BMW and Mercedes-Benz grand tourers — framed for collectors and architectural spaces.",
      image_url: "/images/col-automotive.jpg",
      sort_order: 1,
    },
    {
      slug: "luxury-architecture",
      name: "Luxury & Architecture",
      tagline: "Modernist structure, light & timeless interiors",
      description:
        "Fine-art architectural photography and luxury editorial studies exploring brutalist concrete, sunlit colonnades, travertine forms, and enduring spatial geometry.",
      image_url: "/images/col-architecture.jpg",
      sort_order: 2,
    },
    {
      slug: "anime",
      name: "Anime",
      tagline: "Collector-grade Japanese animation fine-art editions",
      description:
        "Atmospheric, art-house Japanese anime posters curated with gallery restraint — pairing iconic cinematic stills and quiet nocturnal worlds with museum-grade framing.",
      image_url: "/images/col-anime.jpg",
      sort_order: 3,
    },
    {
      slug: "hand-painted",
      name: "Hand Painted",
      tagline: "Expressive brushwork & tactile studio originals",
      description:
        "Tactile, hand-painted compositions featuring organic impasto brushwork, raw mineral pigments, and subtle champagne accents created to bring warmth and depth to modern walls.",
      image_url: "/images/col-hand-painted.jpg",
      sort_order: 4,
    },
  ];

  const insertCol = db.prepare(`
    INSERT INTO collections (slug, name, tagline, description, image_url, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const c of collections) {
    insertCol.run(c.slug, c.name, c.tagline, c.description, c.image_url, c.sort_order);
  }

  const sampleProducts = [
    {
      slug: "sample-automotive-gt-01",
      title: "Sample Artwork 01 — Stuttgart Silhouette",
      subtitle: "Editable sample entry · Automotive Edition (Porsche / BMW / Mercedes)",
      collection_slug: "automotive",
      description:
        "Editable sample description. Replace with your real Porsche, BMW, or Mercedes artwork title, edition notes, and INR pricing in the AVÉL Studio Admin Dashboard. Printed on museum-grade cotton rag paper and available framed or unframed.",
      base_price_inr: 1690,
      is_bestseller: 1,
      images: ["/images/col-automotive.jpg", "/images/lifestyle-office.jpg", "/images/hero-interior.jpg"],
    },
    {
      slug: "sample-luxury-colonnade-02",
      title: "Sample Artwork 02 — Travertine Colonnade",
      subtitle: "Editable sample entry · Luxury & Architecture Edition",
      collection_slug: "luxury-architecture",
      description:
        "Editable sample description. Replace with your final Luxury & Architecture series details in the Admin Dashboard. High-contrast tonal depth celebrating modernist form, shadow, and architectural stillness.",
      base_price_inr: 1590,
      is_bestseller: 1,
      images: ["/images/col-architecture.jpg", "/images/lifestyle-living.jpg", "/images/hero-interior.jpg"],
    },
    {
      slug: "sample-anime-nocturne-03",
      title: "Sample Artwork 03 — Kyoto Twilight Study",
      subtitle: "Editable sample entry · Anime Collector Edition",
      collection_slug: "anime",
      description:
        "Editable sample description. Replace with your real Anime poster title and details in the AVÉL Studio Admin Dashboard. Curated for collectors who want refined, gallery-worthy anime art in modern spaces.",
      base_price_inr: 1490,
      is_bestseller: 1,
      images: ["/images/col-anime.jpg", "/images/lifestyle-studio.jpg", "/images/lifestyle-office.jpg"],
    },
    {
      slug: "sample-hand-painted-04",
      title: "Sample Artwork 04 — Raw Ochre Impasto",
      subtitle: "Editable sample entry · Hand Painted Edition",
      collection_slug: "hand-painted",
      description:
        "Editable sample description. Replace with your real Hand Painted piece details, medium, and pricing in the Admin Dashboard. Tactile brushwork finished on heavy archival cotton stock.",
      base_price_inr: 2490,
      is_bestseller: 1,
      images: ["/images/col-hand-painted.jpg", "/images/lifestyle-bedroom.jpg", "/images/hero-interior.jpg"],
    },
    {
      slug: "sample-automotive-munich-05",
      title: "Sample Artwork 05 — Munich Coupe Study",
      subtitle: "Editable sample entry · Automotive Edition",
      collection_slug: "automotive",
      description:
        "Editable sample description. Replace with your real BMW, Mercedes, or motorsport edition copy in the Admin Dashboard.",
      base_price_inr: 1690,
      is_bestseller: 0,
      images: ["/images/col-automotive.jpg", "/images/hero-interior.jpg"],
    },
    {
      slug: "sample-luxury-brutalist-06",
      title: "Sample Artwork 06 — Brutalist Pavilion",
      subtitle: "Editable sample entry · Luxury & Architecture Edition",
      collection_slug: "luxury-architecture",
      description:
        "Editable sample description. Replace with your curated architectural photography narrative in the Admin Dashboard.",
      base_price_inr: 1590,
      is_bestseller: 0,
      images: ["/images/lifestyle-office.jpg", "/images/col-architecture.jpg"],
    },
    {
      slug: "sample-anime-horizon-07",
      title: "Sample Artwork 07 — Shibuya Rain Study",
      subtitle: "Editable sample entry · Anime Collector Edition",
      collection_slug: "anime",
      description:
        "Editable sample description. Replace with your curated anime artwork title and edition story in the Admin Dashboard.",
      base_price_inr: 1490,
      is_bestseller: 0,
      images: ["/images/col-anime.jpg", "/images/lifestyle-living.jpg"],
    },
    {
      slug: "sample-hand-painted-08",
      title: "Sample Artwork 08 — Charcoal & Limestone",
      subtitle: "Editable sample entry · Hand Painted Edition",
      collection_slug: "hand-painted",
      description:
        "Editable sample description. Replace with your curated hand-painted artwork story and dimensions in the Admin Dashboard.",
      base_price_inr: 2690,
      is_bestseller: 0,
      images: ["/images/col-hand-painted.jpg", "/images/lifestyle-living.jpg"],
    },
  ];

  const insertProd = db.prepare(`
    INSERT INTO products (
      slug, title, subtitle, collection_slug, description,
      base_price_inr, is_framed_default, is_bestseller, is_sample,
      status, images_json, specs_json
    ) VALUES (?, ?, ?, ?, ?, ?, 1, ?, 1, 'active', ?, ?)
  `);

  for (const p of sampleProducts) {
    const res = insertProd.run(
      p.slug,
      p.title,
      p.subtitle,
      p.collection_slug,
      p.description,
      p.base_price_inr,
      p.is_bestseller,
      JSON.stringify(p.images),
      JSON.stringify(DEFAULT_SPECS)
    );
    const productId = Number(res.lastInsertRowid);
    createStandardVariants(db, productId, p.slug, p.base_price_inr);
  }

  const adminEmail = (process.env.AVEL_ADMIN_EMAIL || "admin@avel.in").toLowerCase();
  const adminPass = process.env.AVEL_ADMIN_PASSWORD || "AvelAdmin2026!";

  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (email, name, phone, password_hash, role)
    VALUES (?, ?, ?, ?, ?)
  `);

  insertUser.run(adminEmail, "AVÉL Studio Admin", "+91 98200 00001", hashPassword(adminPass), "admin");
  insertUser.run(
    "collector@avel.in",
    "Aarav Mehta",
    "+91 98200 12345",
    hashPassword("AvelCollector2026!"),
    "customer"
  );
}

export function hydrateProduct(db, row) {
  const variants = db
    .prepare("SELECT * FROM product_variants WHERE product_id = ? ORDER BY id ASC")
    .all(row.id);

  let images = [];
  let specs = DEFAULT_SPECS;
  try {
    images = JSON.parse(row.images_json);
  } catch {
    images = ["/images/col-minimalist.jpg"];
  }
  try {
    specs = { ...DEFAULT_SPECS, ...JSON.parse(row.specs_json) };
  } catch {
    specs = DEFAULT_SPECS;
  }

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    collection_slug: row.collection_slug,
    collection_name: row.collection_name,
    description: row.description,
    base_price_inr: row.base_price_inr,
    is_framed_default: row.is_framed_default,
    is_bestseller: row.is_bestseller,
    is_sample: row.is_sample,
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
    images,
    specs,
    variants,
  };
}
