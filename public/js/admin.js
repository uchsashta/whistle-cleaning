// Whistle Studio: bookings, calculator, photos and settings.
import { estimate, UNITS, SERVICES, FREQUENCIES, toHHMM } from "./estimate.js";
import { calendar, googleLink } from "./ics.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const eur = (n) => "€" + Number(n).toFixed(2).replace(".", ",");

let token = sessionStorage.getItem("wc-admin") || "";
let cfg = null; // config being edited
let saved = ""; // JSON of the saved config, to spot unsaved changes

const SVC_LABEL = { regular: "Regular Cleaning", deep: "Deep Detailed Cleaning", move: "Move-in/out, empty", move_furnished: "Move-in/out, furnished" };
const FREQ_LABEL = { oneoff: "once", weekly: "every week", biweekly: "every 2 weeks", fourweekly: "every 4 weeks" };
const UNIT_LABEL = {
  job: "per job", kitchen: "per kitchen", bathroom: "per bathroom", toilet: "per separate toilet", bedroom: "per bedroom",
  living: "per living room", home: "per home", flight: "per stairs flight", window: "per window", balcony: "per balcony",
  storage: "per storage room", floor50: "per floor area (m² ÷ base)",
};
const AREAS = ["setup", "kitchen", "bathroom", "toilet", "bedroom", "living", "hallway", "windows", "balcony", "floors"];
const STATUSES = ["pending", "confirmed", "done", "cancelled"];

async function api(path, method = "GET", body) {
  const res = await fetch(path, {
    method,
    headers: { authorization: "Bearer " + token, ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) { logout(); throw new Error("Not authorised"); }
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

// ---------- login ----------
function logout() {
  token = "";
  sessionStorage.removeItem("wc-admin");
  $("#app").hidden = true;
  $("#login").hidden = false;
}
$("#logout").addEventListener("click", logout);
$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  token = e.target.elements.pw.value;
  try {
    await api("/api/admin/login", "POST", {});
    sessionStorage.setItem("wc-admin", token);
    start();
  } catch {
    $("#login-error").hidden = false;
  }
});

// ---------- tabs ----------
function showTab(tab) {
  $$(".stabs button").forEach((x) => x.setAttribute("aria-selected", String(x.dataset.tab === tab)));
  $$(".tabbar button").forEach((x) => x.setAttribute("aria-current", x.dataset.tab === tab ? "page" : "false"));
  $$(".spanel").forEach((p) => (p.hidden = p.dataset.panel !== tab));
  closeSheet();
  if (tab === "visitors") loadVisitors();
  if (tab === "customers") loadCustomers();
  scrollTo(0, 0);
}
$$(".stabs button, .tabbar button").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.tab)));

// ---------- unsaved changes ----------
function markDirty() {
  $("#save").hidden = JSON.stringify(cfg) === saved;
  runTest();
}
$("#save").addEventListener("click", async () => {
  try {
    await api("/api/admin/config", "PUT", cfg);
    saved = JSON.stringify(cfg);
    markDirty();
  } catch (e) {
    alert("Not saved: " + e.message);
  }
});
window.addEventListener("beforeunload", (e) => {
  if (cfg && JSON.stringify(cfg) !== saved) e.preventDefault();
});

// inputs with data-path="a.b.c" edit cfg at that path
const getPath = (obj, path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
function setPath(obj, path, val) {
  const ks = path.split(".");
  let o = obj;
  for (const k of ks.slice(0, -1)) o = o[k] ??= {};
  o[ks.at(-1)] = val;
}
function field(label, path, type = "number", extra = "") {
  const v = getPath(cfg, path);
  return `<label class="field">${esc(label)}<input type="${type}" data-path="${path}" data-type="${type}" value="${esc(v ?? "")}" ${extra}></label>`;
}
document.addEventListener("input", (e) => {
  const el = e.target;
  if (!el.dataset.path || !cfg) return;
  let v = el.value;
  if (el.dataset.type === "number") v = v === "" ? (el.dataset.nullable ? null : 0) : Number(v);
  if (el.dataset.type === "list") v = v.split(",").map((x) => x.trim()).filter(Boolean);
  setPath(cfg, el.dataset.path, v);
  markDirty();
});

// ---------- calculator ----------
function renderRates() {
  const nullable = 'step="0.5" min="0" placeholder="empty = on request" data-nullable="1"';
  $("#rates").innerHTML = SERVICES.map((s) => field(SVC_LABEL[s], `services.${s}.rate`, "number", nullable)).join("");
  $("#discounts").innerHTML = FREQUENCIES.filter((f) => f !== "oneoff")
    .map((f) => field(`Regular, ${FREQ_LABEL[f]} (%)`, `discounts.${f}`, "number", 'step="0.5" min="0" max="100"')).join("");
  $("#promo").innerHTML = field("Discount (%)", "promo.pct", "number", 'step="0.5" min="0" max="100"')
    + field("First day (empty = now)", "promo.from", "date") + field("Last day", "promo.until", "date");
}
function renderServices() {
  $("#svc-table").innerHTML = `<tr><th>Service</th><th>Cleaners sent</th><th>Minimum hours billed</th></tr>` +
    SERVICES.map((s) => `<tr><td>${SVC_LABEL[s]}</td>
      <td><input type="number" min="1" max="6" data-path="services.${s}.cleaners" data-type="number" value="${cfg.services[s].cleaners}"></td>
      <td><input type="number" min="0" step="0.5" data-path="services.${s}.minHours" data-type="number" value="${cfg.services[s].minHours}"></td></tr>`).join("");
}
function renderParams() {
  $("#params").innerHTML = [
    field("VAT rate (0.09 = 9%)", "params.vatRate", "number", 'step="0.01" min="0" max="1"'),
    field("Studio: room factor", "params.studioFactor", "number", 'step="0.05" min="0"'),
    field("Floor tasks: base m²", "params.floorBaseM2", "number", 'step="1" min="1"'),
    field("Pets factor", "params.petFactor", "number", 'step="0.05" min="1"'),
    field("Team efficiency (2+ cleaners)", "params.teamEfficiency", "number", 'step="0.05" min="0.1" max="1"'),
    field("Round time on site to (min)", "params.roundToMinutes", "number", 'step="5" min="5"'),
    field("Condition: normal", "params.condition.normal", "number", 'step="0.05" min="0"'),
    field("Condition: needs extra work", "params.condition.dirty", "number", 'step="0.05" min="0"'),
    field("Condition: very dirty", "params.condition.very_dirty", "number", 'step="0.05" min="0"'),
  ].join("");
}
// short service names for the tick boxes in the tasks table (shown as labels on phones)
const FLAG_LABEL = { regular: "Regular", deep: "Deep", move: "Move, empty", move_furnished: "Move, furnished" };
function renderAddons() {
  const ids = cfg.tasks.map((t) => t.id);
  $("#addon-table").innerHTML = `<tr><th>Key</th><th>Task</th><th>Times</th><th>English</th><th>Dutch</th><th></th></tr>` +
    cfg.addons.map((a, i) => `<tr>
      <td data-l="Key" class="w-key"><input data-path="addons.${i}.key" value="${esc(a.key)}"></td>
      <td data-l="Task"><select data-path="addons.${i}.taskId">${ids.map((id) => `<option${id === a.taskId ? " selected" : ""}>${id}</option>`).join("")}</select></td>
      <td data-l="Times"><select data-path="addons.${i}.per">${["kitchen", "bedroom", "bathroom", "job"].map((u) => `<option value="${u}"${u === a.per ? " selected" : ""}>${UNIT_LABEL[u]}</option>`).join("")}</select></td>
      <td data-l="English" class="w-txt"><textarea class="grow" rows="1" data-path="addons.${i}.en">${esc(a.en)}</textarea></td>
      <td data-l="Dutch" class="w-txt"><textarea class="grow" rows="1" data-path="addons.${i}.nl">${esc(a.nl)}</textarea></td>
      <td class="del"><button type="button" class="x" data-del-addon="${i}" aria-label="Remove">×</button></td></tr>`).join("");
}
function renderTasks() {
  const q = $("#task-filter").value.toLowerCase();
  $("#task-table").innerHTML = `<thead><tr><th>ID</th><th>Area</th><th>Task (English)</th><th>Task (Dutch)</th><th>Min</th><th>Unit</th><th title="Regular">Reg</th><th title="Deep">Deep</th><th title="Move-in/out, empty">Move</th><th title="Move-in/out, furnished">Furn</th><th></th></tr></thead><tbody>` +
    cfg.tasks.map((t, i) => {
      if (q && !`${t.id} ${t.area} ${t.en} ${t.nl}`.toLowerCase().includes(q)) return "";
      return `<tr>
      <td data-l="ID" class="w-id"><input data-path="tasks.${i}.id" value="${esc(t.id)}"></td>
      <td data-l="Area"><select data-path="tasks.${i}.area">${AREAS.map((a) => `<option${a === t.area ? " selected" : ""}>${a}</option>`).join("")}</select></td>
      <td data-l="Task (English)" class="w-txt"><textarea class="grow" rows="1" data-path="tasks.${i}.en">${esc(t.en)}</textarea></td>
      <td data-l="Task (Dutch)" class="w-txt"><textarea class="grow" rows="1" data-path="tasks.${i}.nl">${esc(t.nl)}</textarea></td>
      <td data-l="Minutes" class="w-min"><input type="number" min="0" step="0.5" data-type="number" data-path="tasks.${i}.min" value="${t.min}" class="min"></td>
      <td data-l="Per"><select data-path="tasks.${i}.unit">${UNITS.map((u) => `<option value="${u}"${u === t.unit ? " selected" : ""}>${UNIT_LABEL[u]}</option>`).join("")}</select></td>
      ${SERVICES.map((s) => `<td class="c" data-l="${FLAG_LABEL[s]}"><input type="checkbox" data-flag="${i}.${s}"${t.in?.[s] ? " checked" : ""} aria-label="${FLAG_LABEL[s]}"></td>`).join("")}
      <td class="del"><button type="button" class="x" data-del-task="${i}" aria-label="Remove">×</button></td></tr>`;
    }).join("") + "</tbody>";
}
function renderCalc() { renderRates(); renderServices(); renderParams(); renderAddons(); renderTasks(); }
// task and add-on names wrap onto more lines, so the whole name stays readable
const grow = (el) => { el.style.height = "auto"; el.style.height = el.scrollHeight + 2 + "px"; };
const growAll = () => requestAnimationFrame(() => $$("textarea.grow").forEach((el) => el.offsetParent && grow(el)));
new MutationObserver(growAll).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
addEventListener("resize", growAll);
document.addEventListener("input", (e) => { if (e.target.matches?.("textarea.grow")) grow(e.target); });
document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches?.("textarea.grow")) e.preventDefault(); }); // names are one line

