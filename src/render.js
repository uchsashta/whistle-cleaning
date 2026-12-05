// Sends every page fully written out in Dutch (for Google and fast first paint).
// The browser scripts then switch to English if the visitor chose it.
import { TEXT } from "../public/js/text.js";
import { SVC, ADDONS } from "../public/js/services-data.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function nl(key, vars = {}) {
  let s = TEXT[key]?.[0] ?? "";
  for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
  return s;
}
const telHref = (phone) => {
  const d = String(phone || "").replace(/\s/g, "");
  return "tel:" + (d.startsWith("0") ? "+31" + d.slice(1) : d);
};
const photoUrl = (slot, photos) => `/photo/${slot}${photos[slot] ? "?v=" + photos[slot] : ""}`;

// Server-side version of the Services page content (the "regular" tab, as the page opens).
function servicesContent(minHours) {
  const s = SVC.regular;
  const L = (pair) => esc(pair[0]);
  return {
    tabs: ["regular", "deep", "move"].map((id) =>
      `<button type="button" role="tab" class="tab" data-id="${id}" aria-selected="${id === "regular"}">${esc(nl("svc." + id))}</button>`).join(""),
    name: nl("svc.regular"),
    blurb: s.blurb[0],
    min: nl("svcp.min", { h: minHours ?? 2 }),
    when: s.when.map((w) => `<li>${L(w)}</li>`).join(""),
    rooms: s.rooms.map(([name, items]) => `<section class="room"><h3>${L(name)}</h3><ul class="ticks">${items.map((i) => `<li>${L(i)}</li>`).join("")}</ul></section>`).join(""),
    addons: ADDONS.map((a) => `<span class="chip">${L(a)}</span>`).join(""),
  };
}

// Business details for Google (LocalBusiness), from the Studio settings.
function structuredData(business, rate) {
  const base = "https://cleaning.whistlesolutions.nl";
  const m = String(business.address || "").match(/^(.*?),\s*(\d{4}\s?[A-Z]{2})\s+(.+)$/);
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": base + "/#business",
    name: "Whistle Cleaning Service",
    description: "Professionele schoonmaak aan huis in Amsterdam: reguliere schoonmaak, dieptereiniging en verhuisschoonmaak.",
    url: base + "/",
    image: base + "/img/hero.jpg",
    logo: base + "/img/logo-dark.svg",
    priceRange: rate ? `Vanaf €${rate} per uur` : "€€",
    areaServed: ["Amsterdam", "Amstelveen", "Diemen"].map((name) => ({ "@type": "City", name })),
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "07:00", closes: "22:00" }],
    makesOffer: ["regular", "deep", "move"].map((id) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: nl("svc." + id), areaServed: "Amsterdam" } })),
  };
  if (business.phone) data.telephone = telHref(business.phone).slice(4);
  if (business.email) data.email = business.email;
  if (business.vat) data.vatID = business.vat;
  if (m) data.address = { "@type": "PostalAddress", streetAddress: m[1], postalCode: m[2], addressLocality: m[3], addressCountry: "NL" };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

export function renderPage(res, { business = {}, photos = {}, rate, minHours = {} }) {
  const rateText = rate ? "€" + String(rate).replace(".", ",") : "€25";
  const fixedVars = { phone: business.phone || "", kvk: business.kvk || "", vat: business.vat || "", rate: rateText };
  const svc = servicesContent(minHours.regular);
  const set = (html) => ({ element: (el) => el.setInnerContent(html, { html: true }) });

  return new HTMLRewriter()
    .on("head", { element: (el) => el.append(structuredData(business, rate), { html: true }) })
    .on("[data-t]", {
      element(el) {
        let vars = {};
        try { vars = JSON.parse(el.getAttribute("data-v") || "{}"); } catch {}
        el.setInnerContent(nl(el.getAttribute("data-t"), { ...fixedVars, ...vars }));
      },
    })
    .on("[data-t-aria]", { element: (el) => el.setAttribute("aria-label", nl(el.getAttribute("data-t-aria"))) })
    .on("[data-lang-toggle]", { element: (el) => { el.setInnerContent("EN"); el.setAttribute("aria-label", nl("lang.to")); } })
    .on("[data-phone]", {
      element(el) {
        if (!business.phone) { el.setAttribute("hidden", ""); return; }
        if (el.tagName === "a") el.setAttribute("href", telHref(business.phone));
        if (!el.getAttribute("data-t")) el.setInnerContent(business.phone);
      },
    })
    .on("[data-email]", {
      element(el) {
        if (!business.email) return;
        el.removeAttribute("hidden");
        el.setAttribute("href", "mailto:" + business.email);
        el.setInnerContent(business.email);
      },
    })
    .on("[data-address]", { element: (el) => el.setInnerContent(business.address || "") })
    .on("img[data-photo]", { element: (el) => el.setAttribute("src", photoUrl(el.getAttribute("data-photo"), photos)) })
    .on("#hero-img", { element: (el) => el.setAttribute("src", photoUrl("hero", photos)) })
    .on("#rate", { element: (el) => el.setInnerContent(rateText) })
    // Services page
    .on("#tabs", set(svc.tabs))
    .on("#p-img", { element: (el) => { el.setAttribute("src", photoUrl("regular", photos)); el.setAttribute("alt", svc.name); } })
    .on("#p-name", { element: (el) => el.setInnerContent(svc.name) })
    .on("#p-blurb", { element: (el) => el.setInnerContent(svc.blurb) })
    .on("#p-min", { element: (el) => el.setInnerContent(svc.min) })
    .on("#p-when", set(svc.when))
    .on("#rooms", set(svc.rooms))
    .on("#addons", { element: (el) => { if (el.getAttribute("class") === "chips") el.setInnerContent(svc.addons, { html: true }); } })
    .transform(res);
}
