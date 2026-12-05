import { estimate, UNITS, SERVICES, FREQUENCIES, toHHMM } from "./estimate.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let token = sessionStorage.getItem("wc-admin") || "";
let cfg = null; // draft config being edited
let saved = ""; // JSON of the saved config, to detect unsaved changes

const SVC_LABEL = { regular: "Regular", deep: "Deep", move: "Move-out (empty)", move_furnished: "Move-out (furnished)" };
const FREQ_LABEL = { oneoff: "one-off", weekly: "weekly", biweekly: "every 2 weeks", fourweekly: "every 4 weeks" };
const UNIT_LABEL = {
  job: "per job", kitchen: "per kitchen", bathroom: "per bathroom", toilet: "per separate toilet", bedroom: "per bedroom",
  living: "per living room", home: "per home", flight: "per stairs flight", window: "per window", balcony: "per balcony",
  storage: "per storage room", floor50: "per floor area (m² ÷ base)",
};
const AREAS = ["setup", "kitchen", "bathroom", "toilet", "bedroom", "living", "hallway", "windows", "balcony", "floors"];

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
$$(".tab").forEach((b) => b.addEventListener("click", () => {
  $$(".tab").forEach((x) => x.classList.toggle("on", x === b));
  $$(".panel").forEach((p) => (p.hidden = p.dataset.panel !== b.dataset.tab));
}));

// ---------- dirty / save ----------
function markDirty() {
  const d = JSON.stringify(cfg) !== saved;
  $("#dirty").hidden = !d;
  $("#save").hidden = !d;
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
  if (cfg && JSON.stringify(cfg) !== saved) { e.preventDefault(); e.returnValue = ""; }
});

// generic binding: inputs with data-path="a.b.c" edit cfg at that path
function getPath(obj, path) { return path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj); }
function setPath(obj, path, val) {
  const ks = path.split(".");
  let o = obj;
  for (const k of ks.slice(0, -1)) o = o[k] ??= {};
  o[ks.at(-1)] = val;
}
function field(label, path, type = "number", extra = "") {
  const v = getPath(cfg, path);
  return `<label class="num">${esc(label)}<input type="${type}" data-path="${path}" data-type="${type}" value="${v ?? ""}" ${extra}></label>`;
}
document.addEventListener("input", (e) => {
  const el = e.target;
  if (!el.dataset.path || !cfg) return;
  let v = el.value;
  if (el.dataset.type === "number") v = v === "" ? (el.dataset.nullable ? null : 0) : Number(v);
  setPath(cfg, el.dataset.path, v);
  markDirty();
});

