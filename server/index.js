import express from "express";
import cookieParser from "cookie-parser";
import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import {
  getDb,
  hydrateProduct,
  createStandardVariants,
  DEFAULT_SPECS,
  hashPassword,
  verifyPassword,
  slugify,
} from "./db.js";

const app = express();
app.set("trust proxy", 1);
const PORT = Number(process.env.PORT || 4000);
const SESSION_COOKIE = "avel_session";
const CART_COOKIE = "avel_cart_key";
const SESSION_SECRET =
  process.env.AVEL_SESSION_SECRET || "avel-studio-session-secret-change-in-production";

function signSessionToken(user) {
  const payload = {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone || "",
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 14,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return {
      id: payload.id,
      email: payload.email,
      name: payload.name,
      phone: payload.phone || "",
      role: payload.role,
    };
  } catch {
    return null;
  }
}

app.use(express.json());
app.use(cookieParser());

// Initialize database eagerly on startup
getDb();

// Health check for Render / Railway / Cloud Run
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "avel-wall-art", timestamp: new Date().toISOString() });
});

// Helpers
function getCurrentUser(req) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return null;

  // Verify stateless signed session token first (works reliably across serverless instances)
  const verified = verifySessionToken(token);
  if (verified) return verified;

  // Fallback for any legacy DB-backed session tokens
  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.phone, u.role, u.created_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token);

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    phone: row.phone,
    role: row.role,
    created_at: row.created_at,
  };
}

function getOrCreateCartKey(req, res) {
  const user = getCurrentUser(req);
  if (user) return `user:${user.id}`;
  let guest = req.cookies?.[CART_COOKIE];
  if (!guest) {
    guest = crypto.randomBytes(16).toString("hex");
    res.cookie(CART_COOKIE, guest, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 24 * 30,
    });
  }
  return `guest:${guest}`;
}

function mergeGuestDataIntoUser(guestToken, userId) {
  if (!guestToken) return;
  const db = getDb();
  const guestKey = `guest:${guestToken}`;
  const userKey = `user:${userId}`;

  const guestItems = db
    .prepare("SELECT product_id, variant_id, quantity FROM cart_items WHERE cart_key = ?")
    .all(guestKey);

  for (const item of guestItems) {
    const existing = db
      .prepare("SELECT id, quantity FROM cart_items WHERE cart_key = ? AND variant_id = ?")
      .get(userKey, item.variant_id);

    if (existing) {
      db.prepare("UPDATE cart_items SET quantity = ? WHERE id = ?").run(
        existing.quantity + item.quantity,
        existing.id
      );
    } else {
      db.prepare(
        "INSERT INTO cart_items (cart_key, product_id, variant_id, quantity) VALUES (?, ?, ?, ?)"
      ).run(userKey, item.product_id, item.variant_id, item.quantity);
    }
  }
  db.prepare("DELETE FROM cart_items WHERE cart_key = ?").run(guestKey);

  const guestWishlist = db
    .prepare("SELECT product_id FROM wishlist_items WHERE owner_key = ?")
    .all(guestKey);

  for (const w of guestWishlist) {
    db.prepare("INSERT OR IGNORE INTO wishlist_items (owner_key, product_id) VALUES (?, ?)").run(
      userKey,
      w.product_id
    );
  }
  db.prepare("DELETE FROM wishlist_items WHERE owner_key = ?").run(guestKey);
}

function getCartPayload(cartKey) {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT ci.id, ci.product_id, ci.variant_id, ci.quantity,
              p.slug, p.title, p.images_json,
              v.size, v.format, v.frame_finish, v.price_inr
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       JOIN product_variants v ON v.id = ci.variant_id
       WHERE ci.cart_key = ?
       ORDER BY ci.id DESC`
    )
    .all(cartKey);

  const items = rows.map((r) => {
    let img = "/images/col-minimalist.jpg";
    try {
      const parsed = JSON.parse(r.images_json);
      if (Array.isArray(parsed) && parsed[0]) img = parsed[0];
    } catch {
      // fallback
    }
    return {
      id: r.id,
      product_id: r.product_id,
      variant_id: r.variant_id,
      quantity: r.quantity,
      slug: r.slug,
      title: r.title,
      image_url: img,
      size: r.size,
      format: r.format,
      frame_finish: r.frame_finish,
      price_inr: r.price_inr,
      line_total_inr: r.price_inr * r.quantity,
    };
  });

  const subtotal_inr = items.reduce((acc, i) => acc + i.line_total_inr, 0);
  const item_count = items.reduce((acc, i) => acc + i.quantity, 0);
  const shipping_inr = subtotal_inr === 0 ? 0 : subtotal_inr >= 3500 ? 0 : 199;
  const total_inr = subtotal_inr + shipping_inr;

  return { items, item_count, subtotal_inr, shipping_inr, total_inr };
}

// ---------- COLLECTIONS ----------
app.get("/api/collections", (req, res) => {
  const db = getDb();
  const collections = db
    .prepare(
      `SELECT c.*,
        (SELECT COUNT(*) FROM products p WHERE p.collection_slug = c.slug AND p.status = 'active') as product_count
       FROM collections c
       ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all();
  res.json({ collections });
});

