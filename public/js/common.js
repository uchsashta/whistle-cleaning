// Shared by every public page: language (Dutch by default), text, header/footer details, small helpers.
import { TEXT } from "./text.js";
import { localize } from "./routes.js";

// Pages with their own English address set the language (html data-lang); other pages use the last choice.
const fixed = document.documentElement.dataset.lang;
const store = (l) => { try { localStorage.setItem("wc-lang", l); } catch {} };
export let lang = fixed || (() => {
  try { return localStorage.getItem("wc-lang") === "en" ? "en" : "nl"; } catch { return "nl"; }
})();
if (fixed) store(fixed);
const listeners = [];
export const onLang = (fn) => listeners.push(fn);

export function T(key, vars = {}) {
  const row = TEXT[key];
  let s = row ? row[lang === "en" ? 1 : 0] : key;
  for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
  return s;
}

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const euro = (n) => new Intl.NumberFormat(lang === "en" ? "en-IE" : "nl-NL", { style: "currency", currency: "EUR" }).format(n);
// "€25", "€22,50" (Dutch) / "€22.50" (English)
export const rateText = (n) => "€" + (n % 1 ? Number(n).toFixed(2) : String(n)).replace(".", lang === "en" ? "." : ",");
export const pctText = (n) => String(n).replace(".", lang === "en" ? "." : ",");
// "2026-12-24" → "24 december" / "24 December"
export const dayMonth = (ymd) => /^\d{4}-\d{2}-\d{2}$/.test(ymd || "")
  ? new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "nl-NL", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(ymd + "T12:00:00Z"))
  : "";
// "10% kerstkorting op alle diensten t/m 24 december" (promo from the public config or an estimate)
export const promoLine = (promo) => T("promo.badge", { pct: pctText(promo.pct) }) + (promo.until ? " " + T("promo.until", { date: dayMonth(promo.until) }) : "");
export const hours = (min) => T("hours", { h: Math.floor(min / 60), m: String(Math.round(min) % 60).padStart(2, "0") });

export async function api(path, body) {
  const res = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {});
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Request failed"), { status: res.status });
  return data;
}

let cfgPromise = null;
export const config = () => (cfgPromise ||= api("/api/public-config").catch(() => null));

// photo url: a photo uploaded in Studio, else the built-in one
export const photo = (slot, cfg) => `/photo/${slot}${cfg?.photos?.[slot] ? "?v=" + cfg.photos[slot] : ""}`;

function applyText() {
  document.documentElement.lang = lang;
  $$("[data-t]").forEach((el) => { el.textContent = T(el.dataset.t, el.dataset.v ? JSON.parse(el.dataset.v) : {}); });
  $$("[data-t-aria]").forEach((el) => el.setAttribute("aria-label", T(el.dataset.tAria)));
  if (document.body.dataset.title) document.title = T(document.body.dataset.title);
  // links go to the page in the same language
  $$("a[href^='/']:not([data-lang-toggle])").forEach((a) => a.setAttribute("href", localize(a.getAttribute("href"), lang)));
  // the language button shows the other language
  $$("[data-lang-toggle]").forEach((b) => { b.textContent = lang === "en" ? "NL" : "EN"; b.setAttribute("aria-label", T("lang.to")); });
}

function setLang(l) {
  lang = l === "en" ? "en" : "nl";
  store(lang);
  applyText();
  listeners.forEach((fn) => fn(lang));
}

async function fillBusiness() {
  const cfg = await config();
  const b = cfg?.business;
  if (!b) return;
  const tel = (b.phone || "").replace(/\s/g, "");
  $$("[data-phone]").forEach((a) => {
    if (!b.phone) { a.hidden = true; return; }
    if (a.tagName === "A") a.href = "tel:" + (tel.startsWith("0") ? "+31" + tel.slice(1) : tel);
    a.dataset.v = JSON.stringify({ phone: b.phone });
    if (!a.dataset.t) a.textContent = b.phone;
  });
  $$("[data-legal]").forEach((el) => (el.dataset.v = JSON.stringify({ kvk: b.kvk || "", vat: b.vat || "" })));
  $$("[data-address]").forEach((el) => (el.textContent = b.address || ""));
  $$("[data-email]").forEach((a) => { if (b.email) { a.href = "mailto:" + b.email; a.textContent = b.email; } else a.hidden = true; });
  applyText();
}

document.addEventListener("click", (e) => {
  const tg = e.target.closest("[data-lang-toggle]");
  if (tg) {
    // a link goes to the other language's address; a button switches this page in place
    if (tg.tagName === "A") store(lang === "en" ? "nl" : "en");
    else setLang(lang === "en" ? "nl" : "en");
  }
  const m = e.target.closest(".menu-btn");
  if (m) {
    const open = m.getAttribute("aria-expanded") !== "true";
    m.setAttribute("aria-expanded", String(open));
    $("#mnav").hidden = !open;
  }
});

applyText();
fillBusiness();

// gallery photos open full screen; tap or Escape closes
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-lightbox]");
  if (!a) return;
  e.preventDefault();
  const box = document.createElement("div");
  box.className = "lightbox";
  box.innerHTML = `<img src="${a.getAttribute("href")}" alt="${a.querySelector("img")?.alt || ""}"><button type="button" aria-label="${lang === "en" ? "Close" : "Sluiten"}">×</button>`;
  const close = () => { box.remove(); document.removeEventListener("keydown", esc); };
  const esc = (k) => { if (k.key === "Escape") close(); };
  box.addEventListener("click", close);
  document.addEventListener("keydown", esc);
  document.body.append(box);
});

// before/after photo sliders: drag to compare
document.addEventListener("input", (e) => {
  const ba = e.target.closest(".ba");
  if (!ba || e.target.type !== "range") return;
  const v = Number(e.target.value);
  ba.querySelector(".before").style.clipPath = `inset(0 ${100 - v}% 0 0)`;
  ba.querySelector(".line").style.left = v + "%";
  ba.querySelector(".knob").style.left = v + "%";
});

// Count this visit (no cookies). Devices where the owner opened Studio are not counted.
try {
  if (localStorage.getItem("wc-owner") !== "1") {
    const body = JSON.stringify({ path: location.pathname, ref: document.referrer, lang });
    navigator.sendBeacon?.("/api/hit", new Blob([body], { type: "application/json" })) || fetch("/api/hit", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } });
  }
} catch {}
