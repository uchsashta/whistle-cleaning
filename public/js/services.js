import { T, $, $$, esc, lang, onLang, config, photo } from "./common.js";
import { localize } from "./routes.js";

const PAGE = { regular: "/schoonmaak-amsterdam", deep: "/dieptereiniging-amsterdam", move: "/verhuisschoonmaak-amsterdam" };
import { SVC, ADDONS } from "./services-data.js";

const L = (pair) => pair[lang === "en" ? 1 : 0];

let pick = ["regular", "deep", "move"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "regular";
let furnished = false;
let cfg = null;

function render() {
  const s = SVC[pick];
  $("#tabs").innerHTML = ["regular", "deep", "move"].map((id) =>
    `<button type="button" role="tab" class="tab" data-id="${id}" aria-selected="${id === pick}">${esc(T("svc." + id))}</button>`).join("");
  $("#p-img").src = photo(pick, cfg);
  $("#p-img").alt = T("svc." + pick);
  $("#p-name").textContent = T("svc." + pick);
  $("#p-blurb").textContent = L(s.blurb);
  const minH = cfg?.minHours?.[pick] ?? (pick === "regular" ? 2 : 3);
  $("#p-min").textContent = T("svcp.min", { h: minH });
  $("#p-more").href = localize(PAGE[pick], lang);
  $("#p-more").textContent = T("svcp.more", { name: T("svc." + pick) });
  $("#p-when").innerHTML = s.when.map((w) => `<li>${esc(L(w))}</li>`).join("");
  $("#p-seg").hidden = pick !== "move";
  $$("#p-seg button").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.f === "1") === furnished)));
  $("#p-base").hidden = !s.base;
  if (s.base) $("#p-base").textContent = "+ " + L(s.base);
  const rooms = s.rooms.concat(pick === "move" && furnished ? [s.furnished] : []);
  $("#rooms").innerHTML = rooms.map(([name, items]) =>
    `<section class="room"><h3>${esc(L(name))}</h3><ul class="ticks">${items.map((i) => `<li>${esc(L(i))}</li>`).join("")}</ul></section>`).join("");
  $("#addons").innerHTML = ADDONS.map((a) => `<span class="chip">${esc(L(a))}</span>`).join("");
  // before/after: only shown when both photos were uploaded in Studio
  const b = `ba-${pick}-before`, a = `ba-${pick}-after`;
  const has = cfg?.photos?.[b] && cfg?.photos?.[a];
  $("#ba-sec").hidden = !has;
  if (has) { $("#ba-before").src = photo(b, cfg); $("#ba-after").src = photo(a, cfg); }
}

function setSplit(v) {
  $("#ba-before-wrap").style.clipPath = `inset(0 ${100 - v}% 0 0)`;
  $("#ba-line").style.left = v + "%";
  $("#ba-knob").style.left = v + "%";
}

document.addEventListener("click", (e) => {
  const t = e.target.closest(".tab");
  if (t) { pick = t.dataset.id; history.replaceState(null, "", "#" + pick); render(); }
  const f = e.target.closest("#p-seg button");
  if (f) { furnished = f.dataset.f === "1"; render(); }
});
$("#ba-range").addEventListener("input", (e) => setSplit(Number(e.target.value)));
onLang(render);
render();
config().then((c) => { cfg = c; render(); });
