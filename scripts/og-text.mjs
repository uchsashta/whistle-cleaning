// Prints the headline of every page (both languages) for scripts/og-images.py.
import { ROUTES } from "../public/js/routes.js";
import { TEXT } from "../public/js/text.js";
import { CONTENT } from "../src/content.js";

const STATIC = {
  home: { img: "hero", nl: ["Schoonmaak aan huis in Amsterdam", TEXT["home.h1"][0]], en: ["Home cleaning in Amsterdam", TEXT["home.h1"][1]] },
  services: { img: "regular", nl: ["Diensten", "Reguliere schoonmaak, dieptereiniging en verhuisschoonmaak"], en: ["Services", "Regular, deep and move-in/out cleaning"] },
  prices: { img: "why", nl: ["Prijscalculator", "Zie je schoonmaakprijs in één minuut"], en: ["Price calculator", "See your cleaning price in one minute"] },
  book: { img: "why", nl: ["Boeken", "Kies een dag en tijd voor je schoonmaak"], en: ["Booking", "Pick a day and time for your cleaning"] },
};
const out = [];
for (const r of ROUTES) for (const lang of ["nl", "en"]) {
  const c = CONTENT[r.id];
  const [kicker, title] = c ? [c[lang].kicker, c[lang].h1] : STATIC[r.id][lang];
  out.push({ id: r.id, lang, kicker, title, img: c ? c.img : STATIC[r.id].img });
}
console.log(JSON.stringify(out));
