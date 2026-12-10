import { T, $, $$, esc, lang, onLang, api, config, euro, hours, pctText, promoLine } from "./common.js";

const s = {
  step: 1, service: "regular", frequency: "biweekly", studio: false,
  bedrooms: 1, living: 1, bathrooms: 1, toilets: 1, kitchens: 1, m2: 55, windows: 0, stairs: 0,
  balcony: false, storage: false, pets: false, addons: [], condition: "normal",
};
let cfg = null;
let result = null;

const COUNTERS = {
  home: [["bedrooms", 0, 10, 1], ["living", 0, 5, 1], ["bathrooms", 0, 6, 1], ["toilets", 0, 6, 1], ["kitchens", 0, 3, 1], ["m2", 15, 400, 5]],
  extra: [["windows", 0, 60, 1], ["stairs", 0, 6, 1]],
};
const isMove = () => s.service.startsWith("move");

function counter([k, lo, hi]) {
  const label = T("c." + k);
  return `<div class="counter"><span>${esc(label)}</span><span class="ctl">
    <button type="button" data-dec="${k}" aria-label="${esc(T("c.less") + ": " + label)}">−</button>
    <output>${s[k]}${k === "m2" ? " m²" : ""}</output>
    <button type="button" data-inc="${k}" aria-label="${esc(T("c.more") + ": " + label)}">+</button></span></div>`;
}

function render() {
  $("#stepno").textContent = T("calc.step", { n: s.step });
  $$(".bars span").forEach((b, i) => b.classList.toggle("on", i < s.step));
  $$("[data-step]").forEach((sec) => (sec.hidden = Number(sec.dataset.step) !== s.step));
  $("#services").innerHTML = ["regular", "deep", "move", "move_furnished"].map((id) =>
    `<button type="button" class="opt" data-svc="${id}" aria-pressed="${s.service === id}"><b>${esc(T(id.startsWith("move") ? "svc.move" : "svc." + id))}</b><span>${esc(T("calc.sub." + id))}</span></button>`).join("");
  $("#freq-wrap").hidden = s.service !== "regular";
  $("#freqs").innerHTML = ["oneoff", "weekly", "biweekly", "fourweekly"].map((f) =>
    `<button type="button" class="pill" data-freq="${f}" aria-pressed="${s.frequency === f}">${esc(T("freq." + f))}</button>`).join("");
  $("#studio").setAttribute("aria-pressed", String(s.studio));
  $("#home").innerHTML = COUNTERS.home.filter(([k]) => !(s.studio && (k === "bedrooms" || k === "living"))).map(counter).join("");
  $("#extra").innerHTML = COUNTERS.extra.map(counter).join("");
  $("#chips").innerHTML = ["balcony", "storage", "pets"].map((k) =>
    `<button type="button" class="pill" data-chip="${k}" aria-pressed="${s[k]}">${s[k] ? "✓ " : "+ "}${esc(T("x." + k))}</button>`).join("");
  const included = new Set(cfg?.included?.[s.service] || []);
  const addons = (cfg?.addons || []).filter((a) => !included.has(a.taskId));
  $("#addons-wrap").hidden = isMove() || !addons.length;
  $("#move-note").hidden = !isMove();
  $("#addons").innerHTML = addons.map((a) => {
    const on = s.addons.includes(a.key);
    return `<button type="button" class="pill" data-addon="${esc(a.key)}" aria-pressed="${on}">${on ? "✓ " : "+ "}${esc(a[lang] || a.en)}</button>`;
  }).join("");
  $("#conds").innerHTML = ["normal", "dirty", "very_dirty"].map((c) =>
    `<button type="button" class="opt" data-cond="${c}" aria-pressed="${s.condition === c}"><b>${esc(T("cond." + c))}</b><span>${esc(T("cond." + c + ".s"))}</span></button>`).join("");
  // time-limited discount on all services (e.g. Christmas): banner above the calculator
  const promo = result?.estimate?.promoPct ? { pct: result.estimate.promoPct, until: result.estimate.promoUntil } : cfg?.promo;
  $("#promo").hidden = !promo;
  if (promo) $("#promo").textContent = "🎄 " + promoLine(promo);
  $("#back").hidden = s.step === 1;
  $("#next").textContent = s.step === 4 ? T("cta.total") : T("calc.next");
  if (result) showResult();
}