app.post("/api/collections", (req, res) => {
  const user = getCurrentUser(req);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ error: "Admin authorization required" });
  }
  const name = String(req.body.name || "").trim();
  if (!name) return res.status(400).json({ error: "Collection name is required" });

  const slug = req.body.slug ? slugify(req.body.slug) : slugify(name);
  const tagline = String(req.body.tagline || "").trim();
  const description = String(req.body.description || "").trim();
  const imageUrl = String(req.body.image_url || "/images/col-minimalist.jpg").trim();
  const sortOrder = Number(req.body.sort_order || 10);

  const db = getDb();
  const existing = db.prepare("SELECT id FROM collections WHERE slug = ?").get(slug);
  if (existing) {
    db.prepare(
      `UPDATE collections SET name = ?, tagline = ?, description = ?, image_url = ?, sort_order = ? WHERE slug = ?`
    ).run(name, tagline, description, imageUrl, sortOrder, slug);
  } else {
    db.prepare(
      `INSERT INTO collections (slug, name, tagline, description, image_url, sort_order) VALUES (?, ?, ?, ?, ?, ?)`
    ).run(slug, name, tagline, description, imageUrl, sortOrder);
  }
  const collection = db.prepare("SELECT * FROM collections WHERE slug = ?").get(slug);
  res.status(existing ? 200 : 201).json({ collection });
});

