// Prints the headline of every page (both languages) for scripts/og-images.py.
import { ROUTES } from "../public/js/routes.js";
import { TEXT } from "../public/js/text.js";
import { CONTENT } from "../src/content.js";
import { DEFAULT_CONFIG } from "../src/defaults.js";

// pages where the regular-cleaning discount is shown (not on deep, move-out or booking pages)
const DISCOUNT_ON = new Set(["home", "services", "prices", "regular", "faq", "amstelveen", "diemen", "zuid", "west", "oost", "tips", "t-cost", "t-deep-vs-regular"]);
const maxDiscount = Math.max(...Object.values(DEFAULT_CONFIG.discounts || {}).map(Number));

const STATIC = {
  home: { img: "hero", nl: [TEXT["home.kicker"][0], TEXT["home.h1"][0]], en: [TEXT["home.kicker"][1], TEXT["home.h1"][1]] },
  services: { img: "regular", nl: ["Diensten", "Reguliere schoonmaak, dieptereiniging en verhuisschoonmaak"], en: ["Services", "Regular, deep and move-in/out cleaning"] },
  prices: { img: "why", nl: ["Prijscalculator", "Zie je schoonmaakprijs in één minuut"], en: ["Price calculator", "See your cleaning price in one minute"] },
  book: { img: "why", nl: ["Boeken", "Kies een dag en tijd voor je schoonmaak"], en: ["Booking", "Pick a day and time for your cleaning"] },
};
const out = [];
for (const r of ROUTES) for (const lang of ["nl", "en"]) {
  const c = CONTENT[r.id];
  const [kicker, title] = c ? [c[lang].kicker, c[lang].h1] : STATIC[r.id][lang];
  const offer = DISCOUNT_ON.has(r.id) && maxDiscount > 0
    ? (lang === "en" ? `Up to ${maxDiscount}% off regular cleaning` : `Tot ${maxDiscount}% korting op vaste schoonmaak`) : "";
  out.push({ id: r.id, lang, kicker, title, img: c ? c.img : STATIC[r.id].img, offer });
}
console.log(JSON.stringify(out));
