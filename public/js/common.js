// Shared by every public page: language (Dutch by default), text, header/footer details, small helpers.
import { TEXT } from "./text.js";

export let lang = (() => {
  try { return localStorage.getItem("wc-lang") === "en" ? "en" : "nl"; } catch { return "nl"; }
})();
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
  // the language button shows the other language
  $$("[data-lang-toggle]").forEach((b) => { b.textContent = lang === "en" ? "NL" : "EN"; b.setAttribute("aria-label", T("lang.to")); });
}

function setLang(l) {
  lang = l === "en" ? "en" : "nl";
  try { localStorage.setItem("wc-lang", lang); } catch {}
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
  if (e.target.closest("[data-lang-toggle]")) setLang(lang === "en" ? "nl" : "en");
  const m = e.target.closest(".menu-btn");
  if (m) {
    const open = m.getAttribute("aria-expanded") !== "true";
    m.setAttribute("aria-expanded", String(open));
    $("#mnav").hidden = !open;
  }
});

applyText();
fillBusiness();
