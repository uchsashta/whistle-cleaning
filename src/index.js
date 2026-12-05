// Whistle Cleaning — Cloudflare Worker: serves the website (static assets) and the JSON API.
import { DEFAULT_CONFIG } from "./defaults.js";
import { estimate, normaliseInputs, toMin, toHHMM, SERVICES } from "../public/js/estimate.js";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
const bad = (msg, status = 400) => json({ error: msg }, status);

// ---------- config ----------
function merge(base, over) {
  if (Array.isArray(base) || Array.isArray(over)) return over === undefined ? base : over;
  if (base && typeof base === "object" && over && typeof over === "object") {
    const out = { ...base };
    for (const k of Object.keys(over)) out[k] = merge(base[k], over[k]);
    return out;
  }
  return over === undefined ? base : over;
}

async function getConfig(env) {
  const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'config'").first();
  if (!row) return structuredClone(DEFAULT_CONFIG);
  try {
    return merge(structuredClone(DEFAULT_CONFIG), JSON.parse(row.value));
  } catch {
    return structuredClone(DEFAULT_CONFIG);
  }
}

function validateConfig(c) {
  if (!c || typeof c !== "object") return "Config must be an object";
  if (!Array.isArray(c.tasks) || c.tasks.length === 0) return "There must be at least one task";
  const ids = new Set();
  for (const t of c.tasks) {
    if (!t.id || ids.has(t.id)) return `Task ids must be unique and not empty (${t.id || "empty"})`;
    ids.add(t.id);
    if (!Number.isFinite(Number(t.min)) || Number(t.min) < 0) return `Minutes for ${t.id} must be 0 or more`;
  }
  if (!/^\d{2}:\d{2}$/.test(c.booking?.open || "") || !/^\d{2}:\d{2}$/.test(c.booking?.close || ""))
    return "Opening hours must look like 07:00";
  if (toMin(c.booking.open) >= toMin(c.booking.close)) return "Closing time must be after opening time";
  return null;
}

// ---------- time helpers (Europe/Amsterdam) ----------
function amsterdamNow() {
  const s = new Date().toLocaleString("sv-SE", { timeZone: "Europe/Amsterdam" }); // "2026-12-05 17:07:00"
  const [d, t] = s.split(" ");
  return { date: d, minutes: toMin(t.slice(0, 5)) };
}
const daysBetween = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86400000);
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "") && !Number.isNaN(Date.parse(s + "T00:00:00Z"));

async function dayBookings(env, date) {
  const { results } = await env.DB.prepare(
    "SELECT start_min, end_min FROM bookings WHERE date = ? AND status != 'cancelled'"
  ).bind(date).all();
  return results || [];
}

function freeSlots(cfg, date, duration, busy) {
  const b = cfg.booking;
  const open = toMin(b.open), close = toMin(b.close);
  const step = Math.max(15, Number(b.stepMinutes) || 30);
  const teams = Math.max(1, Number(b.teams) || 1);
  const now = amsterdamNow();
  const ahead = daysBetween(now.date, date);
  if (ahead < 0 || ahead > (Number(b.maxDaysAhead) || 90)) return [];
  const earliestAbs = now.minutes + (Number(b.leadHours) || 0) * 60; // minutes from today 00:00
  const slots = [];
  for (let s = open; s + duration <= close; s += step) {
    if (ahead * 1440 + s < earliestAbs) continue;
    const e = s + duration;
    // capacity: at every moment the number of overlapping jobs must stay below `teams`
    const overlapping = busy.filter((x) => x.start_min < e && x.end_min > s);
    const checkpoints = [s, ...overlapping.map((x) => x.start_min).filter((t) => t > s && t < e)];
    const ok = checkpoints.every(
      (t) => overlapping.filter((y) => y.start_min <= t && y.end_min > t).length < teams
    );
    if (ok) slots.push(toHHMM(s));
  }
  return slots;
}