// ---------- PRODUCTS ----------
app.get("/api/products", (req, res) => {
  const db = getDb();
  const { collection, search, bestseller, format, frame, size, sort, includeAll } = req.query;

  const conditions = [];
  const params = [];

  if (includeAll !== "true") conditions.push("p.status = 'active'");
  if (collection && collection !== "all") {
    conditions.push("p.collection_slug = ?");
    params.push(String(collection));
  }
  if (bestseller === "true") conditions.push("p.is_bestseller = 1");
  if (search && String(search).trim()) {
    const like = `%${String(search).trim().toLowerCase()}%`;
    conditions.push("(LOWER(p.title) LIKE ? OR LOWER(p.description) LIKE ? OR LOWER(c.name) LIKE ?)");
    params.push(like, like, like);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  let orderBy = "p.is_bestseller DESC, p.id ASC";
  if (sort === "price-asc") orderBy = "p.base_price_inr ASC";
  else if (sort === "price-desc") orderBy = "p.base_price_inr DESC";
  else if (sort === "newest") orderBy = "p.created_at DESC, p.id DESC";

  const rows = db
    .prepare(
      `SELECT p.*, c.name as collection_name
       FROM products p
       LEFT JOIN collections c ON c.slug = p.collection_slug
       ${whereClause}
       ORDER BY ${orderBy}`
    )
    .all(...params);

  let products = rows.map((row) => hydrateProduct(db, row));
  if (format && format !== "all") {
    products = products.filter((p) => p.variants.some((v) => v.format === format));
  }
  if (frame && frame !== "all") {
    products = products.filter((p) => p.variants.some((v) => v.frame_finish === frame));
  }
  if (size && size !== "all") {
    products = products.filter((p) => p.variants.some((v) => v.size === size));
  }

  res.json({ products });
});

app.get("/api/products/:slug", (req, res) => {
  const db = getDb();
  const { slug } = req.params;
  const row = db
    .prepare(
      `SELECT p.*, c.name as collection_name
       FROM products p
       LEFT JOIN collections c ON c.slug = p.collection_slug
       WHERE p.slug = ? OR CAST(p.id AS TEXT) = ?`
    )
    .get(slug, slug);

  if (!row) return res.status(404).json({ error: "Artwork not found" });

  const product = hydrateProduct(db, row);
  const relatedRows = db
    .prepare(
      `SELECT p.*, c.name as collection_name
       FROM products p
       LEFT JOIN collections c ON c.slug = p.collection_slug
       WHERE p.status = 'active' AND p.id != ?
       ORDER BY CASE WHEN p.collection_slug = ? THEN 0 ELSE 1 END, p.is_bestseller DESC
       LIMIT 4`
    )
    .all(row.id, row.collection_slug);

  res.json({ product, related: relatedRows.map((r) => hydrateProduct(db, r)) });
});

app.post("/api/products", (req, res) => {
  const user = getCurrentUser(req);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ error: "Admin authorization required" });
  }

  const title = String(req.body.title || "").trim();
  const collectionSlug = String(req.body.collection_slug || "automotive").trim();
  const basePrice = Math.max(299, Math.round(Number(req.body.base_price_inr || 1490)));
  if (!title) return res.status(400).json({ error: "Product title is required" });

  const db = getDb();
  let slug = req.body.slug ? slugify(req.body.slug) : slugify(title);
  if (db.prepare("SELECT id FROM products WHERE slug = ?").get(slug)) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  const images =
    Array.isArray(req.body.images) && req.body.images.length > 0
      ? req.body.images.map((s) => String(s).trim()).filter(Boolean)
      : ["/images/col-minimalist.jpg", "/images/lifestyle-living.jpg"];

  const specs = { ...DEFAULT_SPECS, ...(req.body.specs || {}) };

  const result = db
    .prepare(
      `INSERT INTO products (
        slug, title, subtitle, collection_slug, description,
        base_price_inr, is_framed_default, is_bestseller, is_sample,
        status, images_json, specs_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      title,
      String(req.body.subtitle || "").trim(),
      collectionSlug,
      String(req.body.description || "").trim(),
      basePrice,
      req.body.is_framed_default === false ? 0 : 1,
      req.body.is_bestseller ? 1 : 0,
      req.body.is_sample ? 1 : 0,
      req.body.status === "draft" ? "draft" : "active",
      JSON.stringify(images),
      JSON.stringify(specs)
    );

  const productId = Number(result.lastInsertRowid);
  createStandardVariants(db, productId, slug, basePrice);

  const created = db
    .prepare(
      `SELECT p.*, c.name as collection_name
       FROM products p
       LEFT JOIN collections c ON c.slug = p.collection_slug
       WHERE p.id = ?`
    )
    .get(productId);

  res.status(201).json({ product: hydrateProduct(db, created) });
});

app.patch("/api/products/:slug", (req, res) => {
  const user = getCurrentUser(req);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ error: "Admin authorization required" });
  }
  const db = getDb();
  const { slug } = req.params;
  const existing = db
    .prepare("SELECT * FROM products WHERE slug = ? OR CAST(id AS TEXT) = ?")
    .get(slug, slug);
  if (!existing) return res.status(404).json({ error: "Product not found" });

  const title = req.body.title !== undefined ? String(req.body.title).trim() : existing.title;
  const subtitle = req.body.subtitle !== undefined ? String(req.body.subtitle).trim() : existing.subtitle;
  const collectionSlug =
    req.body.collection_slug !== undefined ? String(req.body.collection_slug).trim() : existing.collection_slug;
  const description =
    req.body.description !== undefined ? String(req.body.description).trim() : existing.description;
  const basePrice =
    req.body.base_price_inr !== undefined
      ? Math.max(299, Math.round(Number(req.body.base_price_inr)))
      : existing.base_price_inr;
  const isBestseller =
    req.body.is_bestseller !== undefined ? (req.body.is_bestseller ? 1 : 0) : existing.is_bestseller;
  const isSample = req.body.is_sample !== undefined ? (req.body.is_sample ? 1 : 0) : 0;
  const status = req.body.status !== undefined ? String(req.body.status) : existing.status;
  const imagesJson =
    Array.isArray(req.body.images) && req.body.images.length > 0
      ? JSON.stringify(req.body.images)
      : existing.images_json;

  db.prepare(
    `UPDATE products
     SET title = ?, subtitle = ?, collection_slug = ?, description = ?,
         base_price_inr = ?, is_bestseller = ?, is_sample = ?, status = ?,
         images_json = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`
  ).run(title, subtitle, collectionSlug, description, basePrice, isBestseller, isSample, status, imagesJson, existing.id);

  if (basePrice !== existing.base_price_inr) {
    db.prepare("DELETE FROM product_variants WHERE product_id = ?").run(existing.id);
    createStandardVariants(db, existing.id, existing.slug, basePrice);
  }

  const updated = db
    .prepare(
      `SELECT p.*, c.name as collection_name
       FROM products p
       LEFT JOIN collections c ON c.slug = p.collection_slug
       WHERE p.id = ?`
    )
    .get(existing.id);

  res.json({ product: hydrateProduct(db, updated) });
});

app.delete("/api/products/:slug", (req, res) => {
  const user = getCurrentUser(req);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ error: "Admin authorization required" });
  }
  const db = getDb();
  const { slug } = req.params;
  db.prepare("DELETE FROM products WHERE slug = ? OR CAST(id AS TEXT) = ?").run(slug, slug);
  res.json({ deleted: true });
});

// ---------- AUTH ----------
app.get("/api/auth/me", (req, res) => {
  res.json({ user: getCurrentUser(req) });
});

app.post("/api/auth/register", (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const phone = String(req.body.phone || "").trim();
  const password = String(req.body.password || "");

  if (!name || !email || password.length < 6) {
    return res.status(400).json({
      error: "Name, valid email, and a password of at least 6 characters are required.",
    });
  }

  const db = getDb();
  if (db.prepare("SELECT id FROM users WHERE email = ?").get(email)) {
    return res.status(409).json({ error: "An account with this email already exists. Please sign in." });
  }

  const result = db
    .prepare("INSERT INTO users (email, name, phone, password_hash, role) VALUES (?, ?, ?, ?, 'customer')")
    .run(email, name, phone, hashPassword(password));

  const userId = Number(result.lastInsertRowid);
  const newUser = { id: userId, email, name, phone, role: "customer" };
  const token = signSessionToken(newUser);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14);

  mergeGuestDataIntoUser(req.cookies?.[CART_COOKIE], userId);

  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL),
    path: "/",
    expires: expiresAt,
  });

  res.status(201).json({ user: newUser });
});

app.post("/api/auth/login", (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const db = getDb();
  const user = db
    .prepare("SELECT id, email, name, phone, password_hash, role FROM users WHERE email = ?")
    .get(email);

  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const authUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
  };
  const token = signSessionToken(authUser);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14);

  mergeGuestDataIntoUser(req.cookies?.[CART_COOKIE], user.id);

  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL),
    path: "/",
    expires: expiresAt,
  });

  res.json({ user: authUser });
});

app.post("/api/auth/logout", (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (token) {
    getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
  }
  res.clearCookie(SESSION_COOKIE);
  res.json({ ok: true });
});

// ---------- CART ----------
app.get("/api/cart", (req, res) => {
  const cartKey = getOrCreateCartKey(req, res);
  res.json(getCartPayload(cartKey));
});

app.post("/api/cart", (req, res) => {
  const cartKey = getOrCreateCartKey(req, res);
  const productId = Number(req.body.productId);
  const variantId = Number(req.body.variantId);
  const quantity = Math.max(1, Math.min(20, Math.round(Number(req.body.quantity || 1))));

  if (!productId || !variantId) {
    return res.status(400).json({ error: "Product and variant are required" });
  }

  const db = getDb();
  const variant = db
    .prepare("SELECT id FROM product_variants WHERE id = ? AND product_id = ?")
    .get(variantId, productId);
  if (!variant) return res.status(404).json({ error: "Selected artwork variant not found" });

  const existing = db
    .prepare("SELECT id, quantity FROM cart_items WHERE cart_key = ? AND variant_id = ?")
    .get(cartKey, variantId);

  if (existing) {
    db.prepare("UPDATE cart_items SET quantity = ? WHERE id = ?").run(
      Math.min(20, existing.quantity + quantity),
      existing.id
    );
  } else {
    db.prepare(
      "INSERT INTO cart_items (cart_key, product_id, variant_id, quantity) VALUES (?, ?, ?, ?)"
    ).run(cartKey, productId, variantId, quantity);
  }

  res.json(getCartPayload(cartKey));
});

app.patch("/api/cart", (req, res) => {
  const cartKey = getOrCreateCartKey(req, res);
  const itemId = Number(req.body.itemId);
  const quantity = Math.round(Number(req.body.quantity));
  const db = getDb();

  if (quantity <= 0) {
    db.prepare("DELETE FROM cart_items WHERE id = ? AND cart_key = ?").run(itemId, cartKey);
  } else {
    db.prepare("UPDATE cart_items SET quantity = ? WHERE id = ? AND cart_key = ?").run(
      Math.min(20, quantity),
      itemId,
      cartKey
    );
  }
  res.json(getCartPayload(cartKey));
});

app.delete("/api/cart", (req, res) => {
  const cartKey = getOrCreateCartKey(req, res);
  const { itemId } = req.query;
  const db = getDb();
  if (itemId) {
    db.prepare("DELETE FROM cart_items WHERE id = ? AND cart_key = ?").run(Number(itemId), cartKey);
  } else {
    db.prepare("DELETE FROM cart_items WHERE cart_key = ?").run(cartKey);
  }
  res.json(getCartPayload(cartKey));
});

// ---------- WISHLIST ----------
app.get("/api/wishlist", (req, res) => {
  const ownerKey = getOrCreateCartKey(req, res);
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT p.*, c.name as collection_name
       FROM wishlist_items w
       JOIN products p ON p.id = w.product_id
       LEFT JOIN collections c ON c.slug = p.collection_slug
       WHERE w.owner_key = ?
       ORDER BY w.id DESC`
    )
    .all(ownerKey);

  const products = rows.map((r) => hydrateProduct(db, r));
  res.json({ productIds: products.map((p) => p.id), products });
});