function inputs() {
  const { step, ...rest } = s;
  return { ...rest, addons: isMove() ? [] : s.addons, frequency: s.service === "regular" ? s.frequency : "oneoff" };
}

function showResult() {
  const e = result.estimate;
  $("#form").hidden = true;
  $("#result").hidden = false;
  if (e.price === null) {
    $("#r-total").textContent = T("calc.noPrice");
    $(".bd dl").hidden = true;
    $("#r-was").hidden = true;
  } else {
    $(".bd dl").hidden = false;
    $("#r-total").textContent = euro(e.price);
    $("#r-total2").textContent = euro(e.price);
    const disc = e.discountExcl || 0, promo = e.promoExcl || 0;
    $("#r-excl").textContent = euro(e.priceExcl + disc + promo);
    $("#r-discl").hidden = $("#r-disc").hidden = !disc;
    $("#r-discl").textContent = T("calc.discount", { pct: pctText(e.discountPct) });
    $("#r-disc").textContent = "−" + euro(disc);
    $("#r-promol").hidden = $("#r-promo").hidden = !promo;
    $("#r-promol").textContent = T("calc.promo", { pct: pctText(e.promoPct) });
    $("#r-promo").textContent = "−" + euro(promo);
    // the total without the time-limited discount, struck through above the new total
    $("#r-was").hidden = !promo;
    if (promo) $("#r-was").innerHTML = `<s>${esc(euro(Math.round((e.price + promo * (1 + (e.vatRate ?? 0.09))) * 100) / 100))}</s> <span>${esc(T("promo.short", { pct: pctText(e.promoPct) }))}</span>`;
    $("#r-vat").textContent = euro(e.vat);
  }
  const vatPct = String(Math.round((e.vatRate ?? 0.09) * 1000) / 10).replace(".", lang === "en" ? "." : ",");
  const name = s.service === "move" ? T("svc.move_empty") : s.service === "move_furnished" ? T("svc.move_furnished") : T("svc." + s.service);
  $("#r-svc").textContent = T("calc.incl", { vat: vatPct }) + " · " + name + (s.service === "regular" ? " · " + T("freq." + s.frequency) : "");
  $("#r-hours").textContent = T("calc.cleaning", { h: hours(e.workHours * 60) });
  $("#r-vatl").textContent = T("calc.vat", { vat: vatPct });
  $("#r-team").textContent = e.cleaners > 1 ? T("calc.teamN", { n: e.cleaners, h: hours(e.onSiteMinutes) }) : T("calc.team1", { h: hours(e.onSiteMinutes) });
}

async function getEstimate() {
  const btn = $("#next");
  btn.disabled = true;
  $("#err").hidden = true;
  try {
    const inp = inputs();
    let owner = false;
    try { owner = localStorage.getItem("wc-owner") === "1"; } catch {}
    const r = await api("/api/estimate", { inputs: inp, owner }); // the owner's own checks are not counted
    const { token, ...estimate } = r;
    result = { inputs: inp, estimate, token, at: Date.now() };
    try { localStorage.setItem("wc-estimate", JSON.stringify(result)); } catch {}
    showResult();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch {
    $("#err").hidden = false;
  } finally {
    btn.disabled = false;
  }
}

document.addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  const d = t.dataset;
  const lim = Object.fromEntries([...COUNTERS.home, ...COUNTERS.extra].map((c) => [c[0], c]));
  if (d.svc) s.service = d.svc;
  else if (d.freq) s.frequency = d.freq;
  else if (d.cond) s.condition = d.cond;
  else if (d.chip) s[d.chip] = !s[d.chip];
  else if (d.addon) s.addons = s.addons.includes(d.addon) ? s.addons.filter((x) => x !== d.addon) : s.addons.concat(d.addon);
  else if (d.dec) { const [k, lo, , st] = lim[d.dec]; s[k] = Math.max(lo, s[k] - st); }
  else if (d.inc) { const [k, , hi, st] = lim[d.inc]; s[k] = Math.min(hi, s[k] + st); }
  else if (t.id === "studio") s.studio = !s.studio;
  else if (t.id === "back") s.step = Math.max(1, s.step - 1);
  else if (t.id === "next") { if (s.step < 4) { s.step++; window.scrollTo({ top: 0 }); } else { getEstimate(); return; } }
  else if (t.id === "restart") { result = null; s.step = 1; $("#form").hidden = false; $("#result").hidden = true; }
  else return;
  render();
});

onLang(render);
render();
config().then((c) => { cfg = c; render(); });