// ---------- calculator ----------
function renderRates() {
  const parts = FREQUENCIES.map((f) => field(`Regular, ${FREQ_LABEL[f]}`, `services.regular.rates.${f}`, "number", 'step="0.5" min="0" placeholder="e.g. 34" data-nullable="1"'));
  for (const s of ["deep", "move", "move_furnished"]) parts.push(field(SVC_LABEL[s], `services.${s}.rate`, "number", 'step="0.5" min="0" placeholder="e.g. 45" data-nullable="1"'));
  $("#rates").innerHTML = parts.join("");
  $$("#rates input").forEach((i) => (i.dataset.nullable = "1"));
}
function renderServices() {
  $("#svc-table").innerHTML = `<tr><th>Service</th><th>Cleaners sent</th><th>Minimum hours billed</th></tr>` +
    SERVICES.map((s) => `<tr><td>${SVC_LABEL[s]}</td>
      <td><input type="number" min="1" max="6" data-path="services.${s}.cleaners" data-type="number" value="${cfg.services[s].cleaners}"></td>
      <td><input type="number" min="0" step="0.5" data-path="services.${s}.minHours" data-type="number" value="${cfg.services[s].minHours}"></td></tr>`).join("");
}
function renderParams() {
  $("#params").innerHTML = [
    field("Studio: room factor (bedroom + living)", "params.studioFactor", "number", 'step="0.05" min="0"'),
    field("Floor tasks: base m²", "params.floorBaseM2", "number", 'step="1" min="1"'),
    field("Pets factor", "params.petFactor", "number", 'step="0.05" min="1"'),
    field("Team efficiency (2+ cleaners)", "params.teamEfficiency", "number", 'step="0.05" min="0.1" max="1"'),
    field("Round time on site to (min)", "params.roundToMinutes", "number", 'step="5" min="5"'),
    field("VAT rate (0.09 = 9%)", "params.vatRate", "number", 'step="0.01" min="0" max="1"'),
    field("Condition: normal", "params.condition.normal", "number", 'step="0.05" min="0"'),
    field("Condition: needs extra work", "params.condition.dirty", "number", 'step="0.05" min="0"'),
    field("Condition: very dirty", "params.condition.very_dirty", "number", 'step="0.05" min="0"'),
  ].join("");
}
function renderAddons() {
  const ids = cfg.tasks.map((t) => t.id);
  $("#addon-table").innerHTML = `<tr><th>Key</th><th>Task</th><th>Multiply by</th><th>English</th><th>Dutch</th><th></th></tr>` +
    cfg.addons.map((a, i) => `<tr>
      <td><input data-path="addons.${i}.key" value="${esc(a.key)}" size="9"></td>
      <td><select data-path="addons.${i}.taskId">${ids.map((id) => `<option${id === a.taskId ? " selected" : ""}>${id}</option>`).join("")}</select></td>
      <td><select data-path="addons.${i}.per">${["kitchen", "bedroom", "bathroom", "job"].map((u) => `<option value="${u}"${u === a.per ? " selected" : ""}>${UNIT_LABEL[u]}</option>`).join("")}</select></td>
      <td><input data-path="addons.${i}.en" value="${esc(a.en)}"></td>
      <td><input data-path="addons.${i}.nl" value="${esc(a.nl)}"></td>
      <td><button class="x" data-del-addon="${i}" title="Remove">×</button></td></tr>`).join("");
}
function renderTasks() {
  const q = ($("#task-filter").value || "").toLowerCase();
  $("#task-table").innerHTML = `<thead><tr><th>ID</th><th>Area</th><th>Task (English)</th><th>Task (Dutch)</th><th>Min</th><th>Unit</th><th title="Regular">Reg</th><th title="Deep">Deep</th><th title="Move-out empty">Move</th><th title="Move-out furnished">Furn</th><th></th></tr></thead><tbody>` +
    cfg.tasks.map((t, i) => {
      if (q && !`${t.id} ${t.area} ${t.en} ${t.nl}`.toLowerCase().includes(q)) return "";
      return `<tr>
      <td><input data-path="tasks.${i}.id" value="${esc(t.id)}" size="4"></td>
      <td><select data-path="tasks.${i}.area">${AREAS.map((a) => `<option${a === t.area ? " selected" : ""}>${a}</option>`).join("")}</select></td>
      <td><input data-path="tasks.${i}.en" value="${esc(t.en)}"></td>
      <td><input data-path="tasks.${i}.nl" value="${esc(t.nl)}"></td>
      <td><input type="number" min="0" step="0.5" data-type="number" data-path="tasks.${i}.min" value="${t.min}" class="min"></td>
      <td><select data-path="tasks.${i}.unit">${UNITS.map((u) => `<option value="${u}"${u === t.unit ? " selected" : ""}>${UNIT_LABEL[u]}</option>`).join("")}</select></td>
      ${SERVICES.map((s) => `<td class="c"><input type="checkbox" data-flag="${i}.${s}"${t.in?.[s] ? " checked" : ""}></td>`).join("")}
      <td><button class="x" data-del-task="${i}" title="Remove">×</button></td></tr>`;
    }).join("") + "</tbody>";
}
function renderCalc() { renderRates(); renderServices(); renderParams(); renderAddons(); renderTasks(); }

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
  $("#task-table tbody tr:last-child input")?.focus();
});
$("#add-addon").addEventListener("click", () => {
  cfg.addons.push({ key: "addon" + (cfg.addons.length + 1), taskId: cfg.tasks[0].id, per: "kitchen", en: "New add-on", nl: "Nieuwe extra" });
  renderAddons();
  markDirty();
});
$("#reset").addEventListener("click", async () => {
  if (!confirm("Load the default values into the editor? Nothing changes for customers until you press Save changes.")) return;
  const d = await api("/api/admin/config/defaults");
  cfg.tasks = d.tasks; cfg.params = d.params; cfg.addons = d.addons;
  for (const s of SERVICES) { cfg.services[s].cleaners = d.services[s].cleaners; cfg.services[s].minHours = d.services[s].minHours; }
  renderCalc();
  markDirty();
});