document.addEventListener("change", (e) => {
  const el = e.target;
  if (!cfg) return;
  if (el.dataset.flag) {
    const [i, s] = el.dataset.flag.split(".");
    cfg.tasks[i].in = { ...cfg.tasks[i].in, [s]: el.checked ? 1 : 0 };
    markDirty();
  } else if (el.tagName === "SELECT" && el.dataset.path) {
    setPath(cfg, el.dataset.path, el.value);
    markDirty();
  }
});
document.addEventListener("click", (e) => {
  const dt = e.target.closest("[data-del-task]");
  if (dt) {
    const t = cfg.tasks[+dt.dataset.delTask];
    if (confirm(`Remove task ${t.id} – ${t.en}?`)) { cfg.tasks.splice(+dt.dataset.delTask, 1); renderTasks(); renderAddons(); markDirty(); }
  }
  const da = e.target.closest("[data-del-addon]");
  if (da) { cfg.addons.splice(+da.dataset.delAddon, 1); renderAddons(); markDirty(); }
});
$("#task-filter").addEventListener("input", renderTasks);
$("#add-task").addEventListener("click", () => {
  let n = cfg.tasks.length + 1;
  while (cfg.tasks.some((t) => t.id === "X" + n)) n++;
  cfg.tasks.push({ id: "X" + n, area: "kitchen", en: "New task", nl: "Nieuwe taak", min: 5, unit: "kitchen", in: { regular: 0, deep: 1, move: 1, move_furnished: 1 } });
  $("#task-filter").value = "";
  renderTasks();
  markDirty();
});
$("#add-addon").addEventListener("click", () => {
  cfg.addons.push({ key: "addon" + (cfg.addons.length + 1), taskId: cfg.tasks[0].id, per: "kitchen", en: "New add-on", nl: "Nieuwe extra" });
  renderAddons();
  markDirty();
});
$("#reset").addEventListener("click", async () => {
  if (!confirm("Load the default tasks, factors and add-ons? Customers see nothing until you press Save changes.")) return;
  const d = await api("/api/admin/config/defaults");
  cfg.tasks = d.tasks; cfg.params = d.params; cfg.addons = d.addons;
  for (const s of SERVICES) { cfg.services[s].cleaners = d.services[s].cleaners; cfg.services[s].minHours = d.services[s].minHours; }
  renderCalc();
  markDirty();
});

// ---------- live test ----------
const TEST_FIELDS = [
  ["service", "select", SERVICES, "Service"], ["frequency", "select", FREQUENCIES, "How often"],
  ["bedrooms", "num", 1, "Bedrooms"], ["living", "num", 1, "Living rooms"], ["bathrooms", "num", 1, "Bathrooms"],
  ["toilets", "num", 1, "Separate toilets"], ["kitchens", "num", 1, "Kitchens"], ["m2", "num", 55, "m²"],
  ["windows", "num", 0, "Windows"], ["stairs", "num", 0, "Stairs"],
  ["condition", "select", ["normal", "dirty", "very_dirty"], "Condition"],
  ["studio", "check", null, "Studio"], ["balcony", "check", null, "Balcony"], ["storage", "check", null, "Storage room"], ["pets", "check", null, "Pets"],
];
function renderTestForm() {
  $("#test").innerHTML = TEST_FIELDS.map(([n, type, opt, label]) => {
    if (type === "select") return `<label class="field">${label}<select name="${n}">${opt.map((o) => `<option value="${o}">${SVC_LABEL[o] || FREQ_LABEL[o] || o.replace("_", " ")}</option>`).join("")}</select></label>`;
    if (type === "check") return `<label class="check"><input type="checkbox" name="${n}"><span>${label}</span></label>`;
    return `<label class="field">${label}<input type="number" name="${n}" value="${opt}" min="0"></label>`;
  }).join("") + `<div style="grid-column: 1 / -1"><p class="hint" style="margin: 8px 0 4px">Add-ons</p><div id="test-addons" class="grid2"></div></div>`;
}
function runTest() {
  if (!cfg || !$("#test").elements.service) return;
  const on = new Set($$("#test-addons input:checked").map((i) => i.value));
  $("#test-addons").innerHTML = cfg.addons.map((a) => `<label class="check"><input type="checkbox" value="${esc(a.key)}"${on.has(a.key) ? " checked" : ""}><span>${esc(a.en)}</span></label>`).join("");
  const f = $("#test").elements;
  const inputs = { addons: [...on] };
  for (const [n, type] of TEST_FIELDS) inputs[n] = type === "check" ? f[n].checked : type === "num" ? +f[n].value : f[n].value;
  const e = estimate(cfg, inputs);
  const hm = (m) => `${Math.floor(m / 60)}h ${String(Math.round(m % 60)).padStart(2, "0")}m`;
  $("#test-out").innerHTML = `
    <table class="tbl out" style="margin-top: 14px">
      <tr><td>Task time</td><td>${e.baseMinutes} min</td></tr>
      <tr><td>Add-ons</td><td>${e.addonMinutes} min</td></tr>
      <tr><td>× condition · × pets</td><td>${e.factor.condition} · ${e.factor.pets}</td></tr>
      <tr><td>Work, one cleaner</td><td>${hm(e.workMinutes)}</td></tr>
      <tr><td>Billed (after minimum)</td><td><b>${hm(e.billableMinutes)}</b></td></tr>
      <tr><td>Cleaners · on site</td><td>${e.cleaners} · ${hm(e.onSiteMinutes)}</td></tr>
      <tr><td>Rate (excl. VAT)</td><td>${e.rate === null ? "<i>not set</i>" : eur(e.rate) + "/h"}</td></tr>
      ${e.discountExcl ? `<tr><td>Discount ${e.discountPct}%</td><td>−${eur(e.discountExcl)} excl. VAT</td></tr>` : ""}
      ${e.promoExcl ? `<tr><td>Christmas discount ${e.promoPct}%</td><td>−${eur(e.promoExcl)} excl. VAT</td></tr>` : ""}
      <tr><td>Excl. VAT · VAT</td><td>${e.price === null ? "—" : eur(e.priceExcl) + " · " + eur(e.vat)}</td></tr>
      <tr class="big"><td>Customer sees</td><td>${e.price === null ? "On request" : eur(e.price)}</td></tr>
    </table>
    <p class="hint" style="margin-top: 8px">${e.included.length} tasks included.</p>`;
}
$("#test").addEventListener("input", runTest);
$("#test").addEventListener("change", runTest);

// ---------- settings ----------
function renderSettings() {
  $("#booking-settings").innerHTML = [
    field("Opening time", "booking.open", "time"),
    field("Last start time", "booking.close", "time"),
    field("Latest finish (whole job done by)", "booking.latestEnd", "time"),
    field("Start times every (min)", "booking.stepMinutes", "number", 'step="15" min="15"'),
    field("Minimum notice (hours)", "booking.leadHours", "number", 'step="1" min="0"'),
    field("Cleaners in the team", "booking.staff", "number", 'step="1" min="1"'),
  ].join("");
  $("#business-settings").innerHTML = [
    field("Email", "business.email", "email"),
    field("Phone", "business.phone", "tel"),
    field("KvK number", "business.kvk", "text"),
    field("VAT number", "business.vat", "text"),
    field("Address (only on invoices, not on the website)", "business.address", "text"),
    field("Google review link", "business.reviewUrl", "url"),
    field("IBAN (shown on invoices)", "business.iban", "text"),
  ].join("");
  $("#team-settings").innerHTML = `<label class="field">Team members (names, separated by commas)<input type="text" data-path="team" data-type="list" value="${esc((cfg.team || []).join(", "))}" placeholder="Towfiq, Sam"></label>`;
}
$("#export").addEventListener("click", () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(cfg, null, 1)], { type: "application/json" }));
  a.download = "whistle-cleaning-settings.json";
  a.click();
});
$("#import").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.tasks)) throw new Error("No tasks in this file");
    cfg = data;
    renderCalc(); renderSettings(); markDirty();
    alert("Loaded. Press Save changes to apply it.");
  } catch (err) {
    alert("Could not read this file: " + err.message);
  }
});

