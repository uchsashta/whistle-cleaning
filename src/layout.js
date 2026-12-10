// Builds the service, area and tips pages from src/content.js, and the footer shared by every page.
import { TEXT } from "../public/js/text.js";
import { SVC } from "../public/js/services-data.js";
import { ROUTES, AREAS, routeById, localize } from "../public/js/routes.js";
import { estimate, rateFor, promoFor } from "../public/js/estimate.js";
import { CONTENT, EX } from "./content.js";

export const BASE = "https://cleaning.whistlesolutions.nl";
export const OG_VERSION = "3"; // raise after remaking public/og, so apps fetch the new preview images
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export function tx(key, lang, vars = {}) {
  let s = TEXT[key]?.[lang === "en" ? 1 : 0] ?? "";
  for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
  return s;
}
const L = (pair, lang) => pair[lang === "en" ? 1 : 0];
const url = (id, lang) => routeById(id)[lang];
const money = (n, lang, dec = 0) => "€" + (dec ? n.toFixed(2) : String(Math.round(n))).replace(".", lang === "en" ? "." : ",");

// "10" → "10", "7.5" → "7,5" in Dutch; "2026-12-24" → "24 december" / "24 December"
export const pctText = (n, lang) => String(n).replace(".", lang === "en" ? "." : ",");
export const dayMonth = (ymd, lang) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd || "")) return "";
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "nl-NL", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(ymd + "T12:00:00Z"));
};

// "10% kerstkorting op alle diensten t/m 24 december"
export const promoLine = (promo, lang) => tx("promo.badge", lang, { pct: pctText(promo.pct, lang) }) + (promo.until ? " " + tx("promo.until", lang, { date: dayMonth(promo.until, lang) }) : "");