app.post("/api/wishlist", (req, res) => {
  const ownerKey = getOrCreateCartKey(req, res);
  const productId = Number(req.body.productId);
  if (!productId) return res.status(400).json({ error: "Product ID required" });

  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM wishlist_items WHERE owner_key = ? AND product_id = ?")
    .get(ownerKey, productId);

  let saved = false;
  if (existing) {
    db.prepare("DELETE FROM wishlist_items WHERE id = ?").run(existing.id);
  } else {
    db.prepare("INSERT INTO wishlist_items (owner_key, product_id) VALUES (?, ?)").run(
      ownerKey,
      productId
    );
    saved = true;
  }

  const productIds = db
    .prepare("SELECT product_id FROM wishlist_items WHERE owner_key = ?")
    .all(ownerKey)
    .map((r) => r.product_id);

  res.json({ saved, productIds });
});

// ---------- RAZORPAY INDIA CHECKOUT ----------
app.post("/api/checkout/razorpay", async (req, res) => {
  const amountInr = Math.max(1, Math.round(Number(req.body.amount_inr || 0)));
  const receipt = String(req.body.receipt || `AVL-${Date.now()}`);
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (keyId && keySecret) {
    try {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${auth}`,
        },
        body: JSON.stringify({ amount: amountInr * 100, currency: "INR", receipt }),
      });

      if (!rzpRes.ok) {
        return res.status(502).json({ error: "Unable to initialize Razorpay payment order." });
      }
      const order = await rzpRes.json();
      return res.json({
        mode: "live",
        keyId,
        razorpayOrderId: order.id,
        amount: order.amount,
        currency: order.currency,
      });
    } catch {
      return res.status(502).json({ error: "Razorpay connection error." });
    }
  }

  return res.json({
    mode: "sandbox",
    configured: false,
    razorpayOrderId: `order_sandbox_${crypto.randomBytes(6).toString("hex")}`,
    amount: amountInr * 100,
    currency: "INR",
    setupMessage:
      "Razorpay API keys (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured in .env. Running in Test / Sandbox mode.",
  });
});

// ---------- ORDERS & TRACKING ----------
app.get("/api/orders", (req, res) => {
  const user = getCurrentUser(req);
  if (!user) return res.status(401).json({ error: "Authentication required" });

  const db = getDb();
  const orders =
    req.query.scope === "admin" && user.role === "admin"
      ? db.prepare("SELECT * FROM orders ORDER BY id DESC").all()
      : db
          .prepare("SELECT * FROM orders WHERE user_id = ? OR LOWER(email) = ? ORDER BY id DESC")
          .all(user.id, user.email.toLowerCase());

  const getItems = db.prepare("SELECT * FROM order_items WHERE order_id = ?");
  res.json({
    orders: orders.map((o) => ({
      ...o,
      tracking_history: JSON.parse(String(o.tracking_history_json || "[]")),
      items: getItems.all(o.id),
    })),
  });
});

app.post("/api/orders", (req, res) => {
  const user = getCurrentUser(req);
  const cartKey = getOrCreateCartKey(req, res);
  const body = req.body;

  const fullName = String(body.full_name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const addressLine1 = String(body.address_line1 || "").trim();
  const addressLine2 = String(body.address_line2 || "").trim();
  const city = String(body.city || "").trim();
  const state = String(body.state || "").trim();
  const pincode = String(body.pincode || "").trim();
  const paymentMethod = body.payment_method === "cod" ? "cod" : "razorpay";

  if (!fullName || !email || !phone || !addressLine1 || !city || !state || !/^\d{6}$/.test(pincode)) {
    return res
      .status(400)
      .json({ error: "Please complete all shipping fields including a valid 6-digit Indian PIN code." });
  }

  const db = getDb();
  const cartRows = db
    .prepare(
      `SELECT ci.product_id, ci.variant_id, ci.quantity,
              p.title, p.images_json,
              v.size, v.format, v.frame_finish, v.price_inr
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       JOIN product_variants v ON v.id = ci.variant_id
       WHERE ci.cart_key = ?`
    )
    .all(cartKey);

  if (cartRows.length === 0) {
    return res.status(400).json({ error: "Your shopping bag is empty." });
  }

  const subtotalInr = cartRows.reduce((sum, r) => sum + r.price_inr * r.quantity, 0);
  const shippingInr = subtotalInr >= 3500 ? 0 : 199;
  const gstInr = Math.round((subtotalInr * 12) / 112);
  const totalInr = subtotalInr + shippingInr;

  let paymentStatus = "pending";
  const razorpayOrderId = body.razorpay_order_id ? String(body.razorpay_order_id) : null;
  const razorpayPaymentId = body.razorpay_payment_id ? String(body.razorpay_payment_id) : null;
  const razorpaySignature = body.razorpay_signature ? String(body.razorpay_signature) : null;

  if (paymentMethod === "cod") {
    paymentStatus = "cod_pending";
  } else {
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (keySecret && razorpayOrderId && razorpayPaymentId && razorpaySignature) {
      const expected = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");
      if (expected !== razorpaySignature) {
        return res.status(400).json({ error: "Payment signature verification failed." });
      }
      paymentStatus = "paid";
    } else {
      paymentStatus = "sandbox_paid";
    }
  }

  const randomCode = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `AVL-${new Date().getFullYear()}-${randomCode}`;
  const trackingNumber = `AVLIN${Date.now().toString().slice(-8)}`;
  const initialHistory = [
    {
      status: "confirmed",
      label: "Order Confirmed",
      location: "AVÉL Studio, New Delhi",
      timestamp: new Date().toISOString(),
      note: "Order received and queued for archival giclée printing.",
    },
  ];

  const orderResult = db
    .prepare(
      `INSERT INTO orders (
        order_number, user_id, email, full_name, phone,
        address_line1, address_line2, city, state, pincode,
        subtotal_inr, shipping_inr, gst_inr, total_inr,
        payment_method, payment_status, razorpay_order_id, razorpay_payment_id,
        order_status, tracking_number, courier_partner, tracking_history_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?, 'Blue Dart Express', ?)`
    )
    .run(
      orderNumber,
      user?.id ?? null,
      email,
      fullName,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      subtotalInr,
      shippingInr,
      gstInr,
      totalInr,
      paymentMethod,
      paymentStatus,
      razorpayOrderId,
      razorpayPaymentId || (paymentStatus === "sandbox_paid" ? `pay_sandbox_${randomCode}` : null),
      trackingNumber,
      JSON.stringify(initialHistory)
    );

  const orderId = Number(orderResult.lastInsertRowid);
  const insertItem = db.prepare(`
    INSERT INTO order_items (
      order_id, product_id, variant_id, title, image_url,
      size, format, frame_finish, quantity, unit_price_inr
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const decStock = db.prepare(
    "UPDATE product_variants SET stock_qty = MAX(0, stock_qty - ?) WHERE id = ?"
  );

  for (const r of cartRows) {
    let img = "/images/col-minimalist.jpg";
    try {
      const parsed = JSON.parse(r.images_json);
      if (Array.isArray(parsed) && parsed[0]) img = parsed[0];
    } catch {
      // fallback
    }
    insertItem.run(
      orderId,
      r.product_id,
      r.variant_id,
      r.title,
      img,
      r.size,
      r.format,
      r.frame_finish,
      r.quantity,
      r.price_inr
    );
    decStock.run(r.quantity, r.variant_id);
  }

  db.prepare("DELETE FROM cart_items WHERE cart_key = ?").run(cartKey);

  const createdOrder = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId);
  res.status(201).json({ order: { ...createdOrder, tracking_history: initialHistory, items } });
});

app.get("/api/orders/:orderNumber", (req, res) => {
  const db = getDb();
  const order = db
    .prepare("SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?)")
    .get(req.params.orderNumber.trim());

  if (!order) {
    return res.status(404).json({ error: "Order not found. Please check your order number." });
  }
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
  res.json({
    order: {
      order_number: order.order_number,
      full_name: order.full_name,
      city: order.city,
      state: order.state,
      pincode: order.pincode,
      subtotal_inr: order.subtotal_inr,
      shipping_inr: order.shipping_inr,
      total_inr: order.total_inr,
      payment_method: order.payment_method,
      payment_status: order.payment_status,
      order_status: order.order_status,
      tracking_number: order.tracking_number,
      courier_partner: order.courier_partner,
      created_at: order.created_at,
      tracking_history: JSON.parse(String(order.tracking_history_json || "[]")),
      items,
    },
  });
});

app.patch("/api/orders/:orderNumber", (req, res) => {
  const user = getCurrentUser(req);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ error: "Admin authorization required" });
  }
  const db = getDb();
  const order = db
    .prepare("SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?)")
    .get(req.params.orderNumber);
  if (!order) return res.status(404).json({ error: "Order not found" });

  const newStatus = String(req.body.order_status || order.order_status);
  const trackingNumber =
    req.body.tracking_number !== undefined ? String(req.body.tracking_number) : order.tracking_number;
  const courierPartner =
    req.body.courier_partner !== undefined ? String(req.body.courier_partner) : order.courier_partner;

  const history = JSON.parse(String(order.tracking_history_json || "[]"));
  if (newStatus !== order.order_status) {
    history.push({
      status: newStatus,
      label: newStatus.charAt(0).toUpperCase() + newStatus.slice(1),
      location: String(req.body.location || "AVÉL Studio, New Delhi"),
      timestamp: new Date().toISOString(),
      note: String(req.body.note || `Order status updated to ${newStatus}.`),
    });
  }

  db.prepare(
    `UPDATE orders
     SET order_status = ?, tracking_number = ?, courier_partner = ?,
         tracking_history_json = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`
  ).run(newStatus, trackingNumber, courierPartner, JSON.stringify(history), order.id);

  res.json({
    order: {
      ...order,
      order_status: newStatus,
      tracking_number: trackingNumber,
      courier_partner: courierPartner,
      tracking_history: history,
    },
  });
});

