import { T, $, $$, esc, lang, onLang, config, photo } from "./common.js";

// What each service includes, room by room. [Dutch, English]
const L = (pair) => pair[lang === "en" ? 1 : 0];
const SVC = {
  regular: {
    blurb: ["Houdt een bewoond huis fris.", "Keeps a lived-in home fresh."],
    when: [["Je huis is al in goede staat", "Your home is already in good shape"], ["Je wilt dat het zo blijft", "You want it to stay that way"], ["Je hebt weinig tijd om schoon te maken", "You have little time for cleaning"]],
    base: null,
    rooms: [
      [["Keuken", "Kitchen"], [["Aanrecht en achterwand", "Countertops and backsplash"], ["Kookplaat, spoelbak en kranen", "Hob, sink and taps"], ["Kastdeurtjes en apparaten aan de buitenkant", "Cabinet fronts and appliances outside"], ["Tafel en stoelen, prullenbakken", "Table and chairs, bins"]]],
      [["Badkamer en toilet", "Bathroom and toilet"], [["Toilet, onder de rand en bril", "Toilet, under the rim and seat"], ["Douche of bad", "Shower or bath"], ["Wastafel, kraan en spiegel", "Sink, tap and mirror"], ["Planken en prullenbak", "Shelves and bin"]]],
      [["Slaapkamers", "Bedrooms"], [["Alle bereikbare oppervlakken afstoffen", "Dust all reachable surfaces"], ["Bed opmaken", "Make the bed"], ["Spiegels, opruimen, prullenbakken", "Mirrors, tidy up, bins"]]],
      [["Woonkamer", "Living room"], [["Oppervlakken, tv-meubel en tafels afstoffen", "Dust surfaces, TV unit, tables"], ["Glas en spiegels", "Glass and mirrors"], ["Kussens en prullenbakken", "Cushions and bins"]]],
      [["Hal", "Hallway"], [["Oppervlakken en schoenenplek", "Surfaces and shoe area"], ["Voordeur en klink", "Front door and handle"]]],
      [["Vloeren", "Floors"], [["Elke kamer stofzuigen", "Vacuum every room"], ["Harde vloeren dweilen", "Mop hard floors"]]],
    ],
  },
  deep: {
    blurb: ["Een volledige reset voor een huis dat meer nodig heeft dan een snelle schoonmaak.", "A full reset for a home that needs more than a quick clean."],
    when: [["Het is je eerste schoonmaak bij ons", "It is your first clean with us"], ["Het is meer dan een maand geleden dat er goed is schoongemaakt", "It has been more than a month since a good clean"], ["Voorjaarsschoonmaak, of voor bezoek of een vakantie", "Spring clean, or before guests or a holiday"], ["Er zit kalk, vet of opgehoopt stof", "There is limescale, grease or built-up dust"]],
    base: ["Alles van de reguliere schoonmaak, plus", "Everything in Regular Cleaning, plus"],
    rooms: [
      [["Keuken", "Kitchen"], [["Kookplaat, tegels en voegen ontvetten", "Degrease hob, tiles and grout"], ["Afzuigkap en filters", "Extractor hood and filters"], ["Alle kastdeurtjes en bovenkanten", "All cabinet fronts and tops"], ["Binnenkant magnetron", "Inside the microwave"], ["Spoelbak en kranen ontkalken", "Descale sink and taps"]]],
      [["Badkamer en toilet", "Bathroom and toilet"], [["Douchewand en tegels ontkalken", "Descale shower screen and tiles"], ["Voegen schrobben, schimmelplekjes verwijderen", "Scrub grout, remove mould spots"], ["Achter het toilet en de stortbak", "Behind the toilet and cistern"], ["Afvoeren en ventilatierooster", "Drains and ventilation grille"]]],
      [["Slaapkamers", "Bedrooms"], [["Onder het bed en lichte meubels", "Under the bed and light furniture"], ["Matras en bekleding stofzuigen", "Vacuum mattress and upholstery"], ["Plinten, vensterbanken, radiatoren", "Skirting boards, sills, radiators"], ["Bovenkant kasten, deurposten, lampen", "Wardrobe tops, door frames, lamps"]]],
      [["Woonkamer", "Living room"], [["Onder en achter de bank", "Under and behind the sofa"], ["Bank en bekleding stofzuigen", "Vacuum sofa and upholstery"], ["Planken en decoratie stuk voor stuk", "Shelves and decor item by item"], ["Plinten, vensterbanken, radiatoren", "Skirting boards, sills, radiators"]]],
      [["Ramen en balkon", "Windows and balcony"], [["Kozijnen en rails", "Window frames and tracks"], ["Jaloezieën en gordijnrails", "Blinds and curtain rails"], ["Balkonhek en balkondeur", "Balcony railing and door"]]],
      [["Vloeren", "Floors"], [["Randen en hoeken in detail", "Edges and corners in detail"]]],
    ],
  },
  move: {
    blurb: ["Klaar voor de oplevering: in elke kast en elk apparaat, met een fotoverslag.", "Ready for handover: inside every cupboard and appliance, with a photo report."],
    when: [["Je verhuist en wilt je borg terug", "You are moving out and want your deposit back"], ["Je trekt in, voordat je meubels er zijn", "You are moving in, before your furniture arrives"], ["Je bent verhuurder tussen twee huurders in", "You are a landlord between tenants"]],
    base: ["Alles van de dieptereiniging, plus", "Everything in Deep Detailed Cleaning, plus"],
    rooms: [
      [["Keuken", "Kitchen"], [["In elke kast en lade", "Inside every cabinet and drawer"], ["Binnenkant oven, roosters en bakplaten", "Inside oven, racks and trays"], ["Binnenkant koelkast, vriezer, vaatwasser", "Inside fridge, freezer, dishwasher"], ["Achter en onder apparaten", "Behind and under appliances"]]],
      [["Badkamer en toilet", "Bathroom and toilet"], [["In kastjes en spiegelkast", "Inside cabinets and mirror cabinet"], ["Lampen en armaturen", "Light fittings"], ["Kalkcontrole op opleveringsniveau", "Limescale check to handover standard"]]],
      [["Slaapkamers", "Bedrooms"], [["In kledingkasten en lades", "Inside wardrobes and drawers"], ["Vlekken op muren verwijderen", "Spot-clean walls"], ["Stopcontacten en scharnieren", "Sockets and hinges"]]],
      [["Woonkamer", "Living room"], [["In inbouwkasten", "Inside built-in cupboards"], ["Vlekken op muren verwijderen", "Spot-clean walls"], ["Stopcontacten, scharnieren, deurposten", "Sockets, hinges, door frames"]]],
      [["Hal en berging", "Hallway and storage"], [["Meterkast", "Meter cupboard"], ["Berging", "Storage room (berging)"], ["Voordeur buiten, brievenbus", "Front door outside, letterbox"]]],
      [["Afwerking", "Finish"], [["Balkonvloer schrobben", "Scrub balcony floor"], ["Strepen verwijderen, laatste dweilbeurt", "Remove scuffs, final mop"], ["Fotoverslag voor verhuurder of huurder", "Photo report for landlord or tenant"]]],
    ],
    furnished: [["Gemeubileerd huis", "Furnished home"], [["Onder en achter alle meubels", "Under and behind all furniture"], ["Bank, matras en bekleding stofzuigen", "Vacuum sofa, mattress, upholstery"], ["In losse kasten", "Inside freestanding cupboards"], ["Jaloezieën, tafel en stoelen, prullenbakken", "Blinds, table and chairs, bins"]]],
  },
};
const ADDONS = [["Binnenkant oven", "Inside oven"], ["Binnenkant koelkast en vriezer", "Inside fridge & freezer"], ["Binnenkant magnetron", "Inside microwave"], ["Binnenkant vaatwasser", "Inside dishwasher"], ["In keukenkastjes", "Inside kitchen cabinets"], ["In kledingkasten", "Inside wardrobes"], ["Ramen binnenkant", "Windows inside"], ["Trappen", "Stairs"], ["Balkon", "Balcony"], ["Berging", "Storage room"]];

let pick = ["regular", "deep", "move"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "regular";
let furnished = false;
let cfg = null;

function render() {
  const s = SVC[pick];
  $("#tabs").innerHTML = ["regular", "deep", "move"].map((id) =>
    `<button type="button" role="tab" class="tab" data-id="${id}" aria-selected="${id === pick}">${esc(T("svc." + id))}</button>`).join("");
  $("#p-img").src = photo(pick, cfg);
  $("#p-name").textContent = T("svc." + pick);
  $("#p-blurb").textContent = L(s.blurb);
  const minH = cfg?.minHours?.[pick] ?? (pick === "regular" ? 2 : 3);
  $("#p-min").textContent = T("svcp.min", { h: minH });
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