// ---------- live test ----------
const TEST_FIELDS = [
  ["service", "select", SERVICES, "Service"], ["frequency", "select", FREQUENCIES, "Frequency (regular)"],
  ["studio", "check", null, "Studio"], ["bedrooms", "num", 1, "Bedrooms"], ["living", "num", 1, "Living rooms"],
  ["bathrooms", "num", 1, "Bathrooms"], ["toilets", "num", 1, "Separate toilets"], ["kitchens", "num", 1, "Kitchens"],
  ["m2", "num", 50, "m²"], ["windows", "num", 6, "Windows"], ["stairs", "num", 0, "Stairs (flights)"],
  ["balcony", "check", null, "Balcony"], ["storage", "check", null, "Storage room"], ["pets", "check", null, "Pets"],
  ["condition", "select", ["normal", "dirty", "very_dirty"], "Condition"],
];
function renderTestForm() {
  $("#test").innerHTML = TEST_FIELDS.map(([n, type, opt, label]) => {
    if (type === "select") return `<label class="num">${label}<select name="${n}">${opt.map((o) => `<option value="${o}">${SVC_LABEL[o] || FREQ_LABEL[o] || o}</option>`).join("")}</select></label>`;
    if (type === "check") return `<label class="check"><input type="checkbox" name="${n}"> ${label}</label>`;
    return `<label class="num">${label}<input type="number" name="${n}" value="${opt}" min="0"></label>`;
  }).join("") + `<div class="wide"><p class="label">Add-ons</p><div id="test-addons" class="checks"></div></div>`;
  renderTestAddons();
}
function renderTestAddons() {
  const on = new Set($$("#test-addons input:checked").map((i) => i.value));
  $("#test-addons").innerHTML = cfg.addons.map((a) => `<label class="check"><input type="checkbox" value="${esc(a.key)}"${on.has(a.key) ? " checked" : ""}> ${esc(a.en)}</label>`).join("");
}
function runTest() {
  if (!cfg || !$("#test").elements.service) return;
  renderTestAddons();
  const f = $("#test").elements;
  const inputs = {};
  for (const [n, type] of TEST_FIELDS) inputs[n] = type === "check" ? f[n].checked : type === "num" ? +f[n].value : f[n].value;
  inputs.addons = $$("#test-addons input:checked").map((i) => i.value);
  const e = estimate(cfg, inputs);
  const hm = (m) => `${Math.floor(m / 60)}h ${String(Math.round(m % 60)).padStart(2, "0")}m`;
  $("#test-out").innerHTML = `
    <table class="tbl out">
      <tr><td>Task time</td><td>${e.baseMinutes} min</td></tr>
      <tr><td>Add-ons</td><td>${e.addonMinutes} min ${e.addonsApplied.length ? "(" + e.addonsApplied.join(", ") + ")" : ""}</td></tr>
      <tr><td>× condition · × pets</td><td>${e.factor.condition} · ${e.factor.pets}</td></tr>
      <tr><td>Work, one cleaner</td><td>${e.workMinutes} min (${hm(e.workMinutes)})</td></tr>
      <tr><td>Billed (after minimum)</td><td><b>${e.billableMinutes} min (${hm(e.billableMinutes)})</b></td></tr>
      <tr><td>Cleaners · on site</td><td>${e.cleaners} · ${hm(e.onSiteMinutes)}</td></tr>
      <tr><td>Rate (excl. VAT)</td><td>${e.rate === null ? "<i>not set</i>" : "€" + e.rate + "/h"}</td></tr>
      <tr><td>Price excl. VAT · VAT</td><td>${e.price === null ? "—" : "€" + e.priceExcl.toFixed(2) + " · €" + e.vat.toFixed(2)}</td></tr>
      <tr class="big"><td>Customer sees (incl. VAT)</td><td>${e.price === null ? "Price on request" : "€" + e.price.toFixed(2)}</td></tr>
    </table>
    <p class="hint">${e.included.length} tasks included.</p>`;
}
$("#test").addEventListener("input", runTest);
$("#test").addEventListener("change", runTest);