// ---------- NEWSLETTER & CONTACT ----------
app.post("/api/newsletter", (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  getDb().prepare("INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)").run(email);
  res.json({ subscribed: true, email });
});

app.get("/api/newsletter", (req, res) => {
  const user = getCurrentUser(req);
  if (!user || user.role !== "admin") return res.status(403).json({ error: "Admin authorization required" });
  const subscribers = getDb().prepare("SELECT * FROM newsletter_subscribers ORDER BY id DESC").all();
  res.json({ subscribers });
});

app.post("/api/contact", (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const subject = String(req.body.subject || "General Inquiry").trim();
  const orderNumber = String(req.body.order_number || "").trim();
  const message = String(req.body.message || "").trim();

  if (!name || !email || !message) {
    return res.status(400).json({ error: "Name, email, and message are required." });
  }
  getDb()
    .prepare(
      "INSERT INTO contact_messages (name, email, subject, order_number, message) VALUES (?, ?, ?, ?, ?)"
    )
    .run(name, email, subject, orderNumber, message);
  res.status(201).json({ submitted: true });
});

app.get("/api/contact", (req, res) => {
  const user = getCurrentUser(req);
  if (!user || user.role !== "admin") return res.status(403).json({ error: "Admin authorization required" });
  const messages = getDb().prepare("SELECT * FROM contact_messages ORDER BY id DESC").all();
  res.json({ messages });
});

// Serve built React.js SPA in production (or whenever dist/ exists)
const distDir = path.join(process.cwd(), "dist");
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(distDir, "index.html"));
  });
}

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`AVÉL React.js + Express server running on http://localhost:${PORT}`);
  });
}

export default app;