// ---------- bookings ----------
const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Amsterdam" });
const addDays = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);
const intlPhone = (p) => { const d = String(p || "").replace(/\D/g, ""); return d.startsWith("06") ? "31" + d.slice(1) : d.startsWith("00") ? d.slice(2) : d; };

function describeInputs(i) {
  const n = (v, one, many) => `${v ?? 0} ${(v ?? 0) === 1 ? one : many}`;
  const p = [i.studio ? "Studio" : `${n(i.bedrooms, "bedroom", "bedrooms")}, ${n(i.living, "living room", "living rooms")}`, n(i.bathrooms, "bathroom", "bathrooms"), n(i.toilets, "toilet", "toilets"), `${i.m2} m²`];
  if (i.windows) p.push(`${i.windows} windows`);
  if (i.stairs) p.push(`${i.stairs} stairs`);
  for (const k of ["balcony", "storage", "pets"]) if (i[k]) p.push(k);
  if (i.condition && i.condition !== "normal") p.push(i.condition.replace("_", " "));
  if (i.addons?.length) p.push("add-ons: " + i.addons.join(", "));
  return p.join(" · ");
}

// After a clean: ask the customer for a Google review by WhatsApp, in their language
function reviewLink(b) {
  if (b.kind === "block" || !b.phone || !["confirmed", "done"].includes(b.status)) return "";
  const url = cfg?.business?.reviewUrl;
  if (!url) return `<div class="bk-meta">Add your Google review link in Settings to ask for a review here.</div>`;
  const first = String(b.name || "").trim().split(/\s+/)[0];
  const text = b.lang === "en"
    ? `Hi ${first}, thank you for choosing Whistle Cleaning! Are you happy with the clean? We would really appreciate a short Google review: ${url}\nIt helps us a lot. Kind regards, Whistle Cleaning`
    : `Hoi ${first}, bedankt dat je voor Whistle Cleaning hebt gekozen! Ben je tevreden over de schoonmaak? We zouden een korte review op Google heel fijn vinden: ${url}\nDat helpt ons enorm. Groet, Whistle Cleaning`;
  return `<a class="btn b-gold small" style="margin-top: 10px" href="https://wa.me/${intlPhone(b.phone)}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">Ask for a Google review (WhatsApp)</a>`;
}


let shown = []; // bookings currently on screen, for the .ics links
let view = "week";
let wkDay = today(); // selected day in the week view (on a phone, the only day shown)
let calMonth = today().slice(0, 7); // "YYYY-MM"
let calDay = today();

let pendingOnly = false; // list shows only bookings waiting for the owner
function setPending() { refreshPending(); }
async function refreshPending() {
  const { bookings } = await api(`/api/admin/bookings?from=${today()}&to=9999-12-31`);
  const p = bookings.filter((b) => b.status === "pending" && b.kind !== "block");
  $("#pending-count").hidden = !p.length;
  $("#pending-count").textContent = p.length;
  $("#pend-pill").hidden = !p.length;
  $("#pend-pill").innerHTML = `<span>${p.length}</span>to confirm`;
  $("#pend-banner").hidden = !p.length || pendingOnly;
  $("#pend-banner").innerHTML = `<span class="pb-n">${p.length}</span><span class="pb-t"><b>Waiting for you to confirm</b><small>${esc(p.slice(0, 3).map((b) => b.name).join(", "))}${p.length > 3 ? " …" : ""}</small></span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`;
}
function showPending() {
  pendingOnly = true;
  showTab("bookings");
  $("#f-from").value = today();
  $("#f-to").value = addDays(today(), 365);
  $('#b-view [data-view="list"]').click();
}
$("#pend-pill").addEventListener("click", showPending);
$("#pend-banner").addEventListener("click", showPending);
$("#pend-clear").addEventListener("click", () => { pendingOnly = false; loadBookings(); });

