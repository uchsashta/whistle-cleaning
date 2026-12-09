// Whistle Cleaning — Cloudflare Worker: serves the website (static assets) and the JSON API.
import { DEFAULT_CONFIG } from "./defaults.js";
import { renderPage } from "./render.js";
import { contentPage, sitemapXML } from "./layout.js";
import { CONTENT } from "./content.js";
import { routeForPath } from "../public/js/routes.js";
import { calendar } from "../public/js/ics.js";
import { estimate, rateFor, toMin, toHHMM, SERVICES } from "../public/js/estimate.js";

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
  if (toMin(c.booking.open) >= toMin(c.booking.close)) return "Last start time must be after opening time";
  if (c.booking.latestEnd && !/^\d{2}:\d{2}$/.test(c.booking.latestEnd)) return "Latest finish must look like 22:30";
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
    "SELECT start_min, end_min, kind, cleaners FROM bookings WHERE date = ? AND status != 'cancelled'"
  ).bind(date).all();
  return results || [];
}

function freeSlots(cfg, date, duration, busy, need = 1) {
  const b = cfg.booking;
  // close = last possible start; latestEnd = every job must be finished by then (after splitting over cleaners)
  const open = toMin(b.open), lastStart = toMin(b.close), latestEnd = toMin(b.latestEnd || b.close);
  const step = Math.max(15, Number(b.stepMinutes) || 30);
  const staff = Math.max(1, Number(b.staff) || 1); // cleaners in the team
  const uses = (x) => (x.kind === "block" ? staff : Math.max(1, Number(x.cleaners) || 1)); // a block takes everyone
  const now = amsterdamNow();
  const ahead = daysBetween(now.date, date);
  if (ahead < 0 || ahead > (Number(b.maxDaysAhead) || 90)) return [];
  const earliestAbs = now.minutes + (Number(b.leadHours) || 0) * 60; // minutes from today 00:00
  const slots = [];
  for (let s = open; s <= lastStart && s + duration <= latestEnd; s += step) {
    if (ahead * 1440 + s < earliestAbs) continue;
    const e = s + duration;
    // capacity: at every moment, cleaners busy on other jobs plus this job's cleaners must fit in the team
    const overlapping = busy.filter((x) => x.start_min < e && x.end_min > s);
    const checkpoints = [s, ...overlapping.map((x) => x.start_min).filter((t) => t > s && t < e)];
    const ok = checkpoints.every(
      (t) => overlapping.filter((y) => y.start_min <= t && y.end_min > t).reduce((n, y) => n + uses(y), 0) + need <= staff
    );
    if (ok) slots.push(toHHMM(s));
  }
  return slots;
}

// Start times the job could fit in on an empty day (taken ones are shown crossed out).
function allSlots(cfg, duration) {
  const b = cfg.booking;
  const lastStart = toMin(b.close), latestEnd = toMin(b.latestEnd || b.close);
  const step = Math.max(15, Number(b.stepMinutes) || 30);
  const out = [];
  for (let s = toMin(b.open); s <= lastStart && s + duration <= latestEnd; s += step) out.push(toHHMM(s));
  return out;
}

// ---------- public views ----------
// Only what the public pages use.
function publicConfig(cfg, photos) {
  const b = cfg.business || {};
  return {
    business: { phone: b.phone, email: b.email, kvk: b.kvk, vat: b.vat, address: b.address },
    booking: { latestEnd: cfg.booking.latestEnd || cfg.booking.close, leadHours: cfg.booking.leadHours, maxDaysAhead: cfg.booking.maxDaysAhead },
    rate: rateFor(cfg, "regular") ?? rateFor(cfg, "deep"),
    addons: (cfg.addons || []).map((a) => ({ key: a.key, taskId: a.taskId, en: a.en, nl: a.nl })),
    included: Object.fromEntries(SERVICES.map((s) => [s, cfg.tasks.filter((t) => t.in?.[s]).map((t) => t.id)])),
    minHours: Object.fromEntries(SERVICES.map((s) => [s, cfg.services?.[s]?.minHours ?? 0])),
    photos,
  };
}