// ---------- settings ----------
function renderSettings() {
  $("#booking-settings").innerHTML = [
    field("Opening time", "booking.open", "time"),
    field("Last start time", "booking.close", "time"),
    field("Latest finish (job incl. all cleaners must be done by)", "booking.latestEnd", "time"),
    field("Start times every (min)", "booking.stepMinutes", "number", 'step="15" min="15"'),
    field("Minimum notice (hours)", "booking.leadHours", "number", 'step="1" min="0"'),
    field("Teams working at the same time", "booking.teams", "number", 'step="1" min="1"'),
    field("Bookable days ahead", "booking.maxDaysAhead", "number", 'step="1" min="1"'),
  ].join("");
  $("#business-settings").innerHTML = [
    field("Email", "business.email", "email"),
    field("Phone", "business.phone", "tel"),
    field("WhatsApp number", "business.whatsapp", "tel"),
    field("KvK number", "business.kvk", "text"),
    field("VAT number", "business.vat", "text"),
    field("Business address (shown in the footer)", "business.address", "text"),
    field("Service area", "business.serviceArea", "text"),
  ].join("");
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
    renderCalc(); renderSettings(); renderTestForm(); markDirty();
    alert("Loaded. Press Save changes to apply it.");
  } catch (err) {
    alert("Could not read this file: " + err.message);
  }
});

// ---------- bookings ----------
const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Amsterdam" });
const addDays = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);

async function loadBookings() {
  const from = $("#f-from").value, to = $("#f-to").value;
  const { bookings } = await api(`/api/admin/bookings?from=${from}&to=${to}`);
  const show = $("#f-cancelled").checked ? bookings : bookings.filter((b) => b.status !== "cancelled");
  if (!show.length) { $("#booking-list").innerHTML = `<p class="hint">No bookings in this period.</p>`; return; }
  const byDate = {};
  for (const b of show) (byDate[b.date] ||= []).push(b);
  $("#booking-list").innerHTML = Object.entries(byDate).map(([d, list]) => `
    <div class="day">
      <h4>${new Date(d + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</h4>
      ${list.map((b) => `
        <div class="bk ${b.kind} st-${b.status}">
          <div class="bk-time">${toHHMM(b.start_min)}–${toHHMM(b.end_min)}</div>
          <div class="bk-main">
            <b>${b.kind === "block" ? "Blocked" : esc(b.name || "—")}</b>
            ${b.service ? `<span class="tag">${SVC_LABEL[b.service]}${b.frequency && b.service === "regular" ? " · " + FREQ_LABEL[b.frequency] : ""}</span>` : ""}
            <span class="tag light">${b.kind === "online" ? "Online" : b.kind === "manual" ? "Added by you" : "Block"}</span>
            ${b.ref && b.kind !== "block" ? `<span class="ref">${esc(b.ref)}</span>` : ""}
            <div class="bk-meta">
              ${[b.address && esc(b.address + (b.postcode ? ", " + b.postcode : "")), b.phone && `<a href="tel:${esc(b.phone)}">${esc(b.phone)}</a>`, b.email && `<a href="mailto:${esc(b.email)}">${esc(b.email)}</a>`, b.price_cents != null && "€" + Math.round(b.price_cents / 100), b.minutes && Math.round(b.minutes / 6) / 10 + " h work, " + (b.cleaners || 1) + " cleaner(s)"].filter(Boolean).join(" · ")}
            </div>
            ${b.inputs ? `<div class="bk-meta">${esc(describeInputs(JSON.parse(b.inputs)))}</div>` : ""}
            ${b.notes ? `<div class="bk-notes">${esc(b.notes)}</div>` : ""}
          </div>
          <div class="bk-actions">
            ${b.kind !== "block" ? `<select data-status="${b.id}">${["pending", "confirmed", "done", "cancelled"].map((s) => `<option${s === b.status ? " selected" : ""}>${s}</option>`).join("")}</select>` : ""}
            <button class="x" data-del-booking="${b.id}" title="Delete">×</button>
          </div>
        </div>`).join("")}
    </div>`).join("");
}
function describeInputs(i) {
  const p = [i.studio ? "Studio" : `${i.bedrooms} bed, ${i.living} living`, `${i.bathrooms} bath`, `${i.toilets} toilet`, `${i.m2} m²`];
  if (i.windows) p.push(`${i.windows} windows`);
  if (i.stairs) p.push(`${i.stairs} stairs`);
  if (i.balcony) p.push("balcony");
  if (i.storage) p.push("storage");
  if (i.pets) p.push("pets");
  if (i.condition && i.condition !== "normal") p.push(i.condition.replace("_", " "));
  if (i.addons?.length) p.push("add-ons: " + i.addons.join(", "));
  return p.join(" · ");
}
document.addEventListener("change", async (e) => {
  const s = e.target.closest("[data-status]");
  if (!s) return;
  await api(`/api/admin/bookings/${s.dataset.status}`, "PATCH", { status: s.value });
  loadBookings();
});
document.addEventListener("click", async (e) => {
  const d = e.target.closest("[data-del-booking]");
  if (!d) return;
  if (!confirm("Delete this entry? Use status 'cancelled' if you want to keep a record.")) return;
  await api(`/api/admin/bookings/${d.dataset.delBooking}`, "DELETE");
  loadBookings();
});
["#f-from", "#f-to", "#f-cancelled"].forEach((s) => $(s).addEventListener("change", loadBookings));

