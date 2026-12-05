// Every page that exists in Dutch and English, with its address in each language.
// Used by the server (to send the right language) and by the browser (to point links at the right language).
export const ROUTES = [
  { id: "home", nl: "/", en: "/en", meta: "home" },
  { id: "services", nl: "/services", en: "/en/services", meta: "svcp" },
  { id: "prices", nl: "/prices", en: "/en/prices", meta: "calc" },
  { id: "book", nl: "/book", en: "/en/book", meta: "book", noindex: true },
  // service pages
  { id: "regular", nl: "/schoonmaak-amsterdam", en: "/en/home-cleaning-amsterdam" },
  { id: "deep", nl: "/dieptereiniging-amsterdam", en: "/en/deep-cleaning-amsterdam" },
  { id: "move", nl: "/verhuisschoonmaak-amsterdam", en: "/en/move-out-cleaning-amsterdam" },
  { id: "faq", nl: "/veelgestelde-vragen", en: "/en/faq" },
  // areas
  { id: "amstelveen", nl: "/schoonmaak-amstelveen", en: "/en/cleaning-amstelveen" },
  { id: "diemen", nl: "/schoonmaak-diemen", en: "/en/cleaning-diemen" },
  { id: "zuid", nl: "/schoonmaak-amsterdam-zuid", en: "/en/cleaning-amsterdam-zuid" },
  { id: "west", nl: "/schoonmaak-amsterdam-west", en: "/en/cleaning-amsterdam-west" },
  { id: "oost", nl: "/schoonmaak-amsterdam-oost", en: "/en/cleaning-amsterdam-oost" },
  // tips
  { id: "tips", nl: "/tips", en: "/en/tips" },
  { id: "t-checklist", nl: "/tips/checklist-eindschoonmaak-huurwoning", en: "/en/tips/end-of-tenancy-cleaning-checklist" },
  { id: "t-cost", nl: "/tips/wat-kost-een-schoonmaker-amsterdam", en: "/en/tips/what-does-a-cleaner-cost-amsterdam" },
  { id: "t-deep-vs-regular", nl: "/tips/dieptereiniging-of-reguliere-schoonmaak", en: "/en/tips/deep-or-regular-cleaning" },
  { id: "t-deposit", nl: "/tips/borg-terug-na-verhuizen", en: "/en/tips/get-your-deposit-back" },
];

export const AREAS = ["amstelveen", "diemen", "zuid", "west", "oost"];
export const ARTICLES = ["t-checklist", "t-cost", "t-deep-vs-regular", "t-deposit"];

export const routeById = (id) => ROUTES.find((r) => r.id === id);

export function routeForPath(path) {
  const p = path.length > 1 ? path.replace(/\/+$/, "") : path;
  for (const r of ROUTES) {
    if (r.en === p) return { route: r, lang: "en" };
    if (r.nl === p) return { route: r, lang: "nl" };
  }
  return null;
}

// "/services#deep" -> "/en/services#deep" (or back to Dutch)
export function localize(href, lang) {
  const m = String(href).match(/^(\/[^?#]*)(.*)$/);
  if (!m) return href;
  const hit = routeForPath(m[1]);
  return hit ? hit.route[lang] + m[2] : href;
}
