// Sends every page fully written out (for Google and fast first paint), in Dutch or English.
// Pages with an English address (see public/js/routes.js) are sent in that language;
// the language button is then a link to the same page in the other language.
import { SVC, ADDONS } from "../public/js/services-data.js";
import { localize } from "../public/js/routes.js";
import { BASE, OG_VERSION, esc, tx, footerHTML, pctText, promoLine } from "./layout.js";

const telHref = (phone) => {
  const d = String(phone || "").replace(/\s/g, "");
  return "tel:" + (d.startsWith("0") ? "+31" + d.slice(1) : d);
};
// Today's date in Amsterdam as YYYY-MM-DD.
const amsterdamDate = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(new Date());
const photoUrl = (slot, photos) => `/photo/${slot}${photos[slot] ? "?v=" + photos[slot] : ""}`;

// Server-side version of the Services page content (the "regular" tab, as the page opens).
function servicesContent(minHours, lang) {
  const s = SVC.regular;
  const L = (pair) => esc(pair[lang === "en" ? 1 : 0]);
  return {
    tabs: ["regular", "deep", "move"].map((id) =>
      `<button type="button" role="tab" class="tab" data-id="${id}" aria-selected="${id === "regular"}">${esc(tx("svc." + id, lang))}</button>`).join(""),
    name: tx("svc.regular", lang),
    blurb: s.blurb[lang === "en" ? 1 : 0],
    min: tx("svcp.min", lang, { h: minHours ?? 2 }),
    when: s.when.map((w) => `<li>${L(w)}</li>`).join(""),
    rooms: s.rooms.map(([name, items]) => `<section class="room"><h3>${L(name)}</h3><ul class="ticks">${items.map((i) => `<li>${L(i)}</li>`).join("")}</ul></section>`).join(""),
    addons: ADDONS.map((a) => `<span class="chip">${L(a)}</span>`).join(""),
  };
}

// Business details for Google (LocalBusiness), from the Studio settings.
function structuredData(business, rate, lang) {
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": BASE + "/#business",
    name: "Whistle Cleaning Service",
    alternateName: ["Whistle Cleaning", lang === "en" ? "Whistle cleaning company Amsterdam" : "Whistle schoonmaakbedrijf Amsterdam"],
    knowsAbout: lang === "en" ? ["Home cleaning", "House cleaning", "Deep cleaning", "Move-out cleaning", "End-of-tenancy cleaning"] : ["Schoonmaak aan huis", "Huishoudelijke hulp", "Dieptereiniging", "Verhuisschoonmaak", "Eindschoonmaak"],
    description: lang === "en"
      ? "Professional home cleaning in Amsterdam: regular cleaning, deep cleaning and move-in/out cleaning."
      : "Professionele schoonmaak aan huis in Amsterdam: reguliere schoonmaak, dieptereiniging en verhuisschoonmaak.",
    url: BASE + "/",
    image: BASE + "/img/hero.jpg",
    logo: BASE + "/icon-512.png",
    priceRange: rate ? (lang === "en" ? `From €${rate} per hour` : `Vanaf €${rate} per uur`) : "€€",
    areaServed: ["Amsterdam", "Amstelveen", "Diemen"].map((name) => ({ "@type": "City", name })),
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "07:00", closes: "22:00" }],
    makesOffer: ["regular", "deep", "move"].map((id) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: tx("svc." + id, lang), areaServed: "Amsterdam" } })),
  };
  if (business.phone) data.telephone = telHref(business.phone).slice(4);
  if (business.email) data.email = business.email;
  if (business.vat) data.vatID = business.vat;
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