// ---------- text with tokens, **bold** and [links](/path)
// While a discount on all services runs (e.g. Christmas), prices show as "~~old~~ new":
// rich() strikes the old price through, plain() keeps only the new one.
const r2 = (n) => Math.round(n * 100) / 100;
function fill(s, ctx) {
  const { cfg, lang } = ctx;
  const promo = promoFor(cfg);
  const off = (n) => (promo ? r2(n * (1 - promo.pct / 100)) : n);
  const deal = (full, now) => (promo && full !== now ? `~~${full}~~ ${now}` : now);
  return s.replace(/\{(rate|rateIncl|min|p|t|c)(?::([\w-]+))?\}/g, (all, k, arg) => {
    const rate = rateFor(cfg, "regular") ?? 25;
    const vat = Number(cfg.params?.vatRate ?? 0.09);
    const m = (n) => money(n, lang, n % 1 ? 2 : 0);
    if (k === "rate") return deal(m(rate), m(off(rate)));
    if (k === "rateIncl") return deal(money(r2(rate * (1 + vat)), lang, 2), money(r2(off(rate) * (1 + vat)), lang, 2));
    if (k === "min") return String(cfg.services?.[arg]?.minHours ?? (arg === "regular" ? 2 : 3)).replace(".", lang === "en" ? "." : ",");
    const e = estimate(cfg, EX[arg] || {});
    if (k === "p") return e.price == null ? "–" : deal(money(r2(e.price + (e.promoExcl || 0) * (1 + e.vatRate)), lang), money(e.price, lang));
    if (k === "c") return String(e.cleaners);
    const h = e.onSiteMinutes / 60;
    const hs = String(Math.round(h * 2) / 2).replace(".", lang === "en" ? "." : ",");
    return lang === "en" ? `${hs} hours` : `${hs} uur`;
  });
}
export function rich(s, ctx) {
  return esc(fill(s, ctx))
    .replace(/~~(.+?)~~/g, '<s class="was">$1</s>')
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\[(.+?)\]\((.+?)\)/g, (m, text, href) => {
      const h = href.replace(/&amp;/g, "&");
      if (/^https?:/.test(h)) return `<a href="${esc(h)}" class="lnk" target="_blank" rel="noopener">${text}</a>`;
      return `<a href="${esc(localize(h, ctx.lang))}" class="lnk">${text}</a>`;
    });
}
const plain = (s, ctx) => fill(s, ctx).replace(/~~(.+?)~~ /g, "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/\[(.+?)\]\((.+?)\)/g, "$1");

// ---------- shared footer (all pages)
export function footerHTML(lang, business = {}) {
  const a = (id, text) => `<a href="${url(id, lang)}">${esc(text)}</a>`;
  const t = (k) => tx(k, lang);
  const svc = ["regular", "deep", "move"].map((id) => a(id, t("svc." + id))).join("");
  const areas = [a("regular", "Amsterdam"), ...AREAS.map((id) => a(id, CONTENT[id][lang].place))].join("");
  const tel = String(business.phone || "").replace(/\s/g, "");
  const telHref = "tel:" + (tel.startsWith("0") ? "+31" + tel.slice(1) : tel);
  return `<div class="wrap ftr-in">
      <div>
        <img src="/img/logo-light.svg" alt="Whistle Cleaning Service" width="176" height="45" style="height: 44px; width: auto">
        <p class="dim" style="margin: 20px 0 0; max-width: 340px" data-t="foot.about">${esc(t("foot.about"))}</p>
        <div class="col" style="margin-top: 20px">
          ${business.phone ? `<a href="${telHref}" data-phone>${esc(business.phone)}</a>` : ""}
          ${business.email ? `<a href="mailto:${esc(business.email)}" data-email>${esc(business.email)}</a>` : ""}
        </div>
      </div>
      <div class="col"><b class="fh" data-t="nav.services">${esc(t("nav.services"))}</b>${svc}${a("services", t("foot.compare"))}${a("prices", t("nav.prices"))}</div>
      <div class="col"><b class="fh" data-t="foot.areas">${esc(t("foot.areas"))}</b>${areas}</div>
      <div class="col"><b class="fh" data-t="foot.more">${esc(t("foot.more"))}</b>${a("tips", t("nav.tips"))}${a("faq", t("foot.faq"))}${a("prices", t("nav.bookC"))}<a href="/privacy" data-t="foot.privacy">${esc(t("foot.privacy"))}</a></div>
    </div>
    <div class="wrap ftr-base">
      <span data-legal data-t="foot.legal">${esc(t("foot.legal", { kvk: business.kvk || "", vat: business.vat || "" }))}</span>
      <span>${lang === "en" ? `<a href="${localize("/", "nl")}" hreflang="nl">Nederlands</a>` : `<a href="${localize("/", "en")}" hreflang="en">English</a>`}</span>
    </div>`;
}

// ---------- blocks
function sec(h, body, cls = "") {
  return `<section class="c-sec ${cls}"><div class="wrap c-grid">${h ? `<h2 class="c-h">${h}</h2>` : "<div></div>"}<div class="c-body">${body}</div></div></section>`;
}
function linkCards(ids, ctx, big) {
  return `<div class="c-links${big ? " big" : ""}">${ids.map((id) => {
    const c = CONTENT[id];
    const x = c[ctx.lang];
    const name = c.kind === "service" ? tx("svc." + id, ctx.lang) : x.h1;
    return `<a class="c-card" href="${url(id, ctx.lang)}"><img class="ph" data-photo="${c.img}" alt="${esc(name)}" loading="lazy" decoding="async"><span class="c-card-t">${esc(name)}</span><span class="muted">${esc(plain(x.card, ctx))}</span><span class="c-more">${esc(tx("c.read", ctx.lang))} →</span></a>`;
  }).join("")}</div>`;
}
const roomsHTML = (groups, lang) => `<div class="rooms">${groups.map(([name, items]) =>
  `<section class="room"><h3>${esc(typeof name === "string" ? name : L(name, lang))}</h3><ul class="ticks">${items.map((i) => `<li>${esc(typeof i === "string" ? i : L(i, lang))}</li>`).join("")}</ul></section>`).join("")}</div>`;

function block(b, ctx, faqs) {
  const { lang } = ctx;
  const h = b.h ? esc(plain(b.h, ctx)) : "";
  switch (b.t) {
    case "text": return sec(h, b.p.map((p) => `<p>${rich(p, ctx)}</p>`).join(""));
    case "note": return `<section class="c-sec"><div class="wrap c-grid"><div></div><p class="c-note">${rich(b.p, ctx)}</p></div></section>`;
    case "list": return sec(h, `<ul class="ticks c-ticks">${b.items.map((i) => `<li>${rich(i, ctx)}</li>`).join("")}</ul>`);
    case "chips": return sec(h, `<div class="chips">${b.items.map((i) => `<span class="chip">${esc(i)}</span>`).join("")}</div>`);
    case "steps": return sec(h, `<ol class="c-steps">${b.items.map(([t, p], n) => `<li><span class="c-n">${n + 1}</span><div><h3>${esc(t)}</h3><p class="muted">${rich(p, ctx)}</p></div></li>`).join("")}</ol>`, "soft");
    case "rooms": {
      const s = SVC[b.svc];
      const base = s.base ? `<p class="plus">+ ${esc(L(s.base, lang))}</p>` : "";
      const extra = s.furnished ? `<p class="muted" style="margin: 8px 0 0; font-size: 15px">${esc(lang === "en" ? "Furnished home, also:" : "Gemeubileerd huis, ook:")} ${esc(s.furnished[1].map((i) => L(i, lang)).join(", ").toLowerCase())}.</p>` : "";
      return `<section class="c-sec"><div class="wrap"><h2 class="c-h" style="margin-bottom: 24px">${h}</h2>${base}${roomsHTML(s.rooms, lang)}${extra}</div></section>`;
    }
    case "ba": {
      // before/after slider, only when both photos were uploaded in Studio
      const bs = `ba-${b.svc}-before`, as = `ba-${b.svc}-after`;
      if (!ctx.photos[bs] || !ctx.photos[as]) return "";
      const v = (slot) => `/photo/${slot}?v=${ctx.photos[slot]}`;
      return `<section class="c-sec"><div class="wrap"><h2 class="c-h" style="margin-bottom: 24px">${h}</h2>
        <div class="ba">
          <img src="${v(as)}" alt="${esc(tx("svcp.after", lang))}" loading="lazy">
          <div class="before"><img src="${v(bs)}" alt="${esc(tx("svcp.before", lang))}" loading="lazy"></div>
          <div class="line" aria-hidden="true"></div>
          <div class="knob" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></div>
          <span class="lbl l">${esc(tx("svcp.before", lang))}</span><span class="lbl r">${esc(tx("svcp.after", lang))}</span>
          <input type="range" min="0" max="100" value="50" aria-label="${esc(tx("svcp.drag", lang))}">
        </div></div></section>`;
    }
    case "gallery": {
      // photos from Studio → Photos → Photo gallery; hidden when there are none
      const slots = [1, 2, 3, 4, 5, 6].map((n) => `gal-${b.svc}-${n}`).filter((s) => ctx.photos[s]);
      if (!slots.length) return "";
      return `<section class="c-sec"><div class="wrap"><h2 class="c-h" style="margin-bottom: 24px">${h}</h2>
        <div class="gallery">${slots.map((s, i) => `<a href="/photo/${s}?v=${ctx.photos[s]}" data-lightbox><img src="/photo/${s}?v=${ctx.photos[s]}" alt="${esc(h)} ${i + 1}" loading="lazy" decoding="async"></a>`).join("")}</div></div></section>`;
    }
    case "checklist": return `<section class="c-sec"><div class="wrap"><h2 class="c-h" style="margin-bottom: 24px">${h}</h2>${roomsHTML(b.groups, lang)}</div></section>`;
    case "faq":
      faqs.push(...b.items);
      return sec(h, `<div class="faq">${b.items.map(([q, a]) => `<details><summary>${esc(plain(q, ctx))}</summary><p>${rich(a, ctx)}</p></details>`).join("")}</div>`);
    case "links": return b.h ? `<section class="c-sec"><div class="wrap"><h2 class="c-h" style="margin-bottom: 24px">${h}</h2>${linkCards(b.items, ctx, b.big)}</div></section>`
      : `<section class="c-sec"><div class="wrap">${linkCards(b.items, ctx, b.big)}</div></section>`;
    case "areas": {
      const others = ["regular", ...AREAS].filter((id) => id !== ctx.id);
      return sec(h, `<div class="chips">${others.map((id) => `<a class="chip" href="${url(id, lang)}">${esc(id === "regular" ? "Amsterdam" : CONTENT[id][lang].place)}</a>`).join("")}</div>`);
    }
    case "table": return sec(h, `<div class="c-table-w"><table class="c-table"><thead><tr>${b.head.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c, i) => i ? `<td>${rich(c, ctx)}</td>` : `<th>${esc(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`);
    case "examples": return sec(h, `<div class="c-table-w"><table class="c-table"><thead><tr><th>${esc(tx("ex.home", lang))}</th><th>${esc(tx("ex.svc", lang))}</th><th>${esc(tx("ex.price", lang))}</th></tr></thead><tbody>${b.rows.map(([home, svc, key]) => `<tr><th>${esc(home)}</th><td>${esc(svc)}</td><td><b>${esc(fill(`{p:${key}}`, ctx))}</b></td></tr>`).join("")}</tbody></table></div><p class="muted" style="font-size: 15px; margin-top: 12px">${esc(b.note)}</p>`);
    case "cta": return `<section class="c-sec"><div class="wrap"><div class="c-cta"><div><h2 class="c-h">${h}</h2><p>${rich(b.p, ctx)}</p></div><a href="${url("prices", lang)}" class="btn b-ink" data-t="cta.total">${esc(tx("cta.total", lang))}</a></div></div></section>`;
    default: return "";
  }
}

// ---------- structured data
function jsonld(obj) {
  return `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;
}
function crumbs(id, lang) {
  const c = CONTENT[id];
  const parent = c.kind === "service" || c.kind === "faq" ? "services" : c.kind === "article" ? "tips" : null;
  const list = [[tx("crumb.home", lang), url("home", lang)]];
  if (parent) list.push([parent === "services" ? tx("nav.services", lang) : CONTENT.tips[lang].crumb, url(parent, lang)]);
  list.push([c[lang].crumb, url(id, lang)]);
  return list;
}

// ---------- full page
export function contentPage(id, lang, { cfg, business = {}, photos = {} }) {
  const c = CONTENT[id];
  const x = c[lang];
  const ctx = { cfg, lang, id, photos };
  const other = lang === "en" ? "nl" : "en";
  const faqs = [];
  const body = x.blocks.map((b) => block(b, ctx, faqs)).join("\n");
  const cr = crumbs(id, lang);
  const canonical = BASE + url(id, lang);
  const img = `${BASE}/img/${c.img}.jpg`;

  const ld = [{
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: cr.map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: BASE + (u === "/" ? "/" : u) })),
  }];
  if (c.kind === "service" || c.kind === "area") {
    const rate = rateFor(cfg, c.svc || "regular");
    ld.push({
      "@context": "https://schema.org", "@type": "Service",
      name: c.kind === "service" ? tx("svc." + c.svc, lang) : x.h1,
      serviceType: c.kind === "service" ? tx("svc." + c.svc, lang) : (lang === "en" ? "House cleaning" : "Schoonmaak aan huis"),
      description: x.desc, url: canonical, image: img,
      provider: { "@id": BASE + "/#business" },
      areaServed: c.kind === "area" ? { "@type": "Place", name: x.place } : ["Amsterdam", "Amstelveen", "Diemen"].map((name) => ({ "@type": "City", name })),
      ...(rate ? { offers: { "@type": "Offer", priceCurrency: "EUR", priceSpecification: { "@type": "UnitPriceSpecification", price: rate, priceCurrency: "EUR", unitCode: "HUR", valueAddedTaxIncluded: false } } } : {}),
    });
  }
  if (c.kind === "article") {
    ld.push({
      "@context": "https://schema.org", "@type": "Article", headline: x.h1, description: x.desc, image: img,
      datePublished: c.date, dateModified: c.date, inLanguage: lang,
      author: { "@type": "Organization", name: "Whistle Cleaning Service", url: BASE + "/" },
      publisher: { "@id": BASE + "/#business" }, mainEntityOfPage: canonical,
    });
  }
  if (faqs.length) {
    ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: plain(q, ctx), acceptedAnswer: { "@type": "Answer", text: plain(a, ctx) } })) });
  }

  const t = (k) => esc(tx(k, lang));
  const date = c.date ? new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "nl-NL", { day: "numeric", month: "long", year: "numeric" }).format(new Date(c.date)) : "";
  const promo = promoFor(ctx.cfg);
  const promoFact = promo && x.facts ? `<li class="promo-fact">${esc(promoLine(promo, lang))}</li>` : "";
  const facts = x.facts ? `<ul class="c-facts">${promoFact}${x.facts.map((f) => `<li><span>${rich(f, ctx)}</span></li>`).join("")}</ul>` : "";
  const isTips = c.kind === "tips";

  return `<!doctype html>
<html lang="${lang}" data-lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(x.title)}</title>
  <meta name="description" content="${esc(plain(x.desc, ctx))}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="${c.kind === "article" ? "article" : "website"}">
  <meta property="og:site_name" content="Whistle Cleaning">
  <meta property="og:title" content="${esc(x.title)}">
  <meta property="og:description" content="${esc(plain(x.desc, ctx))}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${BASE}/og/${id}-${lang}.jpg?v=${OG_VERSION}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(x.h1)} · Whistle Cleaning Service">
  <meta property="og:locale" content="${lang === "en" ? "en_GB" : "nl_NL"}">
  <meta property="og:locale:alternate" content="${lang === "en" ? "nl_NL" : "en_GB"}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${BASE}/og/${id}-${lang}.jpg?v=${OG_VERSION}">
  <meta name="theme-color" content="#0F0F0F">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" href="/icon.svg?v=2" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600&amp;family=Inter:wght@400;500;600&amp;display=swap">
  <link rel="stylesheet" href="/css/web.css">
  ${ld.map(jsonld).join("\n  ")}
</head>
<body>
  <header class="hdr">
    <div class="wrap hdr-in">
      <a href="${url("home", lang)}" class="logo" aria-label="Whistle Cleaning Service home"><img src="/img/logo-dark.svg" alt="Whistle Cleaning Service" width="176" height="45"></a>
      <nav class="nav" aria-label="Menu">
        <a href="${url("services", lang)}"${c.kind === "service" ? ' aria-current="page"' : ""} data-t="nav.services"></a>
        <a href="${url("prices", lang)}" data-t="nav.prices"></a>
        <a href="${url("tips", lang)}"${c.kind === "article" || isTips ? ' aria-current="page"' : ""} data-t="nav.tips"></a>
        <a href="tel:" data-phone class="hide-sm"></a>
      </nav>
      <button type="button" class="lang1" data-lang-toggle></button>
      <a href="${url("prices", lang)}" class="btn b-gold m-cta" data-t="nav.priceShort"></a>
      <button type="button" class="menu-btn" aria-expanded="false" aria-controls="mnav" data-t-aria="nav.menu"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path class="mi-open" d="M4 7h16M4 12h16M4 17h16"/><path class="mi-close" d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>
    <nav class="mnav" id="mnav" aria-label="Menu" hidden>
      <a href="${url("services", lang)}" data-t="nav.services"></a>
      <a href="${url("prices", lang)}" data-t="nav.prices"></a>
      <a href="${url("tips", lang)}" data-t="nav.tips"></a>
      <a href="${url("prices", lang)}" data-t="nav.book"></a>
      <a href="tel:" data-phone></a>
    </nav>
  </header>
  <main>
    <section class="c-hero${isTips ? " slim" : ""}">
      <div class="wrap c-hero-in">
        <div>
          <nav class="crumbs" aria-label="${lang === "en" ? "Breadcrumb" : "Kruimelpad"}">${cr.map(([n, u], i) => i < cr.length - 1 ? `<a href="${u}">${esc(n)}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${esc(n)}</span>`).join("")}</nav>
          <p class="kicker">${esc(x.kicker)}</p>
          <h1>${esc(x.h1)}</h1>
          <p class="lede" style="margin-top: 20px">${esc(plain(x.lede, ctx))}</p>
          ${date ? `<p class="muted" style="margin: 16px 0 0; font-size: 15px">${t("c.updated")} ${esc(date)} · Whistle Cleaning</p>` : ""}
          ${c.kind === "article" || isTips ? "" : `<div class="row-btns"><a href="${url("prices", lang)}" class="btn b-gold" data-t="cta.total"></a><a href="tel:" class="btn b-line-d" data-phone data-t="cta.call"></a></div>`}
          ${facts}
        </div>
        ${isTips ? "" : `<img class="ph c-hero-img" data-photo="${c.img}" alt="${esc(x.h1)}" fetchpriority="high" width="1000" height="750">`}
      </div>
    </section>
${body}
    <section class="band">
      <img data-photo="move" alt="" loading="lazy" decoding="async">
      <div class="shade" aria-hidden="true"></div>
      <div class="wrap">
        <h2 class="d2" style="max-width: 680px" data-t="home.area"></h2>
        <div class="row-btns">
          <a href="${url("prices", lang)}" class="btn b-gold" data-t="cta.total"></a>
          <a href="tel:" class="btn b-line" data-phone data-t="cta.call"></a>
        </div>
        <a href="tel:" class="m-call" data-phone data-t="cta.orCall"></a>
      </div>
    </section>
  </main>
  <footer class="ftr"></footer>
  <script type="module" src="/js/common.js"></script>
</body>
</html>`;
}

// ---------- sitemap with both languages
export function sitemapXML() {
  const urls = ROUTES.filter((r) => !r.noindex).flatMap((r) => ["nl", "en"].map((l) => {
    const alt = ["nl", "en"].map((a) => `<xhtml:link rel="alternate" hreflang="${a}" href="${BASE}${r[a]}"/>`).join("")
      + `<xhtml:link rel="alternate" hreflang="x-default" href="${BASE}${r.nl}"/>`;
    return `<url><loc>${BASE}${r[l]}</loc>${alt}</url>`;
  }));
  urls.push(`<url><loc>${BASE}/privacy</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
}