// ---------- phone: compact cards and a full-screen booking page ----------
const STATUS_LABEL = { pending: "To confirm", confirmed: "Confirmed", done: "Done", cancelled: "Cancelled" };
const area = (b) => { const m = String(b.address || "").match(/\d{4}\s?[A-Z]{2}\s+(.+)$/); return m ? m[1] : (b.address || "").split(",").pop().trim(); };
function mini(b) {
  const block = b.kind === "block";
  const sub = block ? (b.notes || "") : [SVC_LABEL[b.service], area(b)].filter(Boolean).join(" · ");
  return `<button type="button" class="mini st-${b.status} ${block ? "block" : ""}" data-open="${b.id}">
    <span class="mini-top"><b>${toHHMM(b.start_min)}–${toHHMM(b.end_min)}</b><span class="chip st-${block ? "block" : b.status}">${block ? "Blocked" : STATUS_LABEL[b.status]}</span></span>
    <span class="mini-name">${esc(block ? "Blocked time" : b.name || "—")}</span>${sub ? `<span class="mini-sub">${esc(sub)}</span>` : ""}</button>`;
}
const card = mini;
const ICON_P = { call: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', wa: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z"/>', route: '<path d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>', cal: '<path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM12 12v5M9.5 14.5h5"/>' };
const act = (href, label, icon, extra = "") => `<a class="sh-act" href="${href}" ${extra}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_P[icon]}</svg>${label}</a>`;
function detailHTML(b) {
  const block = b.kind === "block";
  const row = (k, v) => (v ? `<div class="sh-row"><span>${k}</span><span>${v}</span></div>` : "");
  const maps = b.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}` : "";
  const created = b.created_at && !isNaN(Date.parse(b.created_at)) ? new Date(b.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
  let inputs = "";
  try { inputs = b.inputs ? describeInputs(JSON.parse(b.inputs)) : ""; } catch {}
  return `<button type="button" class="sh-back" data-close><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>Bookings</button>
  <section class="card sh-head">
    <span class="chip st-${block ? "block" : b.status}">${block ? "Blocked" : STATUS_LABEL[b.status]}</span>
    <span class="muted">${longDate(b.date)}</span>
    <h2 class="sh-time">${toHHMM(b.start_min)}–${toHHMM(b.end_min)}</h2>
    <b class="sh-name">${esc(block ? "Blocked time" : b.name || "—")}</b>
    <button type="button" class="btn b-line-d small sh-edit" data-edit="${b.id}">Edit details</button>
    ${block ? "" : `<span class="muted">${[SVC_LABEL[b.service], b.service === "regular" && b.frequency ? FREQ_LABEL[b.frequency] : "", b.cleaners ? b.cleaners + (b.cleaners > 1 ? " cleaners" : " cleaner") : ""].filter(Boolean).join(" · ")}</span>`}
  </section>
  ${block ? "" : `<div class="sh-acts">
    ${b.phone ? act("tel:" + esc(b.phone), "Call", "call") : ""}
    ${b.phone ? act("https://wa.me/" + intlPhone(b.phone), "WhatsApp", "wa", 'target="_blank" rel="noopener"') : ""}
    ${maps ? act(maps, "Route", "route", 'target="_blank" rel="noopener"') : ""}
    ${b.status === "cancelled" ? "" : act("#", "Calendar", "cal", `data-ics="${b.id}"`)}
  </div>
  <section class="card sh-status"><h3>Status</h3><div class="sh-seg">${STATUSES.map((st) => `<button type="button" data-status="${st}" data-id="${b.id}" aria-pressed="${st === b.status}" class="st-${st}">${STATUS_LABEL[st]}</button>`).join("")}</div></section>
  <section class="card sh-rows">
    ${row("Address", maps ? `<a href="${maps}" target="_blank" rel="noopener">${esc(b.address)}</a>` : "")}
    ${row("Phone", b.phone ? `<a href="tel:${esc(b.phone)}">${esc(b.phone)}</a>` : "")}
    ${row("Email", b.email ? `<a href="mailto:${esc(b.email)}">${esc(b.email)}</a>` : "")}
    ${row("Price", b.price_cents != null ? eur(b.price_cents / 100) + " incl. VAT" : "")}
    ${row("Home", esc(inputs))}
    ${row("Booked", (b.kind === "online" ? "Online" : "Added by you") + (created ? " · " + created : ""))}
    ${row("Reference", esc(b.ref))}
  </section>`}
  ${b.notes ? `<section class="sh-notes"><b>${block ? "Note" : "Customer notes"}</b><span>${esc(b.notes)}</span></section>` : ""}
  ${block ? "" : recordHTML(b)}
  ${reviewLink(b)}
  <div class="sh-foot">${!block && b.status !== "cancelled" ? `<a href="${googleLink(b)}" target="_blank" rel="noopener">Add to Google Calendar</a>` : "<span></span>"}<button type="button" class="lnk-btn del" data-del-booking="${b.id}">Delete</button></div>
  ${b.status === "pending" && !block ? `<div class="sh-cta"><button type="button" class="btn b-line-d" data-status="cancelled" data-id="${b.id}">Decline</button><button type="button" class="btn b-ink" data-status="confirmed" data-id="${b.id}">Confirm booking</button></div>` : ""}`;
}
// what happened at this appointment: who went, what was charged, the invoice, our notes
const teamOf = (b) => { try { return JSON.parse(b.team || "[]"); } catch { return []; } };
const finalCents = (b) => (b.final_cents ?? b.price_cents);
function recordHTML(b) {
  const team = cfg.team || [];
  const went = teamOf(b);
  const names = [...new Set([...team, ...went])];
  return `<section class="card sh-rec">
    <h3>Who went</h3>
    ${names.length ? `<div class="pills-s">${names.map((n) => `<button type="button" class="pill-s" data-team-name="${esc(n)}" data-id="${b.id}" aria-pressed="${went.includes(n)}">${esc(n)}</button>`).join("")}</div>`
      : `<p class="hint" style="margin: 0">Add your team members in Settings → Team.</p>`}
  </section>
  <section class="card sh-rec">
    <h3>Price and invoice</h3>
    <label class="field">Price charged (€ incl. VAT)<input type="number" step="0.01" min="0" inputmode="decimal" data-final="${b.id}" value="${finalCents(b) == null ? "" : (finalCents(b) / 100).toFixed(2)}"></label>
    <span class="muted" style="font-size: 14px">${b.price_cents != null ? "Estimate was " + eur(b.price_cents / 100) + ". Change it if the work turned out different." : ""}</span>
    <div class="rec-row">
      <button type="button" class="pill-s" data-paid="${b.id}" aria-pressed="${!!b.paid}">${b.paid ? "Paid ✓" : "Mark as paid"}</button>
      <button type="button" class="btn b-line-d small" data-invoice="${b.id}">${b.invoice_no ? "Invoice " + esc(b.invoice_no) : "Make invoice"}</button>
    </div>
  </section>
  <section class="card sh-rec">
    <h3>Our notes for this appointment</h3>
    <textarea rows="3" data-record="${b.id}" placeholder="What was done, anything to remember next time">${esc(b.record_note || "")}</textarea>
    <button type="button" class="btn b-ink small" data-record-save="${b.id}" style="align-self: flex-start">Save note</button>
  </section>`;
}
// change any detail of a booking: date, time, customer, service, price (typed in, not calculated)
function editHTML(b) {
  const block = b.kind === "block";
  const v = (x) => esc(x ?? "");
  const f = (label, name, val, type = "text", extra = "") => `<label class="field">${label}<input name="${name}" type="${type}" value="${v(val)}" ${extra}></label>`;
  const price = finalCents(b);
  return `<button type="button" class="sh-back" data-edit-cancel="${b.id}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>Back without saving</button>
  <form class="card sh-form" data-edit-form="${b.id}">
    <h3>${block ? "Edit blocked time" : "Edit booking"}</h3>
    <div class="grid3">
      ${f("Date", "date", b.date, "date", "required")}
      ${f("Start", "start", toHHMM(b.start_min), "time", 'step="900" required')}
      ${f("End", "end", toHHMM(b.end_min), "time", 'step="900" required')}
    </div>
    ${block ? "" : `<div class="grid3">
      ${f("Price (€ incl. VAT)", "price", price == null ? "" : (price / 100).toFixed(2), "number", 'min="0" step="0.01" inputmode="decimal"')}
      <label class="field">Service<select name="service"><option value="">—</option>${Object.entries(SVC_LABEL).map(([k, l]) => `<option value="${k}" ${k === b.service ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      ${f("Cleaners", "cleaners", b.cleaners, "number", 'min="1" max="10" step="1"')}
      ${f("Name", "name", b.name)}
      ${f("Phone", "phone", b.phone, "tel")}
      ${f("Email", "email", b.email, "email")}
      ${f("Address", "address", b.address)}
      ${f("Postcode", "postcode", b.postcode)}
    </div>`}
    <label class="field">${block ? "Note" : "Customer notes"}<textarea name="notes" rows="3">${v(b.notes)}</textarea></label>
    ${block ? "" : `<p class="hint" style="margin: 0">The price is what you type here, nothing is calculated. It is also the price on the invoice.</p>`}
    <p class="err" data-edit-err hidden></p>
    <button class="btn b-ink" type="submit">Save changes</button>
  </form>`;
}
document.addEventListener("click", (e) => {
  const ed = e.target.closest("[data-edit]");
  if (ed) {
    const b = shown.find((x) => String(x.id) === ed.dataset.edit);
    if (b) { $("#sheet-body").innerHTML = editHTML(b); $("#sheet").scrollTop = 0; }
  }
  const c = e.target.closest("[data-edit-cancel]");
  if (c) openSheet(c.dataset.editCancel);
});
document.addEventListener("submit", async (e) => {
  const form = e.target.closest("[data-edit-form]");
  if (!form) return;
  e.preventDefault();
  const id = form.dataset.editForm;
  const data = Object.fromEntries(new FormData(form).entries());
  const err = $("[data-edit-err]", form);
  try {
    await api(`/api/admin/bookings/${id}`, "PATCH", data);
    // show the new details right away (also when opened from Customers), then refresh the list behind it
    const b = shown.find((x) => String(x.id) === id);
    const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
    const cents = data.price === undefined ? undefined : data.price === "" ? null : Math.round(Number(data.price) * 100);
    if (b) Object.assign(b, data, { start_min: toMin(data.start), end_min: toMin(data.end) },
      data.service !== undefined ? { service: data.service || null } : {},
      data.cleaners !== undefined ? { cleaners: data.cleaners === "" ? null : Number(data.cleaners) } : {},
      cents !== undefined ? { price_cents: cents, final_cents: cents } : {});
    openSheet(id);
    const list = shown;
    await loadBookings();
    if (!shown.some((x) => String(x.id) === id)) shown = list;
  } catch (x) {
    err.textContent = x.message;
    err.hidden = false;
  }
});
async function patchBooking(id, data) {
  await api(`/api/admin/bookings/${id}`, "PATCH", data);
  const b = shown.find((x) => String(x.id) === String(id));
  if (b) Object.assign(b, data, data.team ? { team: JSON.stringify(data.team) } : {}, "paid" in data ? { paid: data.paid ? 1 : 0 } : {});
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-team-name]");
  if (t) {
    const b = shown.find((x) => String(x.id) === t.dataset.id);
    const went = new Set(teamOf(b));
    went.has(t.dataset.teamName) ? went.delete(t.dataset.teamName) : went.add(t.dataset.teamName);
    await patchBooking(b.id, { team: [...went] });
    t.setAttribute("aria-pressed", String(went.has(t.dataset.teamName)));
  }
  const p = e.target.closest("[data-paid]");
  if (p) {
    const b = shown.find((x) => String(x.id) === p.dataset.paid);
    await patchBooking(b.id, { paid: !b.paid });
    p.setAttribute("aria-pressed", String(!!b.paid));
    p.textContent = b.paid ? "Paid ✓" : "Mark as paid";
  }
  const r = e.target.closest("[data-record-save]");
  if (r) {
    await patchBooking(r.dataset.recordSave, { record_note: $(`[data-record="${r.dataset.recordSave}"]`).value });
    r.textContent = "Saved ✓";
    setTimeout(() => (r.textContent = "Save note"), 1500);
  }
  const iv = e.target.closest("[data-invoice]");
  if (iv) {
    const b = await api(`/api/admin/bookings/${iv.dataset.invoice}/invoice`, "POST");
    const i = shown.findIndex((x) => String(x.id) === String(b.id));
    if (i >= 0) shown[i] = b;
    showInvoice(b);
  }
});
document.addEventListener("change", async (e) => {
  const f = e.target.closest("[data-final]");
  if (f) await patchBooking(f.dataset.final, { final_cents: f.value === "" ? null : Math.round(Number(f.value) * 100) });
});

