// Shared estimate engine: used by the website (browser) and by the Worker (to re-check bookings).
// All numbers come from the config, which the admin can edit.

export const SERVICES = ["regular", "deep", "move", "move_furnished"];
export const FREQUENCIES = ["oneoff", "weekly", "biweekly", "fourweekly"];
export const UNITS = ["job", "kitchen", "bathroom", "toilet", "bedroom", "living", "home", "flight", "window", "balcony", "storage", "floor50"];

const num = (v, d = 0) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : d;
};
const yes = (v) => v === true || v === "yes" || v === "true" || v === 1 || v === "1";

function normaliseInputs(raw = {}) {
  const service = SERVICES.includes(raw.service) ? raw.service : "regular";
  return {
    service,
    frequency: service === "regular" && FREQUENCIES.includes(raw.frequency) ? raw.frequency : "oneoff",
    studio: yes(raw.studio),
    bedrooms: Math.min(num(raw.bedrooms, 1), 20),
    bathrooms: Math.min(num(raw.bathrooms, 1), 20),
    toilets: Math.min(num(raw.toilets, 0), 20),
    living: Math.min(num(raw.living, 1), 20),
    kitchens: Math.min(num(raw.kitchens, 1), 10),
    m2: Math.min(num(raw.m2, 50), 2000),
    windows: Math.min(num(raw.windows, 0), 200),
    balcony: yes(raw.balcony),
    storage: yes(raw.storage),
    stairs: Math.min(num(raw.stairs, 0), 20),
    condition: ["normal", "dirty", "very_dirty"].includes(raw.condition) ? raw.condition : "normal",
    pets: yes(raw.pets),
    addons: Array.isArray(raw.addons) ? raw.addons.map(String).slice(0, 30) : [],
  };
}

function unitQuantities(cfg, i) {
  const p = cfg.params || {};
  const sf = num(p.studioFactor, 0.7);
  return {
    job: 1,
    kitchen: i.kitchens,
    bathroom: i.bathrooms,
    toilet: i.toilets,
    bedroom: i.studio ? sf : i.bedrooms,
    living: i.studio ? sf : i.living,
    home: 1,
    flight: i.stairs,
    window: i.windows,
    balcony: i.balcony ? 1 : 0,
    storage: i.storage ? 1 : 0,
    floor50: i.m2 / num(p.floorBaseM2, 50 ) || 0,
  };
}

// Today's date in Amsterdam as YYYY-MM-DD (works in the browser and in the Worker).
export const amsterdamToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(new Date());

// A time-limited discount on all services (e.g. Christmas), set in Studio: { pct, from, until } (dates inclusive).
// Returns { pct, until } while it runs, else null.
export function promoFor(cfg, today = amsterdamToday()) {
  const p = (cfg && cfg.promo) || {};
  const pct = Math.min(num(p.pct, 0), 100);
  if (!pct) return null;
  if (p.from && today < p.from) return null;
  if (p.until && today > p.until) return null;
  return { pct, until: p.until || "" };
}

export function rateFor(cfg, service) {
  const r = ((cfg.services || {})[service] || {}).rate;
  const n = Number(r);
  return r === null || r === "" || r === undefined || !Number.isFinite(n) || n <= 0 ? null : n;
}

export function estimate(cfg, rawInputs) {
  const i = normaliseInputs(rawInputs);
  const q = unitQuantities(cfg, i);
  const p = cfg.params || {};
  const tasks = cfg.tasks || [];
  const byId = Object.fromEntries(tasks.map((t) => [t.id, t]));

  let base = 0;
  const included = [];
  for (const t of tasks) {
    if (!t.in || !t.in[i.service]) continue;
    const qty = q[t.unit] ?? 0;
    const m = num(t.min) * qty;
    if (m > 0) included.push(t.id);
    base += m;
  }

  let addonMinutes = 0;
  const addonsApplied = [];
  for (const a of cfg.addons || []) {
    if (!i.addons.includes(a.key)) continue;
    const t = byId[a.taskId];
    if (!t || (t.in && t.in[i.service])) continue; // already part of this service
    const m = num(t.min) * (q[a.per] ?? 1);
    addonMinutes += m;
    addonsApplied.push(a.key);
  }

  const cond = num((p.condition || {})[i.condition], 1) || 1;
  const pet = i.pets ? num(p.petFactor, 1.1) || 1 : 1;
  const workMinutes = Math.round((base + addonMinutes) * cond * pet);

  const svc = (cfg.services || {})[i.service] || {};
  const minMinutes = num(svc.minHours, 0) * 60;
  const billableMinutes = Math.max(workMinutes, minMinutes);

  const cleaners = Math.max(1, Math.round(num(svc.cleaners, 1)));
  const eff = cleaners > 1 ? num(p.teamEfficiency, 0.9) || 0.9 : 1;
  const step = Math.max(5, num(p.roundToMinutes, 30));
  const onSiteMinutes = Math.ceil(billableMinutes / (cleaners * eff) / step) * step;

  // Rates are excl. VAT; customers always see prices incl. VAT.
  const rate = rateFor(cfg, i.service);
  const vatRate = Number.isFinite(Number(p.vatRate)) ? Number(p.vatRate) : 0.09;
  const r2 = (n) => Math.round(n * 100) / 100;
  // regular cleaning on a schedule gets a discount (percent per frequency, set in Studio)
  const discountPct = i.service === "regular" ? Math.min(num((cfg.discounts || {})[i.frequency], 0), 100) : 0;
  const fullExcl = rate === null ? null : r2((billableMinutes / 60) * rate);
  const discountExcl = fullExcl === null ? null : r2(fullExcl * discountPct / 100);
  // then the time-limited discount on all services (e.g. Christmas), on what is left
  const promo = promoFor(cfg);
  const promoPct = promo ? promo.pct : 0;
  const promoExcl = fullExcl === null ? null : r2((fullExcl - discountExcl) * promoPct / 100);
  const priceExcl = fullExcl === null ? null : r2(fullExcl - discountExcl - promoExcl);
  const vat = priceExcl === null ? null : r2(priceExcl * vatRate);
  const price = priceExcl === null ? null : r2(priceExcl + vat);

  return {
    inputs: i,
    baseMinutes: Math.round(base),
    addonMinutes: Math.round(addonMinutes),
    addonsApplied,
    factor: { condition: cond, pets: pet },
    workMinutes,
    billableMinutes,
    cleaners,
    onSiteMinutes,
    rate, // € per hour excl. VAT
    vatRate,
    discountPct,
    discountExcl,
    promoPct, // time-limited discount on all services, percent (0 when none runs)
    promoExcl,
    promoUntil: promo ? promo.until : "",
    priceExcl,
    vat,
    price, // euros incl. VAT, or null when the admin has not set a rate yet
    included,
  };
}

// Small helpers shared by site and worker
export const toMin = (hhmm) => {
  const [h, m] = String(hhmm || "0:0").split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};
export const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
