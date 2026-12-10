import { T, $, $$, esc, lang, onLang, api, config, euro, hours, pctText } from "./common.js";

// Booking is only possible with an estimate the customer has seen (saved by the prices page).
let est = null;
try { est = JSON.parse(localStorage.getItem("wc-estimate") || "null"); } catch {}
if (est && (!est.token || Date.now() - (est.at || 0) > 7 * 86400e3)) est = null; // older than a week: estimate again

let cfg = null;
let days = [];
let firstOpen = ""; // days before this one are shown as fully booked (minimum notice from Studio)
let day = null, time = null;
let slots = null; // free start times for the chosen day
let all = []; // every start time the job could fit in that day
let addr = null; // result of the postcode lookup

const iso = (d) => d.toLocaleDateString("sv-SE", { timeZone: "Europe/Amsterdam" });
const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const fmt = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const loc = () => (lang === "en" ? "en-GB" : "nl-NL");
const dayLabel = (d) => new Date(d + "T12:00:00").toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long" });

function svcName() {
  const i = est.inputs;
  const name = i.service === "move" ? T("svc.move_empty") : i.service === "move_furnished" ? T("svc.move_furnished") : T("svc." + i.service);
  const home = i.studio ? "Studio" : i.bedrooms + " " + T(i.bedrooms === 1 ? "bed.1" : "bed.n");
  return name + " · " + home;
}

function buildDays() {
  const lead = (cfg?.booking?.leadHours ?? 24) * 3600e3;
  firstOpen = iso(new Date(Date.now() + lead));
  // start today, so the days inside the notice period show as fully booked
  days = Array.from({ length: Math.min(28, cfg?.booking?.maxDaysAhead ?? 21) }, (_, i) => iso(new Date(Date.now() + i * 86400e3)));
  if (!day) day = firstOpen;
}

function renderSummary() {
  $("#sum-svc").textContent = svcName();
  $("#sum-time").textContent = T("book.time", { h: hours(est.estimate.onSiteMinutes) });
  $("#sum-price").textContent = est.estimate.price === null ? T("calc.noPrice") : T("book.price", { p: euro(est.estimate.price) })
    + (est.estimate.price !== null && est.estimate.promoPct ? " · " + T("promo.short", { pct: pctText(est.estimate.promoPct) }) : "");
}

function renderPick() {
  $("#days").innerHTML = days.map((d) => {
    const dt = new Date(d + "T12:00:00");
    const wd = dt.toLocaleDateString(loc(), { weekday: "short" }).replace(".", "").toUpperCase();
    const mon = dt.toLocaleDateString(loc(), { month: "short" }).replace(".", "");
    if (d < firstOpen) return `<button type="button" class="day full" disabled aria-label="${esc(dayLabel(d))}: ${esc(T("book.full"))}"><small>${esc(wd)}</small><b>${dt.getDate()}</b><small>${esc(T("book.fullShort"))}</small></button>`;
    return `<button type="button" class="day" data-day="${d}" aria-pressed="${d === day}"><small>${esc(wd)}</small><b>${dt.getDate()}</b><small>${esc(mon)}</small></button>`;
  }).join("");
  $("#start-on").textContent = T("book.startOn", { day: dayLabel(day) });
  $("#rule").textContent = T("book.rule", { end: cfg?.booking?.latestEnd || "22:30" });
  if (slots === null) $("#times").innerHTML = `<p class="muted">${esc(T("book.loading"))}</p>`;
  else {
    const free = new Set(slots);
    $("#times").innerHTML = all.map((t) => free.has(t)
      ? `<button type="button" class="time" data-time="${t}" aria-pressed="${t === time}">${t}</button>`
      : `<button type="button" class="time" disabled>${t}</button>`).join("")
      + (slots.length ? "" : `<p class="muted" style="grid-column: 1 / -1; margin: 4px 0 0">${esc(T("book.none"))}</p>`);
  }
  $("#startend").hidden = !time;
  if (time) $("#startend").textContent = T("book.startEnd", { s: time, e: fmt(toMin(time) + est.estimate.onSiteMinutes) });
  $("#cont").disabled = !time;
}

async function loadSlots(findFirst = false) {
  slots = null;
  renderPick();
  const asked = day;
  try {
    const r = await api("/api/availability", { date: day, inputs: est.inputs });
    if (asked !== day) return;
    slots = r.slots;
    all = r.all;
    // first visit: jump to the first day that still has times
    if (findFirst && !slots.length && days.indexOf(day) < days.indexOf(firstOpen) + 6) { day = days[days.indexOf(day) + 1]; return loadSlots(true); }
  } catch {
    slots = [];
  }
  renderPick();
}

