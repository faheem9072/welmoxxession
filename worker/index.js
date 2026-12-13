import { timingSafeEqual } from "node:crypto";

const SESSION_COOKIE = "welmox_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const CHUNK_BYTE_SIZE = 512 * 1024; // 512 KB per D1 chunk (well below D1 2 MB row limit)

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

function logEvent(level, event, details = {}) {
  const entry = JSON.stringify({
    level,
    event,
    ts: new Date().toISOString(),
    ...details,
  });
  if (level === "error") console.error(entry);
  else console.log(entry);
}

function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex) {
  if (!hex || hex.length % 2 !== 0) return new Uint8Array(0);
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToBase64(bytes) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function sha256Bytes(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return new Uint8Array(digest);
}

async function pbkdf2Hex(password, saltHex) {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: fromHex(saltHex),
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return toHex(new Uint8Array(bits));
}

async function hashPassword(password) {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const saltHex = toHex(salt);
  const hashHex = await pbkdf2Hex(password, saltHex);
  return `pbkdf2$${saltHex}$${hashHex}`;
}

async function verifyPassword(password, env) {
  const stored = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'admin_password_hash'")
    .first()
    .catch(() => null);

  if (stored?.value && stored.value.startsWith("pbkdf2$")) {
    const [, saltHex, expectedHex] = stored.value.split("$");
    const actualHex = await pbkdf2Hex(password, saltHex);
    const a = fromHex(actualHex);
    const b = fromHex(expectedHex);
    return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
  }

  const secret = env.ADMIN_PASSWORD;
  if (!secret) return false;
  const a = await sha256Bytes(password);
  const b = await sha256Bytes(secret);
  return timingSafeEqual(a, b);
}

function getSigningSecret(env) {
  return env.SESSION_SECRET || env.ADMIN_PASSWORD || "";
}

async function signSessionToken(env) {
  const secret = getSigningSecret(env);
  if (!secret) throw new Error("Missing SESSION_SECRET or ADMIN_PASSWORD secret");
  const payload = JSON.stringify({
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    nonce: crypto.randomUUID(),
  });
  const payloadB64 = bytesToBase64(new TextEncoder().encode(payload));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payloadB64));
  return `${payloadB64}.${bytesToBase64(new Uint8Array(sig))}`;
}

async function verifySessionRequest(request, env) {
  const secret = getSigningSecret(env);
  if (!secret) return false;
  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(`${SESSION_COOKIE}=`));
  if (!match) return false;
  const token = decodeURIComponent(match.slice(SESSION_COOKIE.length + 1));
  const [payloadB64, sigB64] = token.split(".");
  if (!payloadB64 || !sigB64) return false;

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const expectedSig = new Uint8Array(
      await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payloadB64))
    );
    const actualSig = base64ToBytes(sigB64);
    if (expectedSig.length !== actualSig.length || !timingSafeEqual(expectedSig, actualSig)) {
      return false;
    }
    const payload = JSON.parse(new TextDecoder().decode(base64ToBytes(payloadB64)));
    return payload?.role === "admin" && Number(payload.exp) > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