// ---------- invoice (print or save as PDF) ----------
function showInvoice(b) {
  const nl = b.lang !== "en";
  const L = (n, e) => (nl ? n : e);
  const biz = cfg.business || {};
  const vatRate = Number(cfg.params?.vatRate ?? 0.09);
  const total = (finalCents(b) || 0) / 100;
  const excl = Math.round((total / (1 + vatRate)) * 100) / 100;
  const vat = Math.round((total - excl) * 100) / 100;
  const money = (n) => "€ " + n.toFixed(2).replace(".", nl ? "," : ".");
  const d = (iso) => new Date(iso + "T12:00:00").toLocaleDateString(nl ? "nl-NL" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  const svc = { regular: L("Reguliere schoonmaak", "Regular Cleaning"), deep: L("Dieptereiniging", "Deep Detailed Cleaning"), move: L("Verhuisschoonmaak, leeg", "Move-in/out Cleaning, empty"), move_furnished: L("Verhuisschoonmaak, gemeubileerd", "Move-in/out Cleaning, furnished") }[b.service] || L("Schoonmaak", "Cleaning");
  $("#sheet-body").innerHTML = `<div class="no-print inv-bar">
      <button type="button" class="sh-back" data-reopen="${b.id}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>Booking</button>
      <button type="button" class="btn b-ink small" onclick="window.print()">Print or save as PDF</button>
    </div>
    <article class="invoice">
      <header class="inv-top">
        <img src="/img/logo-dark.svg" alt="Whistle Cleaning Service" width="176" height="45">
        <h2>${L("Factuur", "Invoice")}</h2>
      </header>
      <div class="inv-parties">
        <div><b>Whistle Cleaning Service</b><br>${L("een handelsnaam van", "a trade name of")} Whistle Solutions<br>${esc(biz.address || "").replace(", ", "<br>")}<br>KvK ${esc(biz.kvk || "")}<br>${L("Btw", "VAT")} ${esc(biz.vat || "")}${biz.phone ? "<br>" + esc(biz.phone) : ""}${biz.email ? "<br>" + esc(biz.email) : ""}</div>
        <div><b>${L("Aan", "To")}</b><br>${esc(b.name || "")}<br>${esc(b.address || "").replace(/, /g, "<br>")}${b.email ? "<br>" + esc(b.email) : ""}</div>
      </div>
      <dl class="inv-meta">
        <dt>${L("Factuurnummer", "Invoice number")}</dt><dd>${esc(b.invoice_no)}</dd>
        <dt>${L("Factuurdatum", "Invoice date")}</dt><dd>${d(b.invoice_date)}</dd>
        <dt>${L("Datum schoonmaak", "Date of cleaning")}</dt><dd>${d(b.date)}</dd>
        <dt>${L("Referentie", "Reference")}</dt><dd>${esc(b.ref || "")}</dd>
      </dl>
      <table class="inv-lines">
        <thead><tr><th>${L("Omschrijving", "Description")}</th><th>${L("Bedrag", "Amount")}</th></tr></thead>
        <tbody>
          <tr><td>${esc(svc)}<br><small>${d(b.date)}, ${toHHMM(b.start_min)}–${toHHMM(b.end_min)}${b.address ? " · " + esc(b.address) : ""}</small></td><td>${money(excl)}</td></tr>
        </tbody>
        <tfoot>
          <tr><td>${L("Subtotaal excl. btw", "Subtotal excl. VAT")}</td><td>${money(excl)}</td></tr>
          <tr><td>${L("Btw", "VAT")} ${String(vatRate * 100).replace(".", nl ? "," : ".")}%</td><td>${money(vat)}</td></tr>
          <tr class="inv-total"><td>${L("Totaal", "Total")}</td><td>${money(total)}</td></tr>
        </tfoot>
      </table>
      <p class="inv-pay">${b.paid ? `<b>${L("Voldaan. Bedankt!", "Paid. Thank you!")}</b>`
        : biz.iban ? L(`Graag binnen 14 dagen betalen op ${esc(biz.iban)} t.n.v. Whistle Solutions, onder vermelding van ${esc(b.invoice_no)}.`, `Please pay within 14 days to ${esc(biz.iban)} in the name of Whistle Solutions, quoting ${esc(b.invoice_no)}.`)
        : L("Graag binnen 14 dagen betalen.", "Please pay within 14 days.")}</p>
    </article>`;
  $("#sheet").scrollTop = 0;
}
document.addEventListener("click", (e) => { const r = e.target.closest("[data-reopen]"); if (r) openSheet(r.dataset.reopen); });

let sheetId = null;
function openSheet(id) {
  const b = shown.find((x) => String(x.id) === String(id));
  if (!b) return closeSheet();
  sheetId = String(id);
  $("#sheet-body").innerHTML = detailHTML(b);
  $("#sheet").hidden = false;
  document.body.classList.add("noscroll");
  $("#sheet").scrollTop = 0;
}
function closeSheet() {
  sheetId = null;
  $("#sheet").hidden = true;
  document.body.classList.remove("noscroll");
}
document.addEventListener("click", (e) => {
  const o = e.target.closest("[data-open]");
  if (o) openSheet(o.dataset.open);
  if (e.target.closest("[data-close]")) closeSheet();
});
// the Add form opens as a sheet on phones
$("#fab").addEventListener("click", () => { $("#addsec").classList.add("open"); document.body.classList.add("noscroll"); });
const closeAdd = () => { $("#addsec").classList.remove("open"); document.body.classList.remove("noscroll"); };
$("#add-close").addEventListener("click", closeAdd);
document.addEventListener("click", (e) => { if (e.target.closest("[data-logout]")) logout(); });
const longDate = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

async function loadBookings() {
  $("#list-filters").hidden = phone() && view !== "list";
  if (view === "cal") return loadCalendar();
  if (view === "week" || view === "day") return loadWeek();
  const { bookings } = await api(`/api/admin/bookings?from=${$("#f-from").value}&to=${$("#f-to").value}`);
  setPending(bookings);
  let show = $("#f-cancelled").checked ? bookings : bookings.filter((b) => b.status !== "cancelled");
  shown = show;
  if (pendingOnly) show = show.filter((b) => b.status === "pending" && b.kind !== "block");
  $("#pend-note").hidden = !pendingOnly;
  if (!show.length) { $("#booking-list").innerHTML = `<p class="hint">${pendingOnly ? "Nothing waiting for you." : "No bookings in this period."}</p>`; return; }
  const byDate = {};
  for (const b of show) (byDate[b.date] ||= []).push(b);
  $("#booking-list").innerHTML = Object.entries(byDate).map(([d, list]) =>
    `<h3 class="dayh">${longDate(d)}</h3>${list.map(card).join("")}`).join("");
}

// month grid, Monday first; click a day to see its bookings below
async function loadCalendar() {
  const first = calMonth + "-01";
  const dow = (new Date(first + "T12:00:00Z").getUTCDay() + 6) % 7;
  const start = addDays(first, -dow);
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const { bookings } = await api(`/api/admin/bookings?from=${days[0]}&to=${days[41]}`);
  setPending(bookings);
  const show = $("#f-cancelled").checked ? bookings : bookings.filter((b) => b.status !== "cancelled");
  shown = show;
  const byDate = {};
  for (const b of show) (byDate[b.date] ||= []).push(b);
  $("#cal-title").textContent = new Date(first + "T12:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const max = 3;
  $("#cal-grid").innerHTML = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((w) => `<div class="wd">${w}</div>`).join("") +
    days.map((d) => {
      const list = byDate[d] || [];
      const cls = [d.slice(0, 7) !== calMonth && "out", d === today() && "today"].filter(Boolean).join(" ");
      return `<button type="button" class="cday ${cls}" data-day="${d}" aria-pressed="${d === calDay}" aria-label="${longDate(d)}, ${list.length} bookings">
        <span class="dn">${Number(d.slice(8))}</span>
        ${list.slice(0, max).map((b) => `<span class="cev st-${b.status} ${b.kind === "block" ? "block" : ""}">${toHHMM(b.start_min)} ${esc(b.kind === "block" ? "Blocked" : b.name || "")}</span>`).join("")}
        ${list.length > max ? `<span class="cmore">+${list.length - max} more</span>` : ""}
      </button>`;
    }).join("");
  const list = byDate[calDay] || [];
  $("#cal-dayh").textContent = longDate(calDay);
  $("#cal-day").innerHTML = list.length ? list.map(card).join("") : `<p class="hint">No bookings on this day.</p>`;
}

// week timeline: a row per day, 07:00–22:30 across, each booking a bar as long as the job
const T0 = 7 * 60, T1 = 22 * 60 + 30;
const phone = () => matchMedia("(max-width: 700px)").matches;
const mondayOf = (d) => addDays(d, -((new Date(d + "T12:00:00Z").getUTCDay() + 6) % 7));
async function loadWeek() {
  const isDay = view === "day";
  const start = mondayOf(wkDay);
  const week = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const { bookings } = await api(`/api/admin/bookings?from=${week[0]}&to=${week[6]}`);
  setPending(bookings);
  const show = $("#f-cancelled").checked ? bookings : bookings.filter((b) => b.status !== "cancelled");
  shown = show;
  const fmt = (d, o) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", o);
  $("#wk-title").textContent = isDay ? fmt(wkDay, { weekday: phone() ? "short" : "long", day: "numeric", month: "long" })
    : `${fmt(week[0], { day: "numeric", month: "short" })} – ${fmt(week[6], { day: "numeric", month: "short", year: phone() ? undefined : "numeric" })}`;
  const nowMin = (() => { const [h, m] = new Date().toLocaleTimeString("en-GB", { timeZone: "Europe/Amsterdam", hour12: false }).split(":").map(Number); return h * 60 + m; })();
  const dayList = show.filter((b) => b.date === wkDay).sort((a, b) => a.start_min - b.start_min);
  if (isDay) {
    // the week as a strip of days with dots, then one day with hours going down
    const dots = (d) => show.filter((b) => b.date === d).slice(0, 3).map((b) => `<i class="dot st-${b.kind === "block" ? "block" : b.status}"></i>`).join("");
    const strip = `<div class="strip">${week.map((d) => `<button type="button" data-wkday="${d}" aria-pressed="${d === wkDay}" class="${d === today() ? "today" : ""}" aria-label="${fmt(d, { weekday: "long", day: "numeric", month: "long" })}"><small>${fmt(d, { weekday: "short" }).toUpperCase()}</small><b>${Number(d.slice(8))}</b><span>${dots(d)}</span></button>`).join("")}</div>`;
    $("#wk-grid").className = "wk-day";
    $("#wk-grid").innerHTML = strip + `<div class="card dcol">${dayColumn(dayList, nowMin)}</div>`;
  } else if (phone()) {
    $("#wk-grid").className = "wk-cols card";
    $("#wk-grid").innerHTML = weekColumns(week, show, nowMin, fmt);
  } else {
    $("#wk-grid").className = "gantt";
    $("#wk-grid").innerHTML = gantt(week, show, nowMin, fmt);
  }
  $(".wk-hint").hidden = isDay;
  // below: the chosen day's bookings (tap to open)
  $("#wk-dayh").hidden = phone() && !isDay;
  $("#wk-dayh").textContent = longDate(wkDay);
  $("#wk-detail").hidden = phone() && !isDay;
  $("#wk-detail").innerHTML = dayList.length ? dayList.map(card).join("") : `<p class="hint">No bookings on this day.</p>`;
}
// computer: a row per day, hours across
function gantt(days, show, nowMin, fmt) {
  const span = T1 - T0, pct = (m) => ((Math.min(Math.max(m, T0), T1) - T0) / span) * 100;
  const hours = [];
  for (let h = 7; h <= 22; h++) hours.push(`<span class="ghour" style="left: ${pct(h * 60)}%">${String(h).padStart(2, "0")}</span>`);
  const grid = `--hour: ${(60 / span) * 100}%; --off: 0`;
  const rows = days.map((d) => {
    const list = show.filter((b) => b.date === d).sort((a, b) => a.start_min - b.start_min);
    // overlapping bookings (several teams, or a block) go on separate lanes
    const lanes = [];
    const placed = list.map((b) => {
      let lane = lanes.findIndex((end) => end <= b.start_min);
      if (lane < 0) { lane = lanes.length; lanes.push(0); }
      lanes[lane] = b.end_min;
      return [b, lane];
    });
    const height = Math.max(1, lanes.length) * 42 + 10;
    const bars = placed.map(([b, lane]) => {
      const label = b.kind === "block" ? "Blocked" + (b.notes ? " · " + b.notes : "") : `${b.name || ""} · ${SVC_LABEL[b.service] || ""}`;
      return `<button type="button" class="gbar st-${b.status} ${b.kind === "block" ? "block" : ""}" data-bar="${b.id}"
        style="left: ${pct(b.start_min)}%; width: ${Math.max(pct(b.end_min) - pct(b.start_min), 1.5)}%; top: ${6 + lane * 42}px"
        title="${toHHMM(b.start_min)}–${toHHMM(b.end_min)} ${esc(label)}">${toHHMM(b.start_min)} ${esc(label)}</button>`;
    }).join("");
    const now = d === today() && nowMin >= T0 && nowMin <= T1 ? `<span class="gnow" style="left: ${pct(nowMin)}%"></span>` : "";
    return `<div class="grow"><button type="button" class="glabel ${d === today() ? "today" : ""}" data-wkday="${d}" aria-pressed="${d === wkDay}">
      ${fmt(d, { weekday: "short", day: "numeric", month: "short" })}<small>${list.length ? list.length + (list.length === 1 ? " booking" : " bookings") : "Free"}</small></button>
      <div class="gtrack" style="${grid}; min-height: ${height}px">${bars}${now}</div></div>`;
  }).join("");
  return `<div class="grow ghead"><div class="glabel"></div><div class="gtrack">${hours.join("")}</div></div>${rows}`;
}
// phone: 7 narrow columns, hours going down
function weekColumns(days, show, nowMin, fmt) {
  const PX = 38, y = (m) => Math.round(((Math.min(Math.max(m, T0), T1) - T0) / 60) * PX) + 10;
  const col = (i) => `calc(34px + (100% - 34px) * ${i} / 7)`;
  const head = `<div class="wc-head"><span></span>${days.map((d) => `<button type="button" data-dayview="${d}" aria-label="Open ${fmt(d, { weekday: "long", day: "numeric", month: "long" })}"><small>${fmt(d, { weekday: "short" }).slice(0, 2).toUpperCase()}</small><b class="${d === today() ? "today" : ""}">${Number(d.slice(8))}</b></button>`).join("")}</div>`;
  const lines = Array.from({ length: 16 }, (_, i) => `<div class="wc-h ${i % 2 ? "odd" : ""}" style="top: ${y(T0 + i * 60)}px">${i % 2 ? "" : `<span>${String(7 + i).padStart(2, "0")}</span>`}</div>`).join("");
  const cols = days.map((_, i) => `<span class="wc-col" style="left: ${col(i)}"></span>`).join("");
  const blocks = days.map((d, i) => show.filter((b) => b.date === d).map((b) => {
    const block = b.kind === "block";
    return `<button type="button" class="wc-b st-${b.status} ${block ? "block" : ""}" data-open="${b.id}" aria-label="${fmt(d, { weekday: "long" })} ${toHHMM(b.start_min)}–${toHHMM(b.end_min)} ${esc(block ? "blocked" : b.name || "")}"
      style="left: calc(34px + (100% - 34px) * ${i} / 7 + 1px); width: calc((100% - 34px) / 7 - 3px); top: ${y(b.start_min) + 1}px; height: ${Math.max(y(b.end_min) - y(b.start_min) - 2, 26)}px">
      <b>${toHHMM(b.start_min)}</b><span>${esc(block ? "Blocked" : String(b.name || "").split(" ")[0])}</span></button>`;
  }).join("")).join("");
  const ti = days.indexOf(today());
  const now = ti >= 0 && nowMin >= T0 && nowMin <= T1 ? `<span class="wc-now" style="left: ${col(ti)}; width: calc((100% - 34px) / 7); top: ${y(nowMin)}px"></span>` : "";
  return head + `<div class="wc-body" style="height: ${y(T1) + 10}px">${lines}${cols}${blocks}${now}</div>`;
}
// on a phone: one day, hours going down, each booking a block as tall as the job
function dayColumn(list, nowMin) {
  const PX = 52; // pixels per hour
  const y = (m) => ((Math.min(Math.max(m, T0), T1) - T0) / 60) * PX;
  list = [...list].sort((a, b) => a.start_min - b.start_min);
  const lanes = [];
  const placed = list.map((b) => {
    let lane = lanes.findIndex((end) => end <= b.start_min);
    if (lane < 0) { lane = lanes.length; lanes.push(0); }
    lanes[lane] = b.end_min;
    return [b, lane];
  });
  const n = Math.max(1, lanes.length);
  const lines = [];
  for (let h = 7; h <= 22; h++) lines.push(`<div class="vh" style="top: ${y(h * 60)}px"><span>${String(h).padStart(2, "0")}:00</span></div>`);
  const blocks = placed.map(([b, lane]) => {
    const label = b.kind === "block" ? "Blocked" + (b.notes ? " · " + b.notes : "") : `${b.name || ""}`;
    const sub = b.kind === "block" ? "" : `<small>${SVC_LABEL[b.service] || ""}</small>`;
    return `<button type="button" class="gbar vbarb st-${b.status} ${b.kind === "block" ? "block" : ""}" data-bar="${b.id}"
      style="top: ${y(b.start_min)}px; height: ${Math.max(y(b.end_min) - y(b.start_min) - 3, 22)}px; left: calc(52px + (100% - 56px) * ${lane / n}); width: calc((100% - 56px) / ${n} - 4px)">
      <b>${toHHMM(b.start_min)}–${toHHMM(b.end_min)}</b> ${esc(label)}${sub}</button>`;
  }).join("");
  const now = wkDay === today() && nowMin >= T0 && nowMin <= T1 ? `<span class="vnow" style="top: ${y(nowMin)}px"></span>` : "";
  return `<div class="vday" style="height: ${y(T1) + 8}px">${lines.join("")}${blocks}${now}</div>`;
}

const moveWeek = (n) => { wkDay = addDays(wkDay, view === "day" ? n : n * 7); loadWeek(); };
$("#wk-prev").addEventListener("click", () => moveWeek(-1));
$("#wk-next").addEventListener("click", () => moveWeek(1));
$("#wk-today").addEventListener("click", () => { wkDay = today(); loadWeek(); });
$("#wk-grid").addEventListener("click", (e) => {
  const dv = e.target.closest("[data-dayview]");
  if (dv) { wkDay = dv.dataset.dayview; $('#b-view [data-view="day"]').click(); return; }
  const bar = e.target.closest("[data-bar]");
  if (bar) { openSheet(bar.dataset.bar); return; }
  const day = e.target.closest("[data-wkday]");
  if (day && view === "day") { wkDay = day.dataset.wkday; loadWeek(); return; }
  if (day) wkDay = day.dataset.wkday;
  else return;
  loadWeek().then(() => $("#wk-dayh").scrollIntoView({ behavior: "smooth", block: "start" }));
});
let wasPhone = phone();
addEventListener("resize", () => { if (phone() !== wasPhone) { wasPhone = phone(); loadBookings(); } });

$$("#b-view button").forEach((b) => b.addEventListener("click", () => {
  view = b.dataset.view;
  if (view !== "list") pendingOnly = false;
  $$("#b-view button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  $("#booking-week").hidden = view !== "week" && view !== "day";
  $("#booking-list").hidden = view !== "list";
  $("#booking-cal").hidden = view !== "cal";
  $("#f-from").closest("label").hidden = $("#f-to").closest("label").hidden = view !== "list";
  loadBookings();
}));
const moveMonth = (n) => {
  const [y, m] = calMonth.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  calMonth = d.toISOString().slice(0, 7);
  calDay = calMonth === today().slice(0, 7) ? today() : calMonth + "-01";
  loadCalendar();
};
$("#cal-prev").addEventListener("click", () => moveMonth(-1));
$("#cal-next").addEventListener("click", () => moveMonth(1));
$("#cal-today").addEventListener("click", () => { calMonth = today().slice(0, 7); calDay = today(); loadCalendar(); });
$("#cal-grid").addEventListener("click", (e) => {
  const d = e.target.closest("[data-day]");
  if (!d) return;
  calDay = d.dataset.day;
  if (calDay.slice(0, 7) !== calMonth) calMonth = calDay.slice(0, 7);
  loadCalendar().then(() => $("#cal-dayh").scrollIntoView({ behavior: "smooth", block: "start" }));
});

// add one booking to a calendar app: download an .ics file
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-ics]");
  if (!a) return;
  e.preventDefault();
  const b = shown.find((x) => String(x.id) === a.dataset.ics);
  if (!b) return;
  const url = URL.createObjectURL(new Blob([calendar([b], "Whistle booking")], { type: "text/calendar" }));
  Object.assign(document.createElement("a"), { href: url, download: `whistle-${b.ref || b.id}.ics` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

// subscribe to all bookings
async function loadFeed() {
  const { url } = await api("/api/admin/calendar-feed");
  $("#feed-apple").href = url.replace(/^https?:/, "webcal:");
  $("#feed-google").href = "https://calendar.google.com/calendar/r?cid=" + encodeURIComponent(url.replace(/^https?:/, "webcal:"));
  $("#feed-copy").onclick = async () => {
    try { await navigator.clipboard.writeText(url); $("#feed-copy").textContent = "Copied"; } catch { prompt("Calendar address:", url); }
  };
}

document.addEventListener("click", async (e) => {
  const s = e.target.closest("[data-status]");
  if (s) {
    await api(`/api/admin/bookings/${s.dataset.id}`, "PATCH", { status: s.dataset.status });
    const open = sheetId;
    await loadBookings();
    if (open) openSheet(open);
  }
  const d = e.target.closest("[data-del-booking]");
  if (d && confirm("Delete this entry? Choose Cancelled instead if you want to keep a record.")) {
    await api(`/api/admin/bookings/${d.dataset.delBooking}`, "DELETE");
    closeSheet();
    loadBookings();
  }
  const k = e.target.closest("[data-kind]");
  if (k) {
    $$("[data-kind]").forEach((b) => b.setAttribute("aria-pressed", String(b === k)));
    $("#booking-fields").hidden = k.dataset.kind === "block";
  }
});
["#f-from", "#f-to", "#f-cancelled"].forEach((s) => $(s).addEventListener("change", loadBookings));

$("#manual").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  const kind = $("[data-kind][aria-pressed=true]").dataset.kind;
  try {
    await api("/api/admin/bookings", "POST", { ...Object.fromEntries(new FormData(f).entries()), kind });
    f.reset();
    $("#manual-error").hidden = true;
    closeAdd();
    loadBookings();
  } catch (err) {
    $("#manual-error").textContent = err.message;
    $("#manual-error").hidden = false;
  }
});

// ---------- photos ----------
const SITE_PHOTOS = [
  ["hero", "Home: main photo", "Top of the home page"],
  ["why", "Home: Why Whistle", "Next to the 'Why Whistle' text"],
  ["regular", "Regular Cleaning", "Service card and Services page"],
  ["deep", "Deep Detailed Cleaning", "Service card and Services page"],
  ["move", "Move-in/out Cleaning", "Service card, Services page and the band near the bottom"],
];
let photoVersions = {};

// big photos are made smaller before upload (max 1800 px, JPG)
async function shrink(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1800 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob(res, "image/jpeg", 0.85));
}

function photoCard(slot, label, hint, isPair) {
  const v = photoVersions[slot];
  const src = v ? `/photo/${slot}?v=${v}` : isPair ? "" : `/photo/${slot}`;
  return `<div class="photo">
    <div class="pic${src ? "" : " empty"}">${src ? `<img src="${src}" alt="">` : "No photo yet"}</div>
    <b>${esc(label)}</b>${hint ? `<small>${esc(hint)}</small>` : ""}
    <div class="row">
      <label class="btn b-line-d small">${src ? "Replace" : "Upload"}<input type="file" accept="image/*" data-slot="${slot}" hidden></label>
      ${v ? `<button type="button" class="btn b-line-d small" data-del-photo="${slot}">${isPair ? "Remove" : "Use default"}</button>` : ""}
    </div>
  </div>`;
}

async function loadPhotos() {
  photoVersions = (await api("/api/admin/photos")).photos;
  $("#photos-site").innerHTML = SITE_PHOTOS.map(([s, l, h]) => photoCard(s, l, h, false)).join("");
  $("#photos-ba").innerHTML = ["regular", "deep", "move"].map((svc) => `<div class="ba-row"><b>${SVC_LABEL[svc].replace(", empty", "")}</b>
    ${photoCard(`ba-${svc}-before`, "Before", "", true)}${photoCard(`ba-${svc}-after`, "After", "", true)}</div>`).join("");
  $("#photos-gal").innerHTML = ["regular", "deep", "move"].map((svc) => `<div class="gal-row"><b>${SVC_LABEL[svc].replace(", empty", "")}</b>
    <div class="gal-grid">${[1, 2, 3, 4, 5, 6].map((n) => photoCard(`gal-${svc}-${n}`, "Photo " + n, "", true)).join("")}</div></div>`).join("");
}

document.addEventListener("change", async (e) => {
  const inp = e.target.closest("input[data-slot]");
  if (!inp?.files[0]) return;
  inp.closest("label").firstChild.textContent = "Uploading…";
  try {
    const res = await fetch(`/api/admin/photos/${inp.dataset.slot}`, {
      method: "PUT", headers: { authorization: "Bearer " + token, "content-type": "image/jpeg" }, body: await shrink(inp.files[0]),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Upload failed");
  } catch (err) {
    alert(err.message);
  }
  loadPhotos();
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-del-photo]");
  if (!b || !confirm("Remove this photo?")) return;
  await api(`/api/admin/photos/${b.dataset.delPhoto}`, "DELETE");
  loadPhotos();
});

// ---------- customers ----------
// One customer per phone number (or email when there is no phone), built from all their bookings.
let customers = [];
const custKey = (b) => { const d = String(b.phone || "").replace(/\D/g, "").replace(/^0031|^31/, "0"); return d.length >= 9 ? "p" + d : b.email ? "e" + b.email.toLowerCase() : "n" + (b.name || "").toLowerCase(); };
async function loadCustomers() {
  const { bookings } = await api("/api/admin/bookings?from=2000-01-01&to=9999-12-31");
  shown = bookings;
  const map = new Map();
  for (const b of bookings.filter((x) => x.kind !== "block").sort((a, b) => (a.date + a.start_min).localeCompare(b.date + b.start_min))) {
    const k = custKey(b);
    const c = map.get(k) || { key: k, bookings: [] };
    c.bookings.push(b);
    Object.assign(c, { name: b.name || c.name, phone: b.phone || c.phone, email: b.email || c.email, address: b.address || c.address });
    map.set(k, c);
  }
  customers = [...map.values()].map((c) => {
    const live = c.bookings.filter((b) => b.status !== "cancelled");
    const done = live.filter((b) => b.status === "done");
    return { ...c, done: done.length, count: live.length, spent: done.reduce((n, b) => n + (finalCents(b) || 0), 0) / 100,
      next: live.find((b) => b.date >= today() && b.status !== "done")?.date, last: done.at(-1)?.date, first: c.bookings[0]?.date };
  }).sort((a, b) => (a.next || "9999").localeCompare(b.next || "9999") || (b.last || "").localeCompare(a.last || ""));
  renderCustomers();
}
const shortDate = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
function renderCustomers() {
  const q = $("#c-search").value.trim().toLowerCase();
  const list = customers.filter((c) => !q || [c.name, c.phone, c.email, c.address].join(" ").toLowerCase().includes(q));
  $("#c-sum").textContent = `${customers.length} customer${customers.length === 1 ? "" : "s"} · ${eur(customers.reduce((n, c) => n + c.spent, 0))} from finished cleans`;
  $("#c-list").innerHTML = list.length ? list.map((c) => `<button type="button" class="cust" data-cust="${esc(c.key)}">
      <span class="cust-main"><b>${esc(c.name || "—")}</b><span class="muted">${esc([c.phone, area(c)].filter(Boolean).join(" · "))}</span></span>
      <span class="cust-side"><span>${c.count} appointment${c.count === 1 ? "" : "s"}</span><small>${c.next ? "Next " + shortDate(c.next) : c.last ? "Last " + shortDate(c.last) : ""}</small></span>
    </button>`).join("") : `<p class="hint">${q ? "No customer matches." : "No customers yet. They appear here after their first booking."}</p>`;
}
function showCustomer(key) {
  const c = customers.find((x) => x.key === key);
  if (!c) return;
  const maps = c.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}` : "";
  const appts = [...c.bookings].reverse().map((b) => {
    const went = teamOf(b);
    const extra = [went.length ? "Went: " + went.join(", ") : "", b.invoice_no ? `Invoice ${b.invoice_no}${b.paid ? " · paid" : ""}` : "", finalCents(b) != null ? eur(finalCents(b) / 100) : ""].filter(Boolean).join(" · ");
    return `<button type="button" class="mini st-${b.status}" data-open="${b.id}">
      <span class="mini-top"><b>${shortDate(b.date)} · ${toHHMM(b.start_min)}</b><span class="chip st-${b.status}">${STATUS_LABEL[b.status]}</span></span>
      <span class="mini-name">${esc(SVC_LABEL[b.service] || "Cleaning")}</span>
      ${extra ? `<span class="mini-sub">${esc(extra)}</span>` : ""}
      ${b.record_note ? `<span class="mini-note">${esc(b.record_note)}</span>` : ""}</button>`;
  }).join("");
  $("#sheet-body").innerHTML = `<button type="button" class="sh-back" data-close><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>Customers</button>
    <section class="card sh-head"><h2 class="sh-time" style="font-size: 32px">${esc(c.name || "—")}</h2><span class="muted">Customer since ${shortDate(c.first)}</span></section>
    <div class="sh-acts">
      ${c.phone ? act("tel:" + esc(c.phone), "Call", "call") + act("https://wa.me/" + intlPhone(c.phone), "WhatsApp", "wa", 'target="_blank" rel="noopener"') : ""}
      ${maps ? act(maps, "Route", "route", 'target="_blank" rel="noopener"') : ""}
    </div>
    <section class="card sh-rows">
      <div class="sh-row"><span>Phone</span><span>${c.phone ? `<a href="tel:${esc(c.phone)}">${esc(c.phone)}</a>` : "—"}</span></div>
      <div class="sh-row"><span>Email</span><span>${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : "—"}</span></div>
      <div class="sh-row"><span>Address</span><span>${esc(c.address || "—")}</span></div>
    </section>
    <div class="cust-stats">
      <div><b>${c.count}</b><span>Appointments</span></div><div><b>${c.done}</b><span>Finished</span></div><div><b>${eur(c.spent)}</b><span>Charged</span></div>
    </div>
    <h3 class="dayh" style="margin: 8px 0 0">Appointments</h3>
    ${appts}`;
  $("#sheet").hidden = false;
  document.body.classList.add("noscroll");
  $("#sheet").scrollTop = 0;
}
$("#c-search").addEventListener("input", renderCustomers);
document.addEventListener("click", (e) => { const c = e.target.closest("[data-cust]"); if (c) showCustomer(c.dataset.cust); });

// ---------- price checks: who used the calculator, and whether they booked ----------
const FREQ_SHORT = { oneoff: "once", weekly: "weekly", biweekly: "every 2 weeks", fourweekly: "every 4 weeks" };
async function loadPriceChecks() {
  const { estimates } = await api("/api/admin/estimates?days=" + vDays);
  const rows = estimates.map((r) => ({ ...r, i: JSON.parse(r.inputs || "{}"), o: JSON.parse(r.result || "{}") }));
  const booked = rows.filter((r) => r.booked_ref).length;
  const people = new Set(rows.map((r) => r.day + r.vid)).size;
  $("#pc-sum").textContent = `${rows.length} price check${rows.length === 1 ? "" : "s"} by ${people} visitor${people === 1 ? "" : "s"} in the last ${vDays} days · ${booked} became a booking.`;
  const list = $("#pc-only").checked ? rows.filter((r) => !r.booked_ref) : rows;
  $("#pc-list").innerHTML = list.length ? list.map((r) => `<div class="pc">
      <div class="pc-top"><b>${new Date(r.ts).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" })}</b>
        <span class="chip ${r.booked_ref ? "st-confirmed" : ""}">${r.booked_ref ? "Booked " + esc(r.booked_ref) : "Not booked"}</span></div>
      <div><b>${esc(SVC_LABEL[r.i.service] || "")}</b>${r.i.service === "regular" ? " · " + FREQ_SHORT[r.i.frequency] : ""} → <b>${r.o.price == null ? "price on request" : eur(r.o.price)}</b>${r.o.discountPct ? ` (${r.o.discountPct}% off)` : ""}${r.o.promoPct ? ` (${r.o.promoPct}% Christmas)` : ""}, ${Math.round((r.o.billableMinutes || 0) / 6) / 10} h work, ${r.o.cleaners} cleaner${r.o.cleaners > 1 ? "s" : ""}</div>
      <div class="muted">${esc(describeInputs(r.i))}</div>
    </div>`).join("") : `<p class="hint" style="margin: 0">Nothing here yet.</p>`;
}
$("#pc-only").addEventListener("change", loadPriceChecks);

// ---------- visitors ----------
let vDays = 30;
const nf = (n) => new Intl.NumberFormat("nl-NL").format(n || 0);
async function loadVisitors() {
  const v = await api("/api/admin/visits?days=" + vDays);
  const by = Object.fromEntries(v.perDay.map((d) => [d.day, d]));
  // every day in the period, also days without visitors
  const days = [];
  for (let d = v.from; d <= v.today; d = addDays(d, 1)) days.push(d);
  const yest = addDays(v.today, -1);
  const sum = (list) => list.reduce((a, d) => a + (by[d]?.visitors || 0), 0);
  const last7 = days.slice(-7);
  $("#v-stats").innerHTML = [
    ["hi", by[v.today]?.visitors, "Today"],
    ["", by[yest]?.visitors, "Yesterday"],
    ["", Math.round(sum(last7) / last7.length * 10) / 10, "Per day, last 7 days"],
    ["", sum(days), `Last ${vDays} days (daily uniques added up)`],
  ].map(([c, n, l]) => `<div class="vstat ${c}"><b>${nf(n)}</b><span>${l}</span></div>`).join("");
  const max = Math.max(1, ...days.map((d) => by[d]?.visitors || 0));
  const showLabel = (i) => days.length <= 31 || i % 7 === 0;
  $("#v-chart").innerHTML = days.map((d, i) => {
    const n = by[d]?.visitors || 0;
    const date = new Date(d + "T12:00:00");
    return `<div class="vbar${d === v.today ? " today" : ""}" title="${d}: ${n} unique visitors, ${by[d]?.views || 0} page views">
      ${n && (days.length <= 31) ? `<em>${n}</em>` : ""}<i style="height: ${(n / max) * 100}%"></i>
      <small>${showLabel(i) ? date.getDate() + "/" + (date.getMonth() + 1) : "&nbsp;"}</small></div>`;
  }).join("");
  const rows = (list, key, empty) => list.length ? list.map((r) => `<div class="vrow"><span>${esc(r[key])}</span><b>${nf(r.visitors)}</b></div>`).join("") : `<p class="hint" style="margin: 0">${empty}</p>`;
  $("#v-pages").innerHTML = rows(v.pages, "path", "No visits yet.");
  $("#v-refs").innerHTML = rows(v.refs, "ref", "No visitors from other sites yet. Direct visits and typed addresses are not listed here.");
  loadPriceChecks();
  $("#v-owner").textContent = localStorage.getItem("wc-owner") === "1" ? "✓ This device is not counted." : "This device is counted.";
}
$$("#v-range button").forEach((b) => b.addEventListener("click", () => {
  vDays = Number(b.dataset.days);
  $$("#v-range button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  loadVisitors();
}));

// ---------- start ----------
async function start() {
  try { localStorage.setItem("wc-owner", "1"); } catch {} // the owner's own visits are not counted on this device
  $("#login").hidden = true;
  $("#app").hidden = false;
  cfg = await api("/api/admin/config");
  saved = JSON.stringify(cfg);
  $("#f-from").value = today();
  $("#f-to").value = addDays(today(), 30);
  renderCalc();
  renderSettings();
  renderTestForm();
  runTest();
  loadBookings();
  loadPhotos();
  loadFeed();
}
if (token) start().catch(logout);