function slotLabel() {
  return dayLabel(day) + (time ? (lang === "en" ? " at " : " om ") + time : "");
}

// ---- address lookup ----
let lookupTimer = null;
function scheduleLookup() {
  clearTimeout(lookupTimer);
  lookupTimer = setTimeout(lookup, 400);
}
async function lookup() {
  const f = $("#f");
  const pc = f.postcode.value.replace(/\s/g, "").toUpperCase();
  const nr = f.number.value.trim();
  addr = null;
  $("#found").hidden = true;
  $("#nf").hidden = true;
  $$("[data-manual]").forEach((el) => (el.hidden = true));
  if (!/^[1-9][0-9]{3}[A-Z]{2}$/.test(pc) || !/^[0-9]{1,5}$/.test(nr)) return;
  try {
    const r = await fetch(`/api/address?postcode=${encodeURIComponent(pc)}&number=${encodeURIComponent(nr)}&addition=${encodeURIComponent(f.addition.value)}`).then((x) => x.json());
    if (r.found) {
      addr = r;
      const add = f.addition.value.trim();
      $("#found-text").textContent = `${r.street} ${nr}${add ? "-" + add : ""}, ${r.postcode} ${r.city}`;
      $("#found").hidden = false;
      return;
    }
  } catch {}
  $("#nf").hidden = false;
  $$("[data-manual]").forEach((el) => (el.hidden = false));
}

function show(which) {
  $("#gate").hidden = which !== "gate";
  $("#flow").hidden = which !== "pick" && which !== "details";
  $("#pick").hidden = which !== "pick";
  $("#details").hidden = which !== "details";
  $("#done").hidden = which !== "done";
}

async function submit() {
  const f = $("#f");
  const err = $("#err");
  err.hidden = true;
  const nr = f.number.value.trim(), add = f.addition.value.trim();
  const street = addr ? addr.street : f.street.value.trim();
  const city = addr ? addr.city : f.city.value.trim();
  const pc = f.postcode.value.trim().toUpperCase();
  if (f.name.value.trim().length < 2 || f.phone.value.replace(/\D/g, "").length < 9 || !/^[1-9][0-9]{3}[A-Z]{2}$/.test(pc.replace(/\s/g, "")) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.value.trim()) || !pc || !nr || !street || !city || !f.consent.checked) {
    err.textContent = T("book.missing");
    err.hidden = false;
    return;
  }
  const btn = $("#submit");
  btn.disabled = true;
  btn.textContent = T("book.sending");
  try {
    const r = await api("/api/bookings", {
      inputs: est.inputs, token: est.token, date: day, time, lang, consent: true, website: f.website.value,
      customer: {
        name: f.name.value, email: f.email.value, phone: f.phone.value, postcode: pc,
        address: `${street} ${nr}${add ? "-" + add : ""}, ${city}`, notes: f.notes.value,
      },
    });
    try { localStorage.removeItem("wc-estimate"); } catch {}
    $("#done-slot").textContent = slotLabel();
    $("#done-text").textContent = T("book.conf", { ref: r.ref });
    show("done");
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (e) {
    if (e.status === 428) {
      try { localStorage.removeItem("wc-estimate"); } catch {}
      err.textContent = T("book.stale");
    } else if (e.status === 409) {
      err.textContent = e.message;
      time = null;
      show("pick");
      loadSlots();
      return;
    } else err.textContent = e.status === 400 ? e.message : T("calc.error");
    err.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = T("book.submit");
  }
}

document.addEventListener("click", (e) => {
  const d = e.target.closest(".day");
  if (d) { day = d.dataset.day; time = null; loadSlots(); return; }
  const t = e.target.closest(".time");
  if (t) { time = t.dataset.time; renderPick(); return; }
  if (e.target.closest("#cont") && time) { $("#slot-label").textContent = slotLabel(); show("details"); window.scrollTo({ top: 0 }); }
  if (e.target.closest("#back")) show("pick");
  if (e.target.closest("#submit")) submit();
});
$("#f").addEventListener("input", (e) => { if (["postcode", "number", "addition"].includes(e.target.name)) scheduleLookup(); });
onLang(() => {
  if (!est) return;
  renderSummary();
  renderPick();
  $("#slot-label").textContent = slotLabel();
});

if (!est) show("gate");
else {
  show("pick");
  renderSummary();
  config().then((c) => { cfg = c; buildDays(); loadSlots(true); });
}
