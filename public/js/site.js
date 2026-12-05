import { t, pickLang } from "./i18n.js";

let lang = pickLang();
let cfg = null; // public config from the server
let lastEstimate = null;
let lastInputs = null;
let chosen = { date: null, time: null };

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const T = (k, v) => t(lang, k, v);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const AREAS = ["setup", "kitchen", "bathroom", "toilet", "bedroom", "living", "hallway", "windows", "balcony", "floors"];
const OPTIONAL_UNITS = new Set(["window", "flight", "balcony", "storage"]); // only when the customer has / wants them

async function api(path, body) {
  const res = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {});
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Request failed"), { status: res.status });
  return data;
}

function fmtHours(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h}:${String(m).padStart(2, "0")} h` : `${h} h`;
}
function fmtDate(d) {
  return new Date(d + "T12:00:00").toLocaleDateString(lang === "nl" ? "nl-NL" : "en-GB", { weekday: "long", day: "numeric", month: "long" });
}
const euro = (n) => new Intl.NumberFormat(lang === "nl" ? "nl-NL" : "en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);

// ---------- static text ----------
function applyText() {
  document.documentElement.lang = lang;
  $$("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (key === "faq.a6") el.textContent = T(key, { area: cfg?.business?.serviceArea || "Amsterdam" });
    else el.textContent = T(key);
  });
  renderChoices();
  renderServices();
  renderAddons();
  renderContact();
  renderHeroCard();
  if (lastEstimate) showEstimate(lastEstimate);
  if (chosen.date) loadSlots();
  updateSummary();
}

// ---------- services ----------
function taskList(tasks) {
  const by = {};
  for (const x of tasks) (by[x.area] ||= []).push(x);
  return AREAS.filter((a) => by[a]).map((a) => `<div class="tl-area"><h5>${esc(T("area." + a))}</h5><ul>${by[a].map((x) => `<li>${esc(x[lang] || x.en)}${OPTIONAL_UNITS.has(x.unit) ? " *" : ""}</li>`).join("")}</ul></div>`).join("");
}

function renderServices() {
  if (!cfg) return;
  const inc = cfg.includes;
  const ids = (s) => new Set(inc[s].map((x) => x.id));
  const R = ids("regular"), D = ids("deep"), M = ids("move");
  const deepPlus = inc.deep.filter((x) => !R.has(x.id));
  const movePlus = inc.move.filter((x) => !D.has(x.id));
  const furnPlus = inc.move_furnished.filter((x) => !M.has(x.id));
  const card = (key, mins, intro, tasks, extra = "") => `
    <article class="card">
      <h3>${esc(T(`services.${key}.name`))}</h3>
      <p>${esc(T(`services.${key}.for`))}</p>
      <p class="min">${esc(T("services.min", { h: mins }))}</p>
      <details class="tl">
        <summary data-show="${esc(T("services.show"))}" data-hide="${esc(T("services.hide"))}">${esc(T("services.show"))}</summary>
        ${intro ? `<p class="tl-intro">${esc(intro)}</p>` : ""}
        ${taskList(tasks)}
        ${extra}
        <p class="tl-note">${esc(T("services.optional"))}</p>
      </details>
    </article>`;
  $("#service-cards").innerHTML =
    card("regular", cfg.minHours.regular, "", inc.regular) +
    card("deep", cfg.minHours.deep, T("services.plusRegular"), deepPlus) +
    card("move", cfg.minHours.move, T("services.plusDeep"), movePlus,
      `<p class="tl-note">${esc(T("services.notInMove"))}</p>` +
      (furnPlus.length ? `<p class="tl-intro">${esc(T("services.furnished"))}</p>${taskList(furnPlus)}` : ""));
  $$("#service-cards details").forEach((d) => d.addEventListener("toggle", () => {
    const s = d.querySelector("summary");
    s.textContent = d.open ? s.dataset.hide : s.dataset.show;
  }));
}

function renderHeroCard() {
  if (!cfg) return;
  const k = cfg.includes.deep.filter((x) => x.area === "kitchen").slice(7, 11);
  const card = $(".check-card");
  if (!k.length) return;
  card.innerHTML = `<p class="cc-title">${esc(T("area.kitchen"))}</p>` +
    k.map((x, i) => `<p class="cc-row${i < 3 ? " ok" : ""}">${esc(x[lang] || x.en)}</p>`).join("") +
    `<div class="cc-photo"><span>📷</span> 4</div>`;
}

function renderContact() {
  const b = cfg?.business || {};
  const items = [];
  if (b.email) items.push(`<li><span>${esc(T("contact.email"))}</span><a href="mailto:${esc(b.email)}">${esc(b.email)}</a></li>`);
  if (b.phone) items.push(`<li><span>${esc(T("contact.phone"))}</span><a href="tel:${esc(b.phone.replace(/\s/g, ""))}">${esc(b.phone)}</a></li>`);
  if (b.whatsapp) items.push(`<li><span>${esc(T("contact.whatsapp"))}</span><a href="https://wa.me/${esc(b.whatsapp.replace(/\D/g, ""))}" rel="noopener">${esc(b.whatsapp)}</a></li>`);
  $("#contact-list").innerHTML = items.join("");
  $("#kvk").textContent = b.kvk ? "· " + T("footer.kvk", { kvk: b.kvk }) : "";
}

// ---------- form ----------
const state = { service: "regular", frequency: "biweekly", condition: "normal" };

function renderChoices() {
  const mk = (wrap, name, options, prefix) => {
    $(wrap).innerHTML = options.map((o) => `<button type="button" class="opt${state[name] === o ? " on" : ""}" data-name="${name}" data-val="${o}" aria-pressed="${state[name] === o}">${esc(T(prefix + o))}</button>`).join("");
  };
  mk("#svc-choice", "service", ["regular", "deep", "move", "move_furnished"], "svc.");
  mk("#freq-choice", "frequency", ["oneoff", "weekly", "biweekly", "fourweekly"], "freq.");
  mk("#cond-choice", "condition", ["normal", "dirty", "very_dirty"], "cond.");
  $("#freq-wrap").hidden = state.service !== "regular";
  const isMove = state.service.startsWith("move");
  $("#addons-wrap").hidden = isMove;
  $("#addons-move").hidden = !isMove;
}

function renderAddons() {
  if (!cfg) return;
  const checked = new Set($$("#addons input:checked").map((i) => i.value));
  $("#addons").innerHTML = cfg.addons.map((a) => `<label class="check"><input type="checkbox" name="addon" value="${esc(a.key)}"${checked.has(a.key) ? " checked" : ""}> <span>${esc(a[lang] || a.en)}</span></label>`).join("");
}

function readInputs() {
  const f = $("#est-form");
  const v = (n) => f.elements[n].value;
  const c = (n) => f.elements[n].checked;
  return {
    service: state.service,
    frequency: state.frequency,
    condition: state.condition,
    studio: c("studio"),
    bedrooms: +v("bedrooms"), living: +v("living"), bathrooms: +v("bathrooms"),
    toilets: +v("toilets"), kitchens: +v("kitchens"), m2: +v("m2"),
    windows: +v("windows"), stairs: +v("stairs"),
    balcony: c("balcony"), storage: c("storage"), pets: c("pets"),
    addons: state.service.startsWith("move") ? [] : $$("#addons input:checked").map((i) => i.value),
  };
}

function markStale() {
  if (!lastEstimate) return;
  $("#stale").hidden = JSON.stringify(readInputs()) === JSON.stringify(lastInputs);
}

function showEstimate(e) {
  $("#result").hidden = false;
  const svc = T("svc." + e.service) + (e.service === "regular" ? " · " + T("freq." + e.frequency) : "");
  $("#r-svc").textContent = svc;
  $("#r-price").textContent = e.price === null ? "—" : euro(e.price);
  $("#r-note").textContent = e.price === null ? T("est.noPrice") : T("est.priceNote");
  $("#r-work").textContent = T("est.work", { h: String(e.workHours).replace(".", lang === "nl" ? "," : ".") });
  $("#r-team").textContent = T("est.team", { n: e.cleaners, h: fmtHours(e.onSiteMinutes) });
}

// ---------- booking ----------
function setDateLimits() {
  const d = $("#b-date");
  const now = new Date();
  const min = new Date(now.getTime() + (cfg?.booking?.leadHours ?? 24) * 3600e3);
  const max = new Date(now.getTime() + (cfg?.booking?.maxDaysAhead ?? 90) * 86400e3);
  const iso = (x) => x.toLocaleDateString("sv-SE", { timeZone: "Europe/Amsterdam" });
  d.min = iso(min);
  d.max = iso(max);
}

async function loadSlots() {
  const box = $("#slots");
  if (!chosen.date) return;
  box.innerHTML = `<p class="hint">${esc(T("book.loading"))}</p>`;
  try {
    const r = await api("/api/availability", { date: chosen.date, inputs: lastInputs });
    if (!r.slots.length) { box.innerHTML = `<p class="hint">${esc(T("book.none"))}</p>`; return; }
    box.innerHTML = r.slots.map((s) => `<button type="button" class="slot${chosen.time === s ? " on" : ""}" data-time="${s}">${s}</button>`).join("");
  } catch {
    box.innerHTML = `<p class="error">${esc(T("book.error"))}</p>`;
  }
}

function updateSummary() {
  if (!chosen.time || !lastEstimate) return;
  $("#b-summary").textContent = T("book.summary", { svc: T("svc." + lastEstimate.service), date: fmtDate(chosen.date), time: chosen.time });
}

// ---------- events ----------
document.addEventListener("click", (ev) => {
  const opt = ev.target.closest(".opt");
  if (opt) {
    state[opt.dataset.name] = opt.dataset.val;
    renderChoices();
    markStale();
  }
  const slot = ev.target.closest(".slot");
  if (slot) {
    chosen.time = slot.dataset.time;
    $$(".slot").forEach((s) => s.classList.toggle("on", s === slot));
    $("#book-form").hidden = false;
    updateSummary();
    $("#book-form").scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

$("#est-form").addEventListener("input", markStale);
$("#est-form").addEventListener("change", (e) => {
  if (e.target.name === "studio") $$(".rooms").forEach((l) => l.classList.toggle("muted", e.target.checked));
  markStale();
});

$("#est-form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const btn = ev.submitter || $("#est-form button[type=submit]");
  btn.disabled = true;
  try {
    lastInputs = readInputs();
    lastEstimate = await api("/api/estimate", { inputs: lastInputs });
    showEstimate(lastEstimate);
    $("#stale").hidden = true;
    // a changed estimate can change the free times
    chosen.time = null;
    $("#book-form").hidden = true;
    if (!$("#booking").hidden) loadSlots();
    $("#result").scrollIntoView({ behavior: "smooth", block: "center" });
  } catch {
    alert(T("book.error"));
  } finally {
    btn.disabled = false;
  }
});

$("#to-book").addEventListener("click", () => {
  if (!$("#stale").hidden) { $("#est-form button[type=submit]").click(); return; }
  setDateLimits();
  $("#booking").hidden = false;
  $("#booking").scrollIntoView({ behavior: "smooth", block: "start" });
});

$("#b-date").addEventListener("change", (e) => {
  chosen.date = e.target.value || null;
  chosen.time = null;
  $("#book-form").hidden = true;
  loadSlots();
});

$("#book-form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const f = ev.target;
  const err = $("#b-error");
  err.hidden = true;
  if (!f.reportValidity()) return;
  const btn = $("#b-submit");
  btn.disabled = true;
  btn.textContent = T("book.sending");
  try {
    const r = await api("/api/bookings", {
      inputs: lastInputs, date: chosen.date, time: chosen.time, lang,
      consent: f.elements.consent.checked, website: f.elements.website.value,
      customer: Object.fromEntries(["name", "email", "phone", "address", "postcode", "notes"].map((n) => [n, f.elements[n].value])),
    });
    $("#est-form").hidden = true;
    $("#result").hidden = true;
    $("#booking").hidden = true;
    $("#done").hidden = false;
    $("#done-text").textContent = T("book.doneText", { ref: r.ref });
    $("#done").scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (e) {
    err.textContent = e.status === 409 || e.status === 400 ? e.message : T("book.error");
    err.hidden = false;
    if (e.status === 409) { chosen.time = null; loadSlots(); }
  } finally {
    btn.disabled = false;
    btn.textContent = T("book.submit");
  }
});

$("#lang").addEventListener("click", () => {
  lang = lang === "en" ? "nl" : "en";
  try { localStorage.setItem("wc-lang", lang); } catch {}
  applyText();
});

// ---------- start ----------
applyText();
api("/api/public-config").then((c) => { cfg = c; applyText(); }).catch(() => {});