function customerEstimate(e) {
  return {
    workHours: Math.round((e.billableMinutes / 60) * 10) / 10,
    cleaners: e.cleaners,
    onSiteMinutes: e.onSiteMinutes,
    priceExcl: e.priceExcl,
    discountPct: e.discountPct,
    discountExcl: e.discountExcl,
    vat: e.vat,
    vatRate: e.vatRate,
    price: e.price,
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

// ---------- estimate token: a booking is only accepted for an estimate the customer has seen ----------
async function hmac(env, text) {
  const secret = env.ESTIMATE_SECRET || env.ADMIN_PASSWORD || "whistle-cleaning";
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(text));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const tokenText = (e) => JSON.stringify([e.inputs, e.price, e.onSiteMinutes]);

// ---------- photos (uploaded in Studio, stored in D1) ----------
export const PHOTO_SLOTS = ["hero", "why", "regular", "deep", "move",
  "ba-regular-before", "ba-regular-after", "ba-deep-before", "ba-deep-after", "ba-move-before", "ba-move-after"];
async function photoVersions(env) {
  try {
    const { results } = await env.DB.prepare("SELECT slot, updated_at FROM photos").all();
    return Object.fromEntries((results || []).map((r) => [r.slot, Date.parse(r.updated_at) || 1]));
  } catch {
    return {}; // table not created yet
  }
}

// ---------- address lookup (PDOK Locatieserver, official Dutch address register) ----------
async function lookupAddress(postcode, number, addition) {
  const pc = String(postcode || "").replace(/\s/g, "").toUpperCase();
  const nr = String(number || "").trim();
  if (!/^[1-9][0-9]{3}[A-Z]{2}$/.test(pc) || !/^[0-9]{1,5}$/.test(nr)) return { found: false, invalid: true };
  const q = `postcode:${pc} and huisnummer:${nr}`;
  const u = "https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?fq=type:adres&rows=20&fl=straatnaam,woonplaatsnaam,huisnummer,huisletter,huisnummertoevoeging,postcode&q=" + encodeURIComponent(q);
  let docs = [];
  try {
    const res = await fetch(u, { cf: { cacheTtl: 86400, cacheEverything: true } });
    if (!res.ok) return { found: false, error: true };
    docs = (await res.json())?.response?.docs || [];
  } catch {
    return { found: false, error: true }; // lookup service unreachable: customer types the address
  }
  if (!docs.length) return { found: false };
  const add = String(addition || "").trim().toUpperCase().replace(/^-/, "");
  const suffix = (d) => ((d.huisletter || "") + (d.huisnummertoevoeging ? (d.huisletter ? "-" : "") + d.huisnummertoevoeging : "")).toUpperCase();
  const d = docs.find((x) => suffix(x).replace(/-/g, "") === add.replace(/-/g, "")) || docs[0];
  return { found: true, street: d.straatnaam, city: d.woonplaatsnaam, postcode: pc.slice(0, 4) + " " + pc.slice(4), number: nr, addition: add || suffix(d) || "" };
}

const clean = (v, max = 300) => (v === undefined || v === null ? null : String(v).trim().slice(0, max) || null);
const newRef = () => "WC-" + crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();

// ---------- visitors: counted without cookies ----------
// Each visitor gets a code made from the day, their IP address and browser, run through a one-way hash with a secret.
// The code changes every day and the IP address itself is never stored, so people cannot be followed across days.
const amsDay = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(d);
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|headless|lighthouse|monitor|curl|wget|python|node-fetch/i;
const VISITS_TABLE = "CREATE TABLE IF NOT EXISTS visits (day TEXT NOT NULL, vid TEXT NOT NULL, path TEXT NOT NULL, ref TEXT, lang TEXT, ts INTEGER NOT NULL)";
async function countVisit(request, env, body) {
  const ua = request.headers.get("user-agent") || "";
  if (!ua || BOT.test(ua)) return;
  const day = amsDay();
  const ip = request.headers.get("cf-connecting-ip") || "";
  const vid = (await hmac(env, `visit|${day}|${ip}|${ua}`)).slice(0, 16);
  const path = clean(body.path, 200) || "/";
  let ref = null;
  try { const h = new URL(body.ref).hostname.replace(/^www\./, ""); if (h && !h.endsWith("whistlesolutions.nl")) ref = h; } catch {}
  const row = [day, vid, path, ref, body.lang === "en" ? "en" : "nl", Date.now()];
  const insert = () => env.DB.prepare("INSERT INTO visits (day, vid, path, ref, lang, ts) VALUES (?, ?, ?, ?, ?, ?)").bind(...row).run();
  try { await insert(); } catch { await env.DB.prepare(VISITS_TABLE).run(); await insert(); }
}
async function visitStats(env, days) {
  const from = amsDay(new Date(Date.now() - (days - 1) * 864e5));
  const q = (sql) => env.DB.prepare(sql).bind(from).all().then((r) => r.results);
  try {
    const [perDay, pages, refs] = await Promise.all([
      q("SELECT day, COUNT(DISTINCT vid) AS visitors, COUNT(*) AS views FROM visits WHERE day >= ? GROUP BY day ORDER BY day"),
      q("SELECT path, COUNT(DISTINCT day || vid) AS visitors FROM visits WHERE day >= ? GROUP BY path ORDER BY visitors DESC LIMIT 15"),
      q("SELECT ref, COUNT(DISTINCT day || vid) AS visitors FROM visits WHERE day >= ? AND ref IS NOT NULL GROUP BY ref ORDER BY visitors DESC LIMIT 10"),
    ]);
    return { today: amsDay(), from, perDay, pages, refs };
  } catch {
    return { today: amsDay(), from, perDay: [], pages: [], refs: [] }; // nothing counted yet
  }
}

// ---------- API ----------
async function api(request, env, url) {
  const path = url.pathname.replace(/\/+$/, "");
  const method = request.method;
  const isUpload = path.startsWith("/api/admin/photos/");
  const body = method === "GET" || method === "DELETE" || isUpload ? {} : await request.json().catch(() => ({}));

  // public
  // calendar feed with all bookings, for the owner's phone calendar (the secret address is shown in Studio)
  const cal = path.match(/^\/api\/calendar\/([a-f0-9]{32})\.ics$/);
  if (cal && method === "GET") {
    if (cal[1] !== (await hmac(env, "calendar-feed")).slice(0, 32)) return bad("Not found", 404);
    const since = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
    const { results } = await env.DB.prepare("SELECT * FROM bookings WHERE date >= ? AND status != 'cancelled' ORDER BY date, start_min").bind(since).all();
    return new Response(calendar(results || []), { headers: { "content-type": "text/calendar; charset=utf-8", "cache-control": "no-store" } });
  }
  if (path === "/api/hit" && method === "POST") {
    await countVisit(request, env, body).catch((e) => console.error(e));
    return new Response(null, { status: 204 });
  }
  if (path === "/api/public-config" && method === "GET") return json(publicConfig(await getConfig(env), await photoVersions(env)));

  if (path === "/api/address" && method === "GET") {
    const p = url.searchParams;
    return json(await lookupAddress(p.get("postcode"), p.get("number"), p.get("addition")));
  }

  if (path === "/api/estimate" && method === "POST") {
    const cfg = await getConfig(env);
    const e = estimate(cfg, body.inputs || {});
    return json({ ...customerEstimate(e), token: await hmac(env, tokenText(e)) });
  }

  if (path === "/api/availability" && method === "POST") {
    if (!isDate(body.date)) return bad("Invalid date");
    const cfg = await getConfig(env);
    const e = estimate(cfg, body.inputs || {});
    const slots = freeSlots(cfg, body.date, e.onSiteMinutes, await dayBookings(env, body.date), e.cleaners);
    return json({ slots, all: allSlots(cfg, e.onSiteMinutes) });
  }

  if (path === "/api/bookings" && method === "POST") {
    if (body.website) return json({ ok: true, ref: newRef() }); // honeypot: bots fill the hidden field
    const c = body.customer || {};
    const name = clean(c.name, 120), email = clean(c.email, 160), phone = clean(c.phone, 40);
    const address = clean(c.address, 200), postcode = clean(c.postcode, 12);
    if (name.length < 2 || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || phone.replace(/\D/g, "").length < 9 || !address || !/^[1-9][0-9]{3}\s?[A-Za-z]{2}$/.test(postcode))
      return bad("Please fill in name, email, phone, address and postcode");
    if (!body.consent) return bad("Consent is required");
    if (!isDate(body.date) || !/^\d{2}:\d{2}$/.test(body.time || "")) return bad("Invalid date or time");
    const cfg = await getConfig(env);
    const e = estimate(cfg, body.inputs || {});
    // No booking without the estimate the customer was shown (prices may have changed since).
    if (!body.token || body.token !== (await hmac(env, tokenText(e))))
      return bad("Please see your estimate again before booking.", 428);
    const start = toMin(body.time);
    const slots = freeSlots(cfg, body.date, e.onSiteMinutes, await dayBookings(env, body.date), e.cleaners);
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
    return json({ ok: true, ref });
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
    if (path === "/api/admin/calendar-feed" && method === "GET") return json({ url: `${url.origin}/api/calendar/${(await hmac(env, "calendar-feed")).slice(0, 32)}.ics` });
    if (path === "/api/admin/visits" && method === "GET") return json(await visitStats(env, Math.min(Math.max(Number(url.searchParams.get("days")) || 30, 1), 365)));

    if (path === "/api/admin/photos" && method === "GET") return json({ slots: PHOTO_SLOTS, photos: await photoVersions(env) });
    const ph = path.match(/^\/api\/admin\/photos\/([a-z-]+)$/);
    if (ph && PHOTO_SLOTS.includes(ph[1]) && method === "PUT") {
      const type = request.headers.get("content-type") || "";
      if (!/^image\/(jpeg|png|webp)$/.test(type)) return bad("Upload a JPG, PNG or WebP image");
      const buf = await request.arrayBuffer();
      if (buf.byteLength > 1800000) return bad("Image is too large (max 1.8 MB after resizing)");
      // the photos table is created on the first upload
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS photos (slot TEXT PRIMARY KEY, mime TEXT NOT NULL, data BLOB NOT NULL, updated_at TEXT NOT NULL)").run();
      await env.DB.prepare("INSERT INTO photos (slot, mime, data, updated_at) VALUES (?,?,?,?) ON CONFLICT(slot) DO UPDATE SET mime = excluded.mime, data = excluded.data, updated_at = excluded.updated_at")
        .bind(ph[1], type, buf, new Date().toISOString()).run();
      return json({ ok: true });
    }
    if (ph && PHOTO_SLOTS.includes(ph[1]) && method === "DELETE") {
      if (!Object.keys(await photoVersions(env)).length) return json({ ok: true });
      await env.DB.prepare("DELETE FROM photos WHERE slot = ?").bind(ph[1]).run();
      return json({ ok: true });
    }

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
        id, ref, new Date().toISOString(), body.date, s, e, kind, "confirmed",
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
    const pm = url.pathname.match(/^\/photo\/([a-z-]+)$/);
    if (pm && PHOTO_SLOTS.includes(pm[1])) {
      try {
        const row = await env.DB.prepare("SELECT mime, data FROM photos WHERE slot = ?").bind(pm[1]).first();
        if (row) return new Response(row.data instanceof ArrayBuffer ? row.data : new Uint8Array(row.data), { headers: { "content-type": row.mime, "cache-control": "public, max-age=86400" } });
      } catch {}
      // fall back to the built-in photo, if any
      const def = await env.ASSETS.fetch(new Request(new URL(`/img/${pm[1]}.jpg`, url)));
      if (def.ok) return def;
      return new Response("Not found", { status: 404 });
    }
    if (url.pathname === "/sitemap.xml") {
      return new Response(sitemapXML(), { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
    }
    // one address per page: no trailing slash
    if (url.pathname.length > 1 && url.pathname.endsWith("/") && routeForPath(url.pathname)) {
      return Response.redirect(new URL(url.pathname.replace(/\/+$/, "") + url.search, url), 301);
    }
    const hit = routeForPath(url.pathname);
    const cfgFor = async () => {
      const cfg = await getConfig(env);
      return {
        cfg,
        opts: {
          business: cfg.business, photos: await photoVersions(env),
          rate: rateFor(cfg, "regular") ?? rateFor(cfg, "deep"),
          minHours: Object.fromEntries(SERVICES.map((x) => [x, cfg.services?.[x]?.minHours ?? 0])),
          lang: hit?.lang || "nl", route: hit?.route || null,
        },
      };
    };
    // service, area and tips pages are built from src/content.js
    if (hit && CONTENT[hit.route.id]) {
      const { cfg, opts } = await cfgFor();
      const html = contentPage(hit.route.id, hit.lang, { cfg, business: cfg.business, photos: opts.photos });
      return renderPage(new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } }), opts);
    }
    // English address of a static page: send the Dutch file, written out in English
    const res = hit && hit.lang === "en"
      ? await env.ASSETS.fetch(new Request(new URL(hit.route.nl, url), request))
      : await env.ASSETS.fetch(request);
    // pages are sent fully written out, so search engines read the text without running scripts
    if (!(res.headers.get("content-type") || "").includes("text/html") || url.pathname.startsWith("/admin")) return res;
    try {
      const { opts } = await cfgFor();
      return renderPage(res, opts);
    } catch (err) {
      console.error(err);
      return res;
    }
  },
};