function buildSessionCookie(request, value, maxAge) {
  const isHttps = new URL(request.url).protocol === "https:";
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(value)}`,
    `Path=/`,
    `HttpOnly`,
    `SameSite=Lax`,
    `Max-Age=${maxAge}`,
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

function parseSetRow(row) {
  let items = [];
  try {
    items = JSON.parse(row.items_json || "[]");
  } catch {
    items = [];
  }
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    tag: row.tag,
    image: row.image,
    items: Array.isArray(items) ? items : [],
    priceHint: row.price_hint || "",
    isActive: Boolean(row.is_active),
    sortOrder: Number(row.sort_order || 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function parseGalleryRow(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    image: row.image,
    caption: row.caption,
    isActive: Boolean(row.is_active),
    sortOrder: Number(row.sort_order || 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function handlePublicCatalog(env) {
  const [setsRes, galRes, brandRow] = await Promise.all([
    env.DB.prepare(
      "SELECT * FROM gift_sets WHERE is_active = 1 ORDER BY sort_order ASC, created_at ASC"
    ).all(),
    env.DB.prepare(
      "SELECT * FROM gallery_items WHERE is_active = 1 ORDER BY sort_order ASC, created_at ASC"
    ).all(),
    env.DB.prepare("SELECT value FROM site_settings WHERE key = 'brand'").first(),
  ]);

  let brand = null;
  if (brandRow?.value) {
    try {
      brand = JSON.parse(brandRow.value);
    } catch {
      brand = null;
    }
  }

  return json({
    sets: (setsRes.results || []).map(parseSetRow),
    gallery: (galRes.results || []).map(parseGalleryRow),
    brand,
  });
}

async function handleGetMedia(mediaId, request, env) {
  const file = await env.DB.prepare(
    "SELECT id, content_type, total_bytes, chunk_count FROM media_files WHERE id = ?"
  )
    .bind(mediaId)
    .first();

  if (!file) {
    return new Response("Not found", { status: 404 });
  }

  const etag = `"${file.id}"`;
  if (request.headers.get("If-None-Match") === etag) {
    return new Response(null, { status: 304, headers: { ETag: etag } });
  }

  const chunksRes = await env.DB.prepare(
    "SELECT data_base64 FROM media_chunks WHERE media_id = ? ORDER BY chunk_index ASC"
  )
    .bind(mediaId)
    .all();

  const chunks = (chunksRes.results || []).map((r) => base64ToBytes(r.data_base64));
  const merged = new Uint8Array(file.total_bytes);
  let offset = 0;
  for (const ch of chunks) {
    merged.set(ch, offset);
    offset += ch.length;
  }

  return new Response(merged, {
    status: 200,
    headers: {
      "Content-Type": file.content_type || "image/jpeg",
      "Content-Length": String(file.total_bytes),
      "Cache-Control": "public, max-age=31536000, immutable",
      ETag: etag,
    },
  });
}

async function handleMediaUpload(request, env) {
  const contentTypeHeader = request.headers.get("Content-Type") || "";
  let filename = "upload.jpg";
  let mimeType = "image/jpeg";
  let bytes;

  if (contentTypeHeader.includes("multipart/form-data")) {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || typeof file === "string") {
      return json({ error: "Missing file field" }, 400);
    }
    filename = file.name || "product-photo.jpg";
    mimeType = file.type || "image/jpeg";
    bytes = new Uint8Array(await file.arrayBuffer());
  } else {
    const body = await request.json().catch(() => null);
    if (!body?.dataBase64) {
      return json({ error: "Missing file payload" }, 400);
    }
    filename = body.filename || "product-photo.jpg";
    mimeType = body.contentType || "image/jpeg";
    const cleaned = String(body.dataBase64).replace(/^data:[^;]+;base64,/, "");
    bytes = base64ToBytes(cleaned);
  }

  if (!bytes || bytes.length === 0) {
    return json({ error: "Empty file" }, 400);
  }
  if (!mimeType.startsWith("image/")) {
    return json({ error: "Only image uploads are allowed" }, 400);
  }

  const mediaId = crypto.randomUUID();
  const now = new Date().toISOString();
  const totalChunks = Math.max(1, Math.ceil(bytes.length / CHUNK_BYTE_SIZE));

  const statements = [
    env.DB.prepare(
      "INSERT INTO media_files (id, filename, content_type, total_bytes, chunk_count, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).bind(mediaId, filename, mimeType, bytes.length, totalChunks, now),
  ];

  for (let i = 0; i < totalChunks; i++) {
    const slice = bytes.subarray(i * CHUNK_BYTE_SIZE, (i + 1) * CHUNK_BYTE_SIZE);
    statements.push(
      env.DB.prepare(
        "INSERT INTO media_chunks (media_id, chunk_index, data_base64) VALUES (?, ?, ?)"
      ).bind(mediaId, i, bytesToBase64(slice))
    );
  }

  await env.DB.batch(statements);
  logEvent("info", "media_uploaded", { mediaId, filename, bytes: bytes.length, totalChunks });

  return json({
    id: mediaId,
    filename,
    contentType: mimeType,
    totalBytes: bytes.length,
    url: `/api/media/${mediaId}`,
  });
}

async function handleAdminApi(request, url, env) {
  const path = url.pathname;
  const method = request.method;

  if (path === "/api/admin/session" && method === "GET") {
    const authenticated = await verifySessionRequest(request, env);
    return json({ authenticated });
  }

  if (path === "/api/admin/login" && method === "POST") {
    const body = await request.json().catch(() => null);
    const password = String(body?.password || "");
    if (!password) return json({ error: "Password is required" }, 400);

    const ok = await verifyPassword(password, env);
    if (!ok) {
      logEvent("info", "admin_login_failed");
      return json({ error: "Invalid password" }, 401);
    }

    const token = await signSessionToken(env);
    logEvent("info", "admin_login_success");
    return json(
      { authenticated: true },
      200,
      { "Set-Cookie": buildSessionCookie(request, token, SESSION_TTL_SECONDS) }
    );
  }

  if (path === "/api/admin/logout" && method === "POST") {
    return json(
      { authenticated: false },
      200,
      { "Set-Cookie": buildSessionCookie(request, "", 0) }
    );
  }

  // All routes below require authenticated admin session
  const authenticated = await verifySessionRequest(request, env);
  if (!authenticated) {
    return json({ error: "Unauthorized" }, 401);
  }

  if (path === "/api/admin/dashboard" && method === "GET") {
    const [setsRes, galRes, brandRow, mediaRes, dbSizeRow] = await Promise.all([
      env.DB.prepare("SELECT * FROM gift_sets ORDER BY sort_order ASC, created_at ASC").all(),
      env.DB.prepare("SELECT * FROM gallery_items ORDER BY sort_order ASC, created_at ASC").all(),
      env.DB.prepare("SELECT value FROM site_settings WHERE key = 'brand'").first(),
      env.DB.prepare(
        "SELECT id, filename, content_type, total_bytes, created_at FROM media_files ORDER BY created_at DESC"
      ).all(),
      env.DB.prepare("SELECT COALESCE(SUM(total_bytes), 0) AS total_media_bytes FROM media_files").first(),
    ]);

    let brand = null;
    if (brandRow?.value) {
      try {
        brand = JSON.parse(brandRow.value);
      } catch {
        brand = null;
      }
    }

    return json({
      sets: (setsRes.results || []).map(parseSetRow),
      gallery: (galRes.results || []).map(parseGalleryRow),
      brand,
      media: (mediaRes.results || []).map((m) => ({
        id: m.id,
        filename: m.filename,
        contentType: m.content_type,
        totalBytes: Number(m.total_bytes || 0),
        url: `/api/media/${m.id}`,
        createdAt: m.created_at,
      })),
      totalMediaBytes: Number(dbSizeRow?.total_media_bytes || 0),
    });
  }

  if (path === "/api/admin/password" && method === "POST") {
    const body = await request.json().catch(() => null);
    const newPassword = String(body?.newPassword || "").trim();
    if (newPassword.length < 6) {
      return json({ error: "New password must be at least 6 characters" }, 400);
    }
    const hashed = await hashPassword(newPassword);
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO site_settings (key, value, updated_at) VALUES ('admin_password_hash', ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at"
    )
      .bind(hashed, now)
      .run();
    logEvent("info", "admin_password_updated");
    return json({ ok: true });
  }

  if (path === "/api/admin/upload" && method === "POST") {
    return handleMediaUpload(request, env);
  }

  if (path.startsWith("/api/admin/media/") && method === "DELETE") {
    const mediaId = path.slice("/api/admin/media/".length);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM media_chunks WHERE media_id = ?").bind(mediaId),
      env.DB.prepare("DELETE FROM media_files WHERE id = ?").bind(mediaId),
    ]);
    return json({ ok: true });
  }

  if (path === "/api/admin/sets" && method === "POST") {
    const body = await request.json().catch(() => null);
    if (!body?.name || !body?.image) {
      return json({ error: "Set name and photo are required" }, 400);
    }
    const id = `set-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const maxOrder = await env.DB.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM gift_sets").first();
    const sortOrder = Number(body.sortOrder ?? Number(maxOrder?.m || 0) + 1);
    const items = Array.isArray(body.items) ? body.items : [];

    await env.DB.prepare(
      "INSERT INTO gift_sets (id, code, name, description, tag, image, items_json, price_hint, is_active, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )
      .bind(
        id,
        String(body.code || `SET ${String(sortOrder).padStart(2, "0")}`),
        String(body.name).trim(),
        String(body.description || "").trim(),
        String(body.tag || "Custom").trim(),
        String(body.image).trim(),
        JSON.stringify(items),
        String(body.priceHint || "").trim(),
        body.isActive === false ? 0 : 1,
        sortOrder,
        now,
        now
      )
      .run();

    const created = await env.DB.prepare("SELECT * FROM gift_sets WHERE id = ?").bind(id).first();
    return json({ set: parseSetRow(created) }, 201);
  }

  if (path.startsWith("/api/admin/sets/") && method === "PUT") {
    const id = path.slice("/api/admin/sets/".length);
    const body = await request.json().catch(() => null);
    if (!body?.name || !body?.image) {
      return json({ error: "Set name and photo are required" }, 400);
    }
    const now = new Date().toISOString();
    const items = Array.isArray(body.items) ? body.items : [];

    await env.DB.prepare(
      "UPDATE gift_sets SET code = ?, name = ?, description = ?, tag = ?, image = ?, items_json = ?, price_hint = ?, is_active = ?, sort_order = ?, updated_at = ? WHERE id = ?"
    )
      .bind(
        String(body.code || "SET").trim(),
        String(body.name).trim(),
        String(body.description || "").trim(),
        String(body.tag || "Custom").trim(),
        String(body.image).trim(),
        JSON.stringify(items),
        String(body.priceHint || "").trim(),
        body.isActive === false ? 0 : 1,
        Number(body.sortOrder || 0),
        now,
        id
      )
      .run();

    const updated = await env.DB.prepare("SELECT * FROM gift_sets WHERE id = ?").bind(id).first();
    if (!updated) return json({ error: "Not found" }, 404);
    return json({ set: parseSetRow(updated) });
  }

  if (path.startsWith("/api/admin/sets/") && method === "DELETE") {
    const id = path.slice("/api/admin/sets/".length);
    await env.DB.prepare("DELETE FROM gift_sets WHERE id = ?").bind(id).run();
    return json({ ok: true });
  }

  if (path === "/api/admin/gallery" && method === "POST") {
    const body = await request.json().catch(() => null);
    if (!body?.title || !body?.image) {
      return json({ error: "Product title and photo are required" }, 400);
    }
    const id = `gal-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const maxOrder = await env.DB.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM gallery_items").first();
    const sortOrder = Number(body.sortOrder ?? Number(maxOrder?.m || 0) + 1);

    await env.DB.prepare(
      "INSERT INTO gallery_items (id, title, category, image, caption, is_active, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )
      .bind(
        id,
        String(body.title).trim(),
        String(body.category || "Gift sets").trim(),
        String(body.image).trim(),
        String(body.caption || "").trim(),
        body.isActive === false ? 0 : 1,
        sortOrder,
        now,
        now
      )
      .run();

    const created = await env.DB.prepare("SELECT * FROM gallery_items WHERE id = ?").bind(id).first();
    return json({ item: parseGalleryRow(created) }, 201);
  }

  if (path.startsWith("/api/admin/gallery/") && method === "PUT") {
    const id = path.slice("/api/admin/gallery/".length);
    const body = await request.json().catch(() => null);
    if (!body?.title || !body?.image) {
      return json({ error: "Product title and photo are required" }, 400);
    }
    const now = new Date().toISOString();

    await env.DB.prepare(
      "UPDATE gallery_items SET title = ?, category = ?, image = ?, caption = ?, is_active = ?, sort_order = ?, updated_at = ? WHERE id = ?"
    )
      .bind(
        String(body.title).trim(),
        String(body.category || "Gift sets").trim(),
        String(body.image).trim(),
        String(body.caption || "").trim(),
        body.isActive === false ? 0 : 1,
        Number(body.sortOrder || 0),
        now,
        id
      )
      .run();

    const updated = await env.DB.prepare("SELECT * FROM gallery_items WHERE id = ?").bind(id).first();
    if (!updated) return json({ error: "Not found" }, 404);
    return json({ item: parseGalleryRow(updated) });
  }

  if (path.startsWith("/api/admin/gallery/") && method === "DELETE") {
    const id = path.slice("/api/admin/gallery/".length);
    await env.DB.prepare("DELETE FROM gallery_items WHERE id = ?").bind(id).run();
    return json({ ok: true });
  }

  if (path === "/api/admin/brand" && method === "PUT") {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return json({ error: "Invalid brand settings" }, 400);
    }
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO site_settings (key, value, updated_at) VALUES ('brand', ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at"
    )
      .bind(JSON.stringify(body), now)
      .run();
    logEvent("info", "brand_settings_updated");
    return json({ brand: body });
  }

  return json({ error: "Not found" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/api/health") {
        return json({ ok: true, service: "welmoxxession" });
      }
      if (url.pathname === "/api/catalog" && request.method === "GET") {
        return await handlePublicCatalog(env);
      }
      if (url.pathname.startsWith("/api/media/") && request.method === "GET") {
        const mediaId = url.pathname.slice("/api/media/".length);
        return await handleGetMedia(mediaId, request, env);
      }
      if (url.pathname.startsWith("/api/admin/")) {
        return await handleAdminApi(request, url, env);
      }
      if (url.pathname.startsWith("/api/")) {
        return json({ error: "API route not found" }, 404);
      }
      return env.ASSETS.fetch(request);
    } catch (err) {
      logEvent("error", "unhandled_worker_error", {
        path: url.pathname,
        method: request.method,
        message: err instanceof Error ? err.message : String(err),
      });
      return json({ error: "Internal server error" }, 500);
    }
  },
};