$("#manual").addEventListener("change", (e) => {
  if (e.target.name === "kind") $(".booking-only").hidden = e.target.value === "block";
});
$("#manual").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  const data = Object.fromEntries(new FormData(f).entries());
  try {
    await api("/api/admin/bookings", "POST", data);
    f.reset();
    $(".booking-only").hidden = false;
    $("#manual-error").hidden = true;
    loadBookings();
  } catch (err) {
    $("#manual-error").textContent = err.message;
    $("#manual-error").hidden = false;
  }
});

// ---------- start ----------
// ---------- photos ----------
const SITE_PHOTOS = [
  ["hero", "Home: main photo", "Top of the home page. A cleaner at work looks best."],
  ["why", "Home: Why Whistle", "Next to the 'Why Whistle' text"],
  ["regular", "Regular Cleaning", "Service card and Services page"],
  ["deep", "Deep Detailed Cleaning", "Service card and Services page"],
  ["move", "Move-in/out Cleaning", "Service card, Services page and the band near the bottom"],
];
let photoVersions = {};

// Make big photos smaller before upload (max 1800 px, JPG).
async function shrink(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1800 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob(res, "image/jpeg", 0.85));
}

function photoCard(slot, label, hint, isBa) {
  const v = photoVersions[slot];
  const src = v ? `/photo/${slot}?v=${v}` : isBa ? "" : `/photo/${slot}`;
  return `<div class="photo">
    <div class="pic${src ? "" : " empty"}">${src ? `<img src="${src}" alt="">` : "No photo yet"}</div>
    <b>${esc(label)}</b>${hint ? `<small>${esc(hint)}</small>` : ""}
    <div class="row">
      <label class="btn btn-ghost btn-small">${v || (!isBa && src) ? "Replace" : "Upload"}<input type="file" accept="image/*" data-slot="${slot}" hidden></label>
      ${v ? `<button type="button" class="lang" data-del="${slot}">${isBa ? "Remove" : "Use default"}</button>` : ""}
    </div>
  </div>`;
}

async function loadPhotos() {
  const r = await api("/api/admin/photos");
  photoVersions = r.photos || {};
  $("#photos-site").innerHTML = SITE_PHOTOS.map(([s, l, h]) => photoCard(s, l, h, false)).join("");
  $("#photos-ba").innerHTML = ["regular", "deep", "move"].map((svc) => `<div class="ba-row"><b>${SVC_LABEL[svc].replace(" (empty)", "")}</b>
    ${photoCard(`ba-${svc}-before`, "Before", "", true)}${photoCard(`ba-${svc}-after`, "After", "", true)}</div>`).join("");
}

document.addEventListener("change", async (e) => {
  const inp = e.target.closest("input[data-slot]");
  if (!inp || !inp.files[0]) return;
  const label = inp.closest("label");
  label.firstChild.textContent = "Uploading…";
  try {
    const blob = await shrink(inp.files[0]);
    const res = await fetch(`/api/admin/photos/${inp.dataset.slot}`, { method: "PUT", headers: { authorization: "Bearer " + token, "content-type": "image/jpeg" }, body: blob });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Upload failed");
  } catch (err) {
    alert(err.message);
  }
  loadPhotos();
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-del]");
  if (!b || !confirm("Remove this photo?")) return;
  await api(`/api/admin/photos/${b.dataset.del}`, "DELETE");
  loadPhotos();
});

async function start() {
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
  loadPhotos().catch(() => {});
}
if (token) start().catch(logout);