// ---------- public views ----------
function publicConfig(cfg) {
  const list = (svc) => cfg.tasks.filter((t) => t.in?.[svc]).map((t) => ({ id: t.id, area: t.area, en: t.en, nl: t.nl, unit: t.unit }));
  return {
    business: cfg.business,
    booking: { open: cfg.booking.open, close: cfg.booking.close, leadHours: cfg.booking.leadHours, maxDaysAhead: cfg.booking.maxDaysAhead },
    addons: (cfg.addons || []).map((a) => ({ key: a.key, en: a.en, nl: a.nl })),
    includes: Object.fromEntries(SERVICES.map((s) => [s, list(s)])),
    minHours: Object.fromEntries(SERVICES.map((s) => [s, cfg.services?.[s]?.minHours ?? 0])),
  };
}

function customerEstimate(e) {
  return {
    service: e.inputs.service,
    frequency: e.inputs.frequency,
    workHours: Math.round((e.billableMinutes / 60) * 10) / 10,
    cleaners: e.cleaners,
    onSiteMinutes: e.onSiteMinutes,
    price: e.price,
    addonsApplied: e.addonsApplied,
  };
}

// ---------- admin auth ----------
async function sha256(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function isAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const h = request.headers.get("authorization") || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!token) return false;
  const [a, b] = await Promise.all([sha256(token), sha256(env.ADMIN_PASSWORD)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const clean = (v, max = 300) => (v === undefined || v === null ? null : String(v).trim().slice(0, max) || null);
const newRef = () => "WC-" + crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();

// ---------- API ----------
async function api(request, env, url) {
  const path = url.pathname.replace(/\/+$/, "");
  const method = request.method;
  const body = method === "GET" || method === "DELETE" ? null : await request.json().catch(() => ({}));

  // public
  if (path === "/api/public-config" && method === "GET") return json(publicConfig(await getConfig(env)));

  if (path === "/api/estimate" && method === "POST") {
    const cfg = await getConfig(env);
    return json(customerEstimate(estimate(cfg, body.inputs || {})));
  }

  if (path === "/api/availability" && method === "POST") {
    if (!isDate(body.date)) return bad("Invalid date");
    const cfg = await getConfig(env);
    const e = estimate(cfg, body.inputs || {});
    const slots = freeSlots(cfg, body.date, e.onSiteMinutes, await dayBookings(env, body.date));
    return json({ date: body.date, onSiteMinutes: e.onSiteMinutes, slots });
  }

  if (path === "/api/bookings" && method === "POST") {
    if (body.website) return json({ ok: true, ref: newRef() }); // honeypot: bots fill the hidden field
    const c = body.customer || {};
    const name = clean(c.name, 120), email = clean(c.email, 160), phone = clean(c.phone, 40);
    const address = clean(c.address, 200), postcode = clean(c.postcode, 12);
    if (!name || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !phone || !address || !postcode)
      return bad("Please fill in name, email, phone, address and postcode");
    if (!body.consent) return bad("Consent is required");
    if (!isDate(body.date) || !/^\d{2}:\d{2}$/.test(body.time || "")) return bad("Invalid date or time");
    const cfg = await getConfig(env);
    const e = estimate(cfg, body.inputs || {});
    const start = toMin(body.time);
    const slots = freeSlots(cfg, body.date, e.onSiteMinutes, await dayBookings(env, body.date));
    if (!slots.includes(body.time)) return bad("This time is no longer available. Please pick another.", 409);
    const id = crypto.randomUUID(), ref = newRef();
    await env.DB.prepare(
      `INSERT INTO bookings (id, ref, created_at, date, start_min, end_min, kind, status, service, frequency, inputs, minutes, cleaners, price_cents, name, email, phone, address, postcode, notes, lang)
       VALUES (?,?,?,?,?,?,'online','pending',?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).bind(
      id, ref, new Date().toISOString(), body.date, start, start + e.onSiteMinutes,
      e.inputs.service, e.inputs.frequency, JSON.stringify(e.inputs), e.billableMinutes, e.cleaners,
      e.price === null ? null : e.price * 100, name, email, phone, address, postcode, clean(c.notes, 1000),
      body.lang === "nl" ? "nl" : "en"
    ).run();
    return json({ ok: true, ref, date: body.date, time: body.time, estimate: customerEstimate(e) });
  }

  // admin
  if (path.startsWith("/api/admin")) {
    if (!(await isAdmin(request, env))) return bad("Not authorised", 401);

    if (path === "/api/admin/login" && method === "POST") return json({ ok: true });

    if (path === "/api/admin/config" && method === "GET") return json(await getConfig(env));
    if (path === "/api/admin/config" && method === "PUT") {
      const err = validateConfig(body);
      if (err) return bad(err);
      await env.DB.prepare(
        "INSERT INTO settings (key, value, updated_at) VALUES ('config', ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at"
      ).bind(JSON.stringify(body), new Date().toISOString()).run();
      return json({ ok: true });
    }
    if (path === "/api/admin/config/defaults" && method === "GET") return json(DEFAULT_CONFIG);

    if (path === "/api/admin/bookings" && method === "GET") {
      const from = url.searchParams.get("from") || amsterdamNow().date;
      const to = url.searchParams.get("to") || "9999-12-31";
      const { results } = await env.DB.prepare(
        "SELECT * FROM bookings WHERE date >= ? AND date <= ? ORDER BY date, start_min"
      ).bind(from, to).all();
      return json({ bookings: results || [] });
    }

    if (path === "/api/admin/bookings" && method === "POST") {
      // manual booking (phone/WhatsApp) or a blocked period (day off, travel, private)
      if (!isDate(body.date) || !/^\d{2}:\d{2}$/.test(body.start || "") || !/^\d{2}:\d{2}$/.test(body.end || ""))
        return bad("Date, start and end are required");
      const s = toMin(body.start), e = toMin(body.end);
      if (e <= s) return bad("End must be after start");
      const kind = body.kind === "block" ? "block" : "manual";
      const id = crypto.randomUUID(), ref = kind === "block" ? "BLOCK" : newRef();
      const service = SERVICES.includes(body.service) ? body.service : null;
      await env.DB.prepare(
        `INSERT INTO bookings (id, ref, created_at, date, start_min, end_min, kind, status, service, price_cents, name, email, phone, address, postcode, notes, lang)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
      ).bind(
        id, ref, new Date().toISOString(), body.date, s, e, kind, kind === "block" ? "confirmed" : "confirmed",
        service, Number.isFinite(Number(body.price)) && body.price !== "" && body.price !== null ? Math.round(Number(body.price) * 100) : null,
        clean(body.name, 120), clean(body.email, 160), clean(body.phone, 40), clean(body.address, 200),
        clean(body.postcode, 12), clean(body.notes, 1000), "en"
      ).run();
      return json({ ok: true, id, ref });
    }

    const m = path.match(/^\/api\/admin\/bookings\/([0-9a-f-]{36})$/);
    if (m && method === "PATCH") {
      const allowed = ["pending", "confirmed", "done", "cancelled"];
      if (body.status && !allowed.includes(body.status)) return bad("Unknown status");
      await env.DB.prepare("UPDATE bookings SET status = COALESCE(?, status), notes = COALESCE(?, notes) WHERE id = ?")
        .bind(body.status || null, body.notes === undefined ? null : clean(body.notes, 1000), m[1]).run();
      return json({ ok: true });
    }
    if (m && method === "DELETE") {
      await env.DB.prepare("DELETE FROM bookings WHERE id = ?").bind(m[1]).run();
      return json({ ok: true });
    }
    return bad("Not found", 404);
  }

  return bad("Not found", 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try {
        return await api(request, env, url);
      } catch (err) {
        console.error(err);
        return bad("Something went wrong. Please try again.", 500);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