export function renderPage(res, { business = {}, photos = {}, rate, promo = null, minHours = {}, lang = "nl", route = null }) {
  const en = lang === "en";
  const other = en ? "nl" : "en";
  const euro = (n) => "€" + (n % 1 ? n.toFixed(2) : String(n)).replace(".", en ? "." : ",");
  const fullRate = rate || 25;
  // while a discount on all services runs (e.g. Christmas): the old rate struck through, then the new one
  const nowRate = promo ? Math.round(fullRate * (100 - promo.pct)) / 100 : fullRate;
  const rateText = euro(nowRate);
  const rateHTML = promo ? `<s class="was">${esc(euro(fullRate))}</s> ${esc(rateText)}` : esc(rateText);
  const fixedVars = { phone: business.phone || "", kvk: business.kvk || "", vat: business.vat || "", rate: rateText, pct: promo ? pctText(promo.pct, lang) : "" };
  const svc = servicesContent(minHours.regular, lang);
  const set = (html) => ({ element: (el) => el.setInnerContent(html, { html: true }) });
  const meta = route?.meta; // the static pages: home, services, prices, book
  const head = [structuredData(business, rate, lang)];
  if (meta) head.push(`<meta name="twitter:image" content="${BASE}/og/${route.id}-${lang}.jpg?v=${OG_VERSION}">`, `<meta property="og:image:alt" content="${esc(tx(meta + ".title", lang))}">`);
  if (route) {
    head.push(`<link rel="alternate" hreflang="nl" href="${BASE}${route.nl}">`, `<link rel="alternate" hreflang="en" href="${BASE}${route.en}">`, `<link rel="alternate" hreflang="x-default" href="${BASE}${route.nl}">`);
  }

  // #xmas comes before .hero-body in the page, so it decides for both
  let xmasActive = false;
  const xmasOn = (el) => (xmasActive = amsterdamDate() < (el.getAttribute("data-until") || ""));
  let rw = new HTMLRewriter()
    .on("html", { element: (el) => { el.setAttribute("lang", lang); if (route) el.setAttribute("data-lang", lang); } })
    .on("head", { element: (el) => el.append(head.join("\n"), { html: true }) })
    .on("[data-t]", {
      element(el) {
        let vars = {};
        try { vars = JSON.parse(el.getAttribute("data-v") || "{}"); } catch {}
        el.setInnerContent(tx(el.getAttribute("data-t"), lang, { ...fixedVars, ...vars }));
      },
    })
    .on("[data-t-aria]", { element: (el) => el.setAttribute("aria-label", tx(el.getAttribute("data-t-aria"), lang)) })
    .on("[data-lang-toggle]", {
      element(el) {
        el.setInnerContent(other.toUpperCase());
        el.setAttribute("aria-label", tx("lang.to", lang));
        if (route) { // a real link to the same page in the other language
          el.tagName = "a";
          el.removeAttribute("type");
          el.setAttribute("href", route[other]);
          el.setAttribute("hreflang", other);
        }
      },
    })
    .on("a[href^='/']", { element: (el) => { if (!el.hasAttribute("data-lang-toggle")) el.setAttribute("href", localize(el.getAttribute("href"), lang)); } })
    .on("footer.ftr", set(footerHTML(lang, business)))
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
    .on("img[data-photo]", { element: (el) => el.setAttribute("src", photoUrl(el.getAttribute("data-photo"), photos)) })
    .on("#hero-img", { element: (el) => el.setAttribute("src", photoUrl("hero", photos)) })
    .on("#rate", set(rateHTML))
    .on("#m-facts", {
      element(el) {
        const key = promo ? "home.mfactsPromo" : "home.mfacts";
        el.setAttribute("data-t", key);
        el.setAttribute("data-v", JSON.stringify(promo ? { rate: rateText, pct: fixedVars.pct } : { rate: rateText }));
        el.setInnerContent(tx(key, lang, fixedVars));
      },
    })
    .on("#promo-badge", { element: (el) => { if (promo) { el.removeAttribute("hidden"); el.setInnerContent(promoLine(promo, lang)); } } })
    // Pre-Christmas top part on the home page: until its end date (Amsterdam time) it replaces the normal hero text
    .on("#xmas", { element: (el) => { if (!xmasOn(el)) el.remove(); } })
    .on(".hero-body", { element: (el) => { if (xmasActive) el.remove(); } })
    .on(".xrate", set(rateHTML))
    // Services page
    .on("#tabs", set(svc.tabs))
    .on("#p-img", { element: (el) => { el.setAttribute("src", photoUrl("regular", photos)); el.setAttribute("alt", svc.name); } })
    .on("#p-name", { element: (el) => el.setInnerContent(svc.name) })
    .on("#p-blurb", { element: (el) => el.setInnerContent(svc.blurb) })
    .on("#p-min", { element: (el) => el.setInnerContent(svc.min) })
    .on("#p-when", set(svc.when))
    .on("#p-more", { element: (el) => { el.setAttribute("href", localize("/schoonmaak-amsterdam", lang)); el.setInnerContent(tx("svcp.more", lang, { name: svc.name })); } })
    .on("#rooms", set(svc.rooms))
    .on("#addons", { element: (el) => { if (el.getAttribute("class") === "chips") el.setInnerContent(svc.addons, { html: true }); } });

  // English versions of the static pages: title, description and addresses
  if (meta) {
    const url = BASE + route[lang];
    const title = tx(meta + ".title", lang), desc = tx(meta + ".desc", lang);
    rw = rw
      .on("title", { element: (el) => el.setInnerContent(title) })
      .on("meta[name='description']", { element: (el) => el.setAttribute("content", desc) })
      .on("meta[property='og:title']", { element: (el) => el.setAttribute("content", title) })
      .on("meta[property='og:description']", { element: (el) => el.setAttribute("content", desc) })
      .on("link[rel='canonical']", { element: (el) => el.setAttribute("href", url) })
      .on("meta[property='og:url']", { element: (el) => el.setAttribute("content", url) })
      .on("meta[property='og:image']", { element: (el) => el.setAttribute("content", `${BASE}/og/${route.id}-${lang}.jpg?v=${OG_VERSION}`) })
      .on("meta[property='og:image:width']", { element: (el) => el.setAttribute("content", "1200") })
      .on("meta[property='og:image:height']", { element: (el) => el.setAttribute("content", "630") })
      .on("meta[property='og:locale']", { element: (el) => el.setAttribute("content", en ? "en_GB" : "nl_NL") })
      .on("meta[property='og:locale:alternate']", { element: (el) => el.setAttribute("content", en ? "nl_NL" : "en_GB") })
      .on("img[alt]", { element: (el) => { if (en && el.getAttribute("data-alt-en")) el.setAttribute("alt", el.getAttribute("data-alt-en")); } });
  }
  return rw.transform(res);
}
