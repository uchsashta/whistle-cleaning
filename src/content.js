// Text of the service, area and tips pages, in Dutch and English.
// Blocks are drawn by src/layout.js. In text you can use:
//   **bold**, [link text](/dutch-path)  (links are switched to the English address automatically)
//   {rate} hourly rate excl. VAT, {rateIncl} incl. VAT, {min:regular|deep|move} minimum hours,
//   {lead} the minimum booking notice from Studio settings (e.g. "48 uur" / "48 hours"),
//   {p:key} price incl. VAT of an example home below, {t:key} time at the home, {c:key} number of cleaners.
// Prices are worked out from the live calculator settings, so they always match the calculator.

export const EX = {
  studio: { service: "regular", studio: true, bathrooms: 1, m2: 35 },
  flat2: { service: "regular", bedrooms: 2, bathrooms: 1, living: 1, m2: 70 },
  house3: { service: "regular", bedrooms: 3, bathrooms: 1, toilets: 1, m2: 100, stairs: 1 },
  deep2: { service: "deep", bedrooms: 2, bathrooms: 1, m2: 70 },
  move2: { service: "move", bedrooms: 2, bathrooms: 1, m2: 70 },
  move3: { service: "move", bedrooms: 3, bathrooms: 1, toilets: 1, m2: 100, stairs: 1 },
};

const SVC_FACTS = {
  nl: (s) => ["Vanaf {rate} per uur excl. btw", `Minimaal {min:${s}} uur`, "Alle apparatuur inbegrepen", "Elke dag 07:00–22:00"],
  en: (s) => ["From {rate} per hour excl. VAT", `Minimum {min:${s}} hours`, "All equipment included", "Every day 07:00–22:00"],
};
const AREA_FACTS = {
  nl: ["Vanaf {rate} per uur excl. btw", "Alle apparatuur inbegrepen", "Elke dag 07:00–22:00"],
  en: ["From {rate} per hour excl. VAT", "All equipment included", "Every day 07:00–22:00"],
};

const BOOK_STEPS = {
  nl: { t: "steps", h: "Zo boek je", items: [
    ["Vertel ons over je huis", "Kamers, grootte, de staat van het huis en eventuele extra's. Dat kost ongeveer een minuut."],
    ["Zie je prijs", "Je ziet direct een schatting incl. btw. Pas daarna kies je of je boekt."],
    ["Kies een dag en tijd", "Elke dag van de week. We bevestigen binnen een paar uur via WhatsApp of e-mail."],
  ] },
  en: { t: "steps", h: "How to book", items: [
    ["Tell us about your home", "Rooms, size, the state of the home and any extras. It takes about a minute."],
    ["See your price", "You see an estimate incl. VAT straight away. Only then do you decide whether to book."],
    ["Pick a day and time", "Any day of the week. We confirm within a few hours by WhatsApp or email."],
  ] },
};

const SERVICE_LINKS = { t: "links", items: ["regular", "deep", "move"] };

export const CONTENT = {
  // ---------------------------------------------------------------- services
  regular: {
    kind: "service", svc: "regular", img: "regular",
    nl: {
      title: "Schoonmaak aan huis in Amsterdam | Whistle Cleaning",
      desc: "Schoonmaakster of huishoudelijke hulp nodig? Schoonmaak aan huis in Amsterdam, Amstelveen en Diemen. Wekelijks, om de 2 of 4 weken of eenmalig. Vanaf €25 per uur.",
      crumb: "Reguliere schoonmaak",
      kicker: "Reguliere schoonmaak",
      h1: "Schoonmaak aan huis in Amsterdam",
      lede: "Een vast team dat je huis fris houdt: keuken, badkamer, kamers en vloeren, elke keer in dezelfde volgorde. Wekelijks, om de 2 of 4 weken, of één keer.",
      card: "Houdt een bewoond huis fris. Wekelijks, om de 2 of 4 weken of eenmalig.",
      facts: SVC_FACTS.nl("regular"),
      blocks: [
        { t: "text", h: "Voor wie is reguliere schoonmaak?", p: [
          "Reguliere schoonmaak is voor een huis dat al in goede staat is en dat je zo wilt houden. Je komt thuis in een opgeruimd, fris huis, zonder dat je er zelf je weekend aan kwijt bent.",
          "Is het al een tijd geleden dat er goed is schoongemaakt, of zit er kalk en vet op plekken die je niet dagelijks ziet? Begin dan met een [dieptereiniging](/dieptereiniging-amsterdam). Daarna houdt een reguliere schoonmaak het makkelijk bij.",
        ] },
        { t: "rooms", h: "Wat we schoonmaken, kamer voor kamer", svc: "regular" },
        { t: "text", h: "Hoe vaak?", p: [
          "**Elke week** is ideaal voor gezinnen, huizen met huisdieren of als je vaak thuiswerkt. **Elke 2 weken** is voor de meeste stellen en kleine huishoudens genoeg. **Elke 4 weken** houdt het basisniveau op peil. Je kunt ook **één keer** boeken, bijvoorbeeld voor bezoek.",
          "Bij een vaste afspraak komt zoveel mogelijk hetzelfde team. Zij kennen je huis en weten waar je extra aandacht wilt.",
        ] },
        { t: "text", h: "Wat kost het?", p: [
          "We rekenen {rate} per uur excl. btw ({rateIncl} incl. 9% btw), met een minimum van {min:regular} uur. Een appartement met 2 slaapkamers van ongeveer 70 m² kost meestal rond **{p:flat2}** incl. btw per keer.",
          "Met de [prijscalculator](/prices) zie je in een minuut wat het voor jouw huis kost. Het is een schatting: als het werk ter plekke duidelijk anders is, bespreken we dat eerst met je.",
        ] },
        { t: "list", h: "Extra's die je kunt toevoegen", items: ["Binnenkant oven, koelkast, magnetron of vaatwasser", "In keukenkastjes of kledingkasten", "Ramen aan de binnenkant", "Trappen, balkon en berging"] },
        BOOK_STEPS.nl,
        { t: "faq", h: "Vragen over reguliere schoonmaak", items: [
          ["Moet ik thuis zijn?", "Nee, dat hoeft niet. Laat bij het boeken weten hoe we binnenkomen, bijvoorbeeld met een sleutel. Bij de eerste afspraak is het fijn als je er aan het begin even bent voor een korte rondgang."],
          ["Nemen jullie apparatuur mee?", "Ja. We nemen alle apparatuur mee, zoals stofzuiger, mopsysteem en doeken."],
          ["Kan ik een afspraak verzetten?", "Ja. Neem zo vroeg mogelijk contact met ons op via WhatsApp of telefoon, dan zoeken we samen een ander moment."],
          ["Is dit hetzelfde als een huishoudelijke hulp of schoonmaakster?", "Bijna. Het verschil is dat je bij ons een schoonmaakbedrijf inhuurt: je hoeft niemand in dienst te nemen of zelf iets te regelen, je krijgt een factuur en als je vaste schoonmaker ziek of op vakantie is, zoeken wij een oplossing."],
          ["Maken jullie ook schoon bij huisdieren?", "Ja. Geef in de calculator aan dat je huisdieren hebt, dan plannen we wat extra tijd in voor haren op vloeren en meubels."],
        ] },
        { ...SERVICE_LINKS, h: "Andere diensten" },
      ],
    },
    en: {
      title: "Home cleaning in Amsterdam | Whistle Cleaning",
      desc: "Looking for a house cleaner in Amsterdam? Home cleaning service in Amsterdam, Amstelveen and Diemen. Weekly, every 2 or 4 weeks, or one-off. From €25 per hour.",
      crumb: "Regular Cleaning",
      kicker: "Regular Cleaning",
      h1: "Home cleaning in Amsterdam",
      lede: "A regular team that keeps your home fresh: kitchen, bathroom, rooms and floors, in the same order every time. Weekly, every 2 or 4 weeks, or just once.",
      card: "Keeps a lived-in home fresh. Weekly, every 2 or 4 weeks, or one-off.",
      facts: SVC_FACTS.en("regular"),
      blocks: [
        { t: "text", h: "Who is regular cleaning for?", p: [
          "Regular cleaning is for a home that is already in good shape and that you want to keep that way. You come home to a tidy, fresh place without spending your weekend on it.",
          "Has it been a while since a proper clean, or is there limescale and grease in places you don't see every day? Start with a [deep clean](/dieptereiniging-amsterdam). After that, regular cleaning keeps it up easily.",
        ] },
        { t: "rooms", h: "What we clean, room by room", svc: "regular" },
        { t: "text", h: "How often?", p: [
          "**Every week** suits families, homes with pets or people who work from home a lot. **Every 2 weeks** is enough for most couples and small households. **Every 4 weeks** keeps a basic standard. You can also book **once**, for example before guests arrive.",
          "With a regular booking we send the same team as often as we can. They know your home and where you want extra attention.",
        ] },
        { t: "text", h: "What does it cost?", p: [
          "We charge {rate} per hour excl. VAT ({rateIncl} incl. 9% VAT), with a minimum of {min:regular} hours. A 2-bedroom flat of about 70 m² usually comes to around **{p:flat2}** incl. VAT per visit.",
          "The [price calculator](/prices) shows what your home costs in a minute. It is an estimate: if the work on site is clearly different, we talk it through with you first.",
        ] },
        { t: "list", h: "Extras you can add", items: ["Inside the oven, fridge, microwave or dishwasher", "Inside kitchen cabinets or wardrobes", "Windows on the inside", "Stairs, balcony and storage room"] },
        BOOK_STEPS.en,
        { t: "faq", h: "Questions about regular cleaning", items: [
          ["Do I need to be home?", "No. Tell us when you book how we get in, for example with a key. For the first visit it helps if you are there at the start for a short walkthrough."],
          ["Do you bring equipment?", "Yes. We bring all the equipment, such as a vacuum cleaner, mop system and cloths."],
          ["Can I move an appointment?", "Yes. Contact us as early as you can by WhatsApp or phone and we will find another time together."],
          ["Is this the same as hiring a cleaner privately?", "Almost. The difference is that you hire a cleaning company: you don't employ anyone or arrange anything yourself, you get an invoice, and if your regular cleaner is ill or on holiday, we sort out a solution."],
          ["Do you clean homes with pets?", "Yes. Tick pets in the calculator and we plan a little extra time for hair on floors and furniture."],
        ] },
        { ...SERVICE_LINKS, h: "Other services" },
      ],
    },
  },

  deep: {
    kind: "service", svc: "deep", img: "deep",
    nl: {
      title: "Dieptereiniging in Amsterdam | Whistle Cleaning",
      desc: "Dieptereiniging van je huis in Amsterdam: kalk, vet, plinten, onder en achter meubels. Een volledige reset, met 2 schoonmakers en alle apparatuur.",
      crumb: "Dieptereiniging",
      kicker: "Dieptereiniging",
      h1: "Dieptereiniging in Amsterdam",
      lede: "Een volledige reset voor een huis dat meer nodig heeft dan een snelle schoonmaak. Kalk, vet, stof op moeilijke plekken en elk hoekje, kamer voor kamer.",
      card: "Een volledige reset: kalk, vet en elk hoekje. Ideaal als eerste schoonmaak.",
      facts: SVC_FACTS.nl("deep"),
      blocks: [
        { t: "text", h: "Wanneer boek je een dieptereiniging?", p: [
          "Een dieptereiniging is de grote schoonmaak die je huis weer op nul zet. We doen alles van de [reguliere schoonmaak](/schoonmaak-amsterdam) en daarnaast de plekken die bij een gewone beurt overgeslagen worden: kalk op tegels en kranen, vet op de kookplaat en afzuigkap, stof op plinten, radiatoren en bovenop kasten.",
          "Veel klanten beginnen hiermee en houden het daarna fris met een reguliere schoonmaak om de 1, 2 of 4 weken.",
        ] },
        { t: "list", h: "Boek dit als", items: ["Het je eerste schoonmaak bij ons is", "Er al meer dan een maand niet goed is schoongemaakt", "Je een voorjaarsschoonmaak wilt, of het huis klaar wilt hebben voor bezoek of na een vakantie", "Er kalk, vet of opgehoopt stof zit"] },
        { t: "rooms", h: "Wat we schoonmaken, kamer voor kamer", svc: "deep" },
        { t: "text", h: "Wat kost een dieptereiniging?", p: [
          "Een dieptereiniging doen we met 2 schoonmakers, met een minimum van {min:deep} uur werk. Je betaalt {rate} per uur excl. btw ({rateIncl} incl. btw) voor het werk dat we samen doen.",
          "Voor een appartement met 2 slaapkamers van ongeveer 70 m² komt dat meestal op rond **{p:deep2}** incl. btw. Met 2 schoonmakers zijn we dan ongeveer {t:deep2} bij je thuis. Zit er veel kalk, vet of schimmel? Kies dat in de [calculator](/prices), dan zie je meteen een eerlijke schatting.",
        ] },
        { t: "note", p: "Een dieptereiniging is geen verhuisschoonmaak. Ga je verhuizen en wil je ook in alle kasten en apparaten laten schoonmaken, met een fotoverslag voor de oplevering? Kies dan een [verhuisschoonmaak](/verhuisschoonmaak-amsterdam)." },
        BOOK_STEPS.nl,
        { t: "faq", h: "Vragen over dieptereiniging", items: [
          ["Hoe lang duurt een dieptereiniging?", "Dat hangt af van de grootte en de staat van je huis. Een appartement met 2 slaapkamers duurt met 2 schoonmakers meestal ongeveer {t:deep2}. De calculator laat de verwachte tijd zien voordat je boekt."],
          ["Maken jullie ook de binnenkant van de oven en koelkast schoon?", "De binnenkant van de magnetron zit erbij. De binnenkant van oven, koelkast en vaatwasser kun je als extra toevoegen."],
          ["Halen jullie schimmel weg?", "We verwijderen schimmelplekjes op voegen en tegels in de badkamer. Bij schimmel die diep in muren of kitranden zit, is vaak een reparatie nodig. Dat vertellen we je dan eerlijk."],
          ["Moet ik de kamers eerst opruimen?", "Het helpt als losse spullen van de vloer en het aanrecht zijn. Dan kunnen we de tijd besteden aan het echte schoonmaakwerk."],
        ] },
        { ...SERVICE_LINKS, h: "Andere diensten" },
      ],
    },
    en: {
      title: "Deep cleaning in Amsterdam | Whistle Cleaning",
      desc: "Deep cleaning of your home in Amsterdam: limescale, grease, skirting boards, under and behind furniture. A full reset with 2 cleaners and all equipment.",
      crumb: "Deep Detailed Cleaning",
      kicker: "Deep Detailed Cleaning",
      h1: "Deep cleaning in Amsterdam",
      lede: "A full reset for a home that needs more than a quick clean. Limescale, grease, dust in hard-to-reach places and every corner, room by room.",
      card: "A full reset: limescale, grease and every corner. Ideal as a first clean.",
      facts: SVC_FACTS.en("deep"),
      blocks: [
        { t: "text", h: "When do you book a deep clean?", p: [
          "A deep clean is the big clean that resets your home. We do everything in [Regular Cleaning](/schoonmaak-amsterdam), plus the places a normal clean skips: limescale on tiles and taps, grease on the hob and extractor hood, dust on skirting boards, radiators and the tops of cupboards.",
          "Many customers start with one, then keep the home fresh with regular cleaning every 1, 2 or 4 weeks.",
        ] },
        { t: "list", h: "Book this when", items: ["It is your first clean with us", "It has been more than a month since a good clean", "You want a spring clean, or the home ready for guests or after a holiday", "There is limescale, grease or built-up dust"] },
        { t: "rooms", h: "What we clean, room by room", svc: "deep" },
        { t: "text", h: "What does a deep clean cost?", p: [
          "We do a deep clean with 2 cleaners, with a minimum of {min:deep} hours of work. You pay {rate} per hour excl. VAT ({rateIncl} incl. VAT) for the work we do together.",
          "For a 2-bedroom flat of about 70 m² that usually comes to around **{p:deep2}** incl. VAT. With 2 cleaners we are at your home for about {t:deep2}. Lots of limescale, grease or mould? Choose that in the [calculator](/prices) and you see a fair estimate straight away.",
        ] },
        { t: "note", p: "A deep clean is not a move-out clean. Moving house and want the inside of every cupboard and appliance cleaned too, with a photo report for the handover? Choose [Move-in/out Cleaning](/verhuisschoonmaak-amsterdam)." },
        BOOK_STEPS.en,
        { t: "faq", h: "Questions about deep cleaning", items: [
          ["How long does a deep clean take?", "It depends on the size and state of your home. A 2-bedroom flat usually takes about {t:deep2} with 2 cleaners. The calculator shows the expected time before you book."],
          ["Do you clean inside the oven and fridge?", "Inside the microwave is included. Inside the oven, fridge and dishwasher can be added as extras."],
          ["Do you remove mould?", "We remove mould spots on grout and tiles in the bathroom. Mould deep in walls or sealant often needs a repair. If so, we tell you honestly."],
          ["Should I tidy up first?", "It helps if loose items are off the floor and countertops. That way we spend the time on the real cleaning."],
        ] },
        { ...SERVICE_LINKS, h: "Other services" },
      ],
    },
  },

  move: {
    kind: "service", svc: "move", img: "move",
    nl: {
      title: "Verhuisschoonmaak en eindschoonmaak in Amsterdam | Whistle Cleaning",
      desc: "Verhuisschoonmaak in Amsterdam: in elke kast en elk apparaat, klaar voor de oplevering, met een fotoverslag. Leeg of gemeubileerd. Bekijk direct je prijs.",
      crumb: "Verhuisschoonmaak",
      kicker: "Verhuisschoonmaak",
      h1: "Verhuisschoonmaak in Amsterdam",
      lede: "Klaar voor de oplevering: in elke kast, lade en elk apparaat, met een fotoverslag voor je verhuurder. Voor het uittrekken, het intrekken of tussen twee huurders.",
      card: "Klaar voor de oplevering: in elke kast en elk apparaat, met fotoverslag.",
      facts: SVC_FACTS.nl("move"),
      blocks: [
        { t: "text", h: "Eindschoonmaak voor je borg, of een schoon begin", p: [
          "Bij het verlaten van een huurwoning moet je de woning schoon opleveren. Een verhuisschoonmaak (ook wel eindschoonmaak of opleverschoonmaak) zorgt dat er bij de inspectie niets op aan te merken is. We doen alles van de [dieptereiniging](/dieptereiniging-amsterdam), plus de binnenkant van alle kasten en apparaten, de meterkast en de berging.",
          "Trek je in? Dan maken we het huis schoon voordat je meubels er zijn. Zo begin je echt fris, en weet je dat ook de kasten schoon zijn voordat je spullen erin gaan.",
        ] },
        { t: "list", h: "Boek dit als", items: ["Je verhuist en je borg terug wilt", "Je intrekt, voordat je meubels er zijn", "Je verhuurder bent, tussen twee huurders in"] },
        { t: "rooms", h: "Wat we schoonmaken, kamer voor kamer", svc: "move" },
        { t: "text", h: "Leeg of gemeubileerd", p: [
          "Een leeg huis is het snelst. Staan de meubels er nog? Kies dan **gemeubileerd** in de calculator. Dan maken we ook onder en achter alle meubels schoon, stofzuigen we bank, matras en bekleding en maken we de binnenkant van losse kasten schoon.",
        ] },
        { t: "text", h: "Wat kost een verhuisschoonmaak?", p: [
          "We werken met 2 schoonmakers, met een minimum van {min:move} uur werk, tegen {rate} per uur excl. btw ({rateIncl} incl. btw).",
          "Een leeg appartement met 2 slaapkamers van ongeveer 70 m² kost meestal rond **{p:move2}** incl. btw; we zijn dan ongeveer {t:move2} bij je thuis. Een huis met 3 slaapkamers en een trap van ongeveer 100 m² komt rond **{p:move3}**. Je exacte schatting zie je in de [calculator](/prices).",
        ] },
        { t: "text", h: "Plan het slim", p: [
          "Plan de schoonmaak **nadat** de verhuizers klaar zijn en **voor** de oplevering, het liefst een dag ervoor. Lees ook onze [checklist voor de eindschoonmaak](/tips/checklist-eindschoonmaak-huurwoning) en [hoe je je borg terugkrijgt](/tips/borg-terug-na-verhuizen).",
        ] },
        BOOK_STEPS.nl,
        { t: "faq", h: "Vragen over verhuisschoonmaak", items: [
          ["Wat staat er in het fotoverslag?", "Na de schoonmaak maken we foto's van elke ruimte, inclusief keuken, badkamer en de binnenkant van apparaten. Die kun je aan je verhuurder laten zien of bewaren voor als er later vragen komen."],
          ["Moet ik erbij zijn?", "Nee. Je kunt de sleutel afgeven of laten ophalen. Laat het ons weten in de opmerkingen bij het boeken."],
          ["Kunnen jullie ook gaatjes dichten of schilderen?", "Nee, we doen alleen schoonmaakwerk. Kleine reparaties zoals gaatjes dichten kun je het beste vóór de schoonmaak laten doen, zodat het stof meteen meegenomen wordt."],
          ["Hoe snel kunnen jullie komen?", "Je kunt boeken vanaf {lead} van tevoren, elke dag van de week. Rond de maandwisseling is het druk, dus boek zo vroeg mogelijk."],
        ] },
        { ...SERVICE_LINKS, h: "Andere diensten" },
      ],
    },
    en: {
      title: "Move-out and end-of-tenancy cleaning in Amsterdam | Whistle Cleaning",
      desc: "Move-in/out cleaning in Amsterdam: inside every cupboard and appliance, ready for handover, with a photo report. Empty or furnished. See your price now.",
      crumb: "Move-in/out Cleaning",
      kicker: "Move-in/out Cleaning",
      h1: "Move-out cleaning in Amsterdam",
      lede: "Ready for handover: inside every cupboard, drawer and appliance, with a photo report for your landlord. For moving out, moving in, or between two tenants.",
      card: "Ready for handover: inside every cupboard and appliance, with a photo report.",
      facts: SVC_FACTS.en("move"),
      blocks: [
        { t: "text", h: "End-of-tenancy cleaning for your deposit, or a clean start", p: [
          "When you leave a rented home, you have to hand it back clean. A move-out clean (also called end-of-tenancy cleaning) makes sure there is nothing to point out at the inspection. We do everything in the [deep clean](/dieptereiniging-amsterdam), plus the inside of all cupboards and appliances, the meter cupboard and the storage room.",
          "Moving in? We clean the home before your furniture arrives. You start truly fresh, and you know the cupboards are clean before your things go in.",
        ] },
        { t: "list", h: "Book this when", items: ["You are moving out and want your deposit back", "You are moving in, before your furniture arrives", "You are a landlord between tenants"] },
        { t: "rooms", h: "What we clean, room by room", svc: "move" },
        { t: "text", h: "Empty or furnished", p: [
          "An empty home is quickest. Is the furniture still there? Choose **furnished** in the calculator. We then also clean under and behind all furniture, vacuum the sofa, mattress and upholstery, and clean inside freestanding cupboards.",
        ] },
        { t: "text", h: "What does a move-out clean cost?", p: [
          "We work with 2 cleaners, with a minimum of {min:move} hours of work, at {rate} per hour excl. VAT ({rateIncl} incl. VAT).",
          "An empty 2-bedroom flat of about 70 m² usually comes to around **{p:move2}** incl. VAT; we are then at your home for about {t:move2}. A 3-bedroom house with stairs of about 100 m² comes to around **{p:move3}**. See your exact estimate in the [calculator](/prices).",
        ] },
        { t: "text", h: "Plan it well", p: [
          "Plan the clean **after** the movers are done and **before** the handover, ideally the day before. Also read our [end-of-tenancy cleaning checklist](/tips/checklist-eindschoonmaak-huurwoning) and [how to get your deposit back](/tips/borg-terug-na-verhuizen).",
        ] },
        BOOK_STEPS.en,
        { t: "faq", h: "Questions about move-out cleaning", items: [
          ["What is in the photo report?", "After the clean we take photos of every room, including the kitchen, bathroom and the inside of appliances. You can show them to your landlord or keep them in case questions come up later."],
          ["Do I need to be there?", "No. You can hand over the key or have it collected. Let us know in the notes when you book."],
          ["Can you fill holes or paint?", "No, we only do cleaning. Small repairs like filling holes are best done before the clean, so the dust is cleaned up straight away."],
          ["How soon can you come?", "You can book from {lead} ahead, any day of the week. The end of the month is busy, so book as early as you can."],
        ] },
        { ...SERVICE_LINKS, h: "Other services" },
      ],
    },
  },

  faq: {
    kind: "faq", img: "hero",
    nl: {
      title: "Veelgestelde vragen over schoonmaak aan huis | Whistle Cleaning",
      desc: "Antwoorden over prijzen, btw, wat er is inbegrepen, apparatuur, thuis zijn, huisdieren, boeken en verzetten bij Whistle Cleaning in Amsterdam.",
      crumb: "Veelgestelde vragen",
      kicker: "Veelgestelde vragen",
      h1: "Veelgestelde vragen",
      lede: "Alles over prijzen, wat er bij elke schoonmaak zit en hoe boeken werkt. Staat je vraag er niet bij? Bel of app ons.",
      card: "Prijzen, btw, apparatuur, thuis zijn, boeken en verzetten.",
      blocks: [
        { t: "faq", h: "Prijzen", items: [
          ["Wat kost een schoonmaker per uur?", "We rekenen {rate} per uur excl. btw. Inclusief 9% btw is dat {rateIncl} per uur. Elke dienst heeft een minimum: {min:regular} uur voor een reguliere schoonmaak en {min:deep} uur voor een dieptereiniging of verhuisschoonmaak."],
          ["Is de prijs in de calculator definitief?", "Het is een schatting op basis van wat je invult. Als het werk ter plekke duidelijk anders is dan beschreven, bespreken we dat eerst met je voordat we verder gaan."],
          ["Zit de btw in de prijs?", "Ja. De prijs die je in de calculator ziet is altijd inclusief 9% btw."],
          ["Is reguliere schoonmaak goedkoper als ik vaker boek?", "Je betaalt hetzelfde uurtarief. Maar bij een vaste afspraak blijft je huis schoon, dus is er per keer minder werk en ben je per beurt meestal goedkoper uit."],
        ] },
        { t: "faq", h: "De schoonmaak", items: [
          ["Wat is het verschil tussen de drie diensten?", "[Reguliere schoonmaak](/schoonmaak-amsterdam) houdt een bewoond huis fris. [Dieptereiniging](/dieptereiniging-amsterdam) is een volledige reset, met kalk, vet en moeilijke plekken. [Verhuisschoonmaak](/verhuisschoonmaak-amsterdam) maakt een huis klaar voor de oplevering, ook in alle kasten en apparaten. Lees ook [welke je nodig hebt](/tips/dieptereiniging-of-reguliere-schoonmaak)."],
          ["Nemen jullie apparatuur mee?", "Ja. We nemen alle apparatuur mee, zoals stofzuiger, mopsysteem en doeken."],
          ["Met hoeveel schoonmakers komen jullie?", "Een reguliere schoonmaak doet meestal 1 schoonmaker. Een dieptereiniging en verhuisschoonmaak doen we met 2 schoonmakers, zodat we sneller klaar zijn."],
          ["Maken jullie ramen schoon?", "De binnenkant van ramen kun je als extra toevoegen. Bij een dieptereiniging maken we ook kozijnen, rails en jaloezieën schoon. Ramen aan de buitenkant doen we niet."],
          ["Maken jullie ook kantoren schoon?", "Nee, we richten ons op huizen en appartementen."],
        ] },
        { t: "faq", h: "Boeken en de afspraak", items: [
          ["Hoe boek ik?", "Vul de [calculator](/prices) in, bekijk je prijs en kies een dag en tijd. We bevestigen binnen een paar uur via WhatsApp of e-mail."],
          ["Op welke dagen en tijden komen jullie?", "Elke dag van de week, tussen 07:00 en 22:00. We tonen alleen starttijden waarmee we vóór 22:30 klaar zijn."],
          ["Hoe snel kunnen jullie komen?", "Je kunt boeken vanaf {lead} van tevoren, tot drie maanden vooruit."],
          ["Moet ik thuis zijn?", "Nee. Laat ons bij het boeken weten hoe we binnenkomen. Bij de eerste afspraak is het fijn als je er aan het begin even bent voor een korte rondgang."],
          ["Kan ik mijn afspraak verzetten?", "Ja. Neem zo vroeg mogelijk contact op via WhatsApp of telefoon, dan zoeken we samen een ander moment."],
          ["Ik heb huisdieren. Is dat een probleem?", "Nee. Geef het aan in de calculator, dan plannen we wat extra tijd in. Laat in de opmerkingen weten of we op iets moeten letten."],
        ] },
        { t: "faq", h: "Waar we werken", items: [
          ["In welke plaatsen werken jullie?", "In heel Amsterdam, en in [Amstelveen](/schoonmaak-amstelveen) en [Diemen](/schoonmaak-diemen)."],
        ] },
        { ...SERVICE_LINKS, h: "Onze diensten" },
      ],
    },
    en: {
      title: "Home cleaning FAQ | Whistle Cleaning Amsterdam",
      desc: "Answers about prices, VAT, what's included, equipment, being home, pets, booking and rescheduling with Whistle Cleaning in Amsterdam.",
      crumb: "FAQ",
      kicker: "FAQ",
      h1: "Frequently asked questions",
      lede: "Everything about prices, what each clean includes and how booking works. Can't find your question? Call or WhatsApp us.",
      card: "Prices, VAT, equipment, being home, booking and rescheduling.",
      blocks: [
        { t: "faq", h: "Prices", items: [
          ["What does a cleaner cost per hour?", "We charge {rate} per hour excl. VAT. Including 9% VAT that is {rateIncl} per hour. Each service has a minimum: {min:regular} hours for Regular Cleaning and {min:deep} hours for a deep clean or move-out clean."],
          ["Is the calculator price final?", "It is an estimate based on what you fill in. If the work on site is clearly different from what was described, we talk it through with you before we continue."],
          ["Is VAT included?", "Yes. The price you see in the calculator always includes 9% VAT."],
          ["Is regular cleaning cheaper if I book more often?", "The hourly rate is the same. But with a regular booking your home stays clean, so there is less work each time and each visit usually costs less."],
        ] },
        { t: "faq", h: "The cleaning", items: [
          ["What is the difference between the three services?", "[Regular Cleaning](/schoonmaak-amsterdam) keeps a lived-in home fresh. [Deep Detailed Cleaning](/dieptereiniging-amsterdam) is a full reset, including limescale, grease and hard-to-reach places. [Move-in/out Cleaning](/verhuisschoonmaak-amsterdam) gets a home ready for handover, including inside every cupboard and appliance. Also read [which one you need](/tips/dieptereiniging-of-reguliere-schoonmaak)."],
          ["Do you bring equipment?", "Yes. We bring all the equipment, such as a vacuum cleaner, mop system and cloths."],
          ["How many cleaners come?", "Regular Cleaning is usually done by 1 cleaner. Deep and move-out cleans are done by 2 cleaners, so we finish sooner."],
          ["Do you clean windows?", "Windows on the inside can be added as an extra. A deep clean also includes window frames, tracks and blinds. We don't clean windows on the outside."],
          ["Do you clean offices?", "No, we focus on houses and flats."],
        ] },
        { t: "faq", h: "Booking and the visit", items: [
          ["How do I book?", "Fill in the [calculator](/prices), see your price and pick a day and time. We confirm within a few hours by WhatsApp or email."],
          ["Which days and times do you work?", "Every day of the week, between 07:00 and 22:00. We only show start times that let us finish by 22:30."],
          ["How soon can you come?", "You can book from {lead} ahead, up to three months ahead."],
          ["Do I need to be home?", "No. Let us know when you book how we get in. For the first visit it helps if you are there at the start for a short walkthrough."],
          ["Can I reschedule?", "Yes. Contact us as early as you can by WhatsApp or phone and we will find another time together."],
          ["I have pets. Is that a problem?", "No. Tick it in the calculator and we plan a little extra time. Let us know in the notes if there is anything we should watch out for."],
        ] },
        { t: "faq", h: "Where we work", items: [
          ["Which areas do you cover?", "All of Amsterdam, plus [Amstelveen](/schoonmaak-amstelveen) and [Diemen](/schoonmaak-diemen)."],
        ] },
        { ...SERVICE_LINKS, h: "Our services" },
      ],
    },
  },

  // ---------------------------------------------------------------- areas
  amstelveen: area({
    img: "why",
    nl: {
      place: "Amstelveen",
      title: "Schoonmaak aan huis in Amstelveen | Whistle Cleaning",
      desc: "Schoonmaker in Amstelveen nodig? Reguliere schoonmaak, dieptereiniging en verhuisschoonmaak in alle wijken. Bekijk je prijs en boek online, elke dag 07:00–22:00.",
      lede: "Van Elsrijk tot Westwijk: een vast team dat je huis schoon houdt, met alle apparatuur. Elke dag van de week.",
      intro: [
        "Amstelveen heeft veel gezinswoningen met meerdere verdiepingen, een tuin en een berging, naast appartementen rond het Stadshart. Dat vraagt om een schoonmaak die verder gaat dan alleen de woonkamer: trappen, meerdere badkamers en slaapkamers boven.",
        "In de [calculator](/prices) vul je het aantal trappen, badkamers en toiletten in, zodat je prijs klopt voor een eengezinswoning. Veel internationale gezinnen in Amstelveen boeken in het Engels; onze hele website en communicatie is ook in het Engels.",
      ],
      hoods: ["Elsrijk", "Westwijk", "Middenhoven", "Bankras-Kostverloren", "Randwijck", "Keizer Karelpark", "Stadshart", "Groenelaan", "Waardhuizen", "Bovenkerk"],
      tips: ["Eengezinswoning? Geef het aantal trappen op, dan zit het traplopen en de overloop in je prijs.", "Heb je een berging of schuur? Kies die als extra.", "Werk je overdag? Laat ons weten waar de sleutel ligt of geef hem af bij de eerste afspraak."],
      faq: [
        ["Komen jullie in heel Amstelveen?", "Ja, in alle wijken van Amstelveen, inclusief Bovenkerk."],
        ["Kan ik een vaste schoonmaker voor mijn eengezinswoning krijgen?", "Ja. Kies reguliere schoonmaak met een vaste frequentie. We sturen zoveel mogelijk hetzelfde team."],
      ],
    },
    en: {
      place: "Amstelveen",
      title: "Home cleaning in Amstelveen | Whistle Cleaning",
      desc: "Need a cleaner in Amstelveen? Regular, deep and move-out cleaning in every neighbourhood. See your price and book online, every day 07:00–22:00.",
      lede: "From Elsrijk to Westwijk: a regular team that keeps your home clean, with all equipment. Every day of the week.",
      intro: [
        "Amstelveen has many family houses with several floors, a garden and a storage room, next to flats around the Stadshart. That calls for a clean that goes beyond the living room: stairs, several bathrooms and bedrooms upstairs.",
        "In the [calculator](/prices) you fill in the number of stairs, bathrooms and toilets, so your price is right for a family house. Many international families in Amstelveen book in English; our whole website and communication is in English too.",
      ],
      hoods: ["Elsrijk", "Westwijk", "Middenhoven", "Bankras-Kostverloren", "Randwijck", "Keizer Karelpark", "Stadshart", "Groenelaan", "Waardhuizen", "Bovenkerk"],
      tips: ["Family house? Enter the number of stairs, so the stairs and landing are in your price.", "Have a storage room or shed? Add it as an extra.", "Working during the day? Tell us where the key is, or hand it over at the first visit."],
      faq: [
        ["Do you cover all of Amstelveen?", "Yes, every neighbourhood in Amstelveen, including Bovenkerk."],
        ["Can I get a regular cleaner for my family house?", "Yes. Choose Regular Cleaning at a fixed frequency. We send the same team as often as we can."],
      ],
    },
  }),

  diemen: area({
    img: "regular",
    nl: {
      place: "Diemen",
      title: "Schoonmaak aan huis in Diemen | Whistle Cleaning",
      desc: "Schoonmaker in Diemen nodig? Reguliere schoonmaak, dieptereiniging en verhuisschoonmaak in Diemen-Noord, Zuid en Centrum. Bekijk je prijs en boek online.",
      lede: "Van Plantage de Sniep tot Holland Park: schoonmaak aan huis in heel Diemen, met alle apparatuur. Elke dag van de week.",
      intro: [
        "In Diemen staan veel nieuwere appartementen naast oudere rijtjeshuizen. Bij nieuwbouw met grote ramen en een balkon is het vooral het glas, de kalk in de badkamer en het balkon dat aandacht vraagt. In oudere woningen zijn dat de trappen, plinten en radiatoren.",
        "Diemen heeft ook veel huurders die in- en uittrekken. Voor de oplevering doen we een [verhuisschoonmaak](/verhuisschoonmaak-amsterdam) tot in elke kast en elk apparaat, met een fotoverslag.",
      ],
      hoods: ["Diemen-Centrum", "Diemen-Noord", "Diemen-Zuid", "Plantage de Sniep", "Holland Park", "Buitenlust", "Diemerknoop"],
      tips: ["Balkon? Voeg het toe als extra, dan schrobben we de vloer en maken we hek en deur schoon.", "Ramen aan de binnenkant kun je als extra kiezen.", "Studio? Vink het aan in de calculator voor een eerlijke prijs."],
      faq: [
        ["Komen jullie ook in Diemen-Zuid en Holland Park?", "Ja, in heel Diemen."],
        ["Doen jullie ook studentenkamers of studio's?", "Ja. Kies in de calculator dat het een studio is, dan wordt de prijs daarop aangepast."],
      ],
    },
    en: {
      place: "Diemen",
      title: "Home cleaning in Diemen | Whistle Cleaning",
      desc: "Need a cleaner in Diemen? Regular, deep and move-out cleaning in Diemen-Noord, Zuid and Centrum. See your price and book online, every day.",
      lede: "From Plantage de Sniep to Holland Park: home cleaning across Diemen, with all equipment. Every day of the week.",
      intro: [
        "Diemen has many newer flats next to older terraced houses. In new builds with big windows and a balcony, it is mostly the glass, bathroom limescale and the balcony that need attention. In older homes it is the stairs, skirting boards and radiators.",
        "Diemen also has many tenants moving in and out. For the handover we do a [move-out clean](/verhuisschoonmaak-amsterdam) inside every cupboard and appliance, with a photo report.",
      ],
      hoods: ["Diemen-Centrum", "Diemen-Noord", "Diemen-Zuid", "Plantage de Sniep", "Holland Park", "Buitenlust", "Diemerknoop"],
      tips: ["Balcony? Add it as an extra and we scrub the floor and clean the railing and door.", "Windows on the inside can be added as an extra.", "Studio? Tick it in the calculator for a fair price."],
      faq: [
        ["Do you come to Diemen-Zuid and Holland Park?", "Yes, all of Diemen."],
        ["Do you clean student rooms or studios?", "Yes. Choose studio in the calculator and the price is adjusted to it."],
      ],
    },
  }),

  zuid: area({
    img: "hero",
    nl: {
      place: "Amsterdam-Zuid",
      title: "Schoonmaak aan huis in Amsterdam-Zuid | Whistle Cleaning",
      desc: "Schoonmaker in Amsterdam-Zuid: De Pijp, Oud-Zuid, Rivierenbuurt, Buitenveldert en Zuidas. Reguliere schoonmaak, dieptereiniging en verhuisschoonmaak.",
      lede: "Van De Pijp tot Buitenveldert: schoonmaak aan huis in heel Amsterdam-Zuid, met alle apparatuur. Elke dag van de week.",
      intro: [
        "In Amsterdam-Zuid staan veel oude herenhuizen en vooroorlogse appartementen met hoge plafonds, stucwerk, houten vloeren en steile Amsterdamse trappen. Daar zit het werk in de details: plinten, deurposten, radiatoren en vloeren die niet te nat mogen worden.",
        "In de Zuidas en Buitenveldert staan juist moderne appartementen met veel glas. Daar is een [dieptereiniging](/dieptereiniging-amsterdam) vaak de beste start, met daarna een reguliere schoonmaak om de 1 of 2 weken.",
      ],
      hoods: ["De Pijp", "Oud-Zuid", "Museumkwartier", "Apollobuurt", "Stadionbuurt", "Rivierenbuurt", "Scheldebuurt", "Buitenveldert", "Zuidas"],
      tips: ["Steile trap naar je appartement? Geef het aantal trappen in het huis zelf op in de calculator.", "Houten vloer? Laat het ons weten in de opmerkingen, dan dweilen we met weinig water.", "Laat in de opmerkingen weten hoe we binnenkomen als je niet thuis bent."],
      faq: [
        ["Komen jullie in De Pijp en Oud-Zuid?", "Ja, in heel Amsterdam-Zuid, inclusief Buitenveldert en de Zuidas."],
        ["Gaan jullie voorzichtig om met houten vloeren?", "Ja. Laat het ons weten bij het boeken, dan dweilen we vochtig en niet nat."],
      ],
    },
    en: {
      place: "Amsterdam-Zuid",
      title: "Home cleaning in Amsterdam-Zuid | Whistle Cleaning",
      desc: "Cleaner in Amsterdam-Zuid: De Pijp, Oud-Zuid, Rivierenbuurt, Buitenveldert and Zuidas. Regular, deep and move-out cleaning. See your price and book online.",
      lede: "From De Pijp to Buitenveldert: home cleaning across Amsterdam-Zuid, with all equipment. Every day of the week.",
      intro: [
        "Amsterdam-Zuid has many old townhouses and pre-war flats with high ceilings, plasterwork, wooden floors and steep Amsterdam stairs. There the work is in the details: skirting boards, door frames, radiators and floors that must not get too wet.",
        "The Zuidas and Buitenveldert have modern flats with lots of glass. There a [deep clean](/dieptereiniging-amsterdam) is often the best start, followed by regular cleaning every 1 or 2 weeks.",
      ],
      hoods: ["De Pijp", "Oud-Zuid", "Museumkwartier", "Apollobuurt", "Stadionbuurt", "Rivierenbuurt", "Scheldebuurt", "Buitenveldert", "Zuidas"],
      tips: ["Steep stairs inside your home? Enter the number of flights in the calculator.", "Wooden floors? Tell us in the notes and we mop with very little water.", "Let us know in the notes how we get in if you are not home."],
      faq: [
        ["Do you come to De Pijp and Oud-Zuid?", "Yes, all of Amsterdam-Zuid, including Buitenveldert and the Zuidas."],
        ["Are you careful with wooden floors?", "Yes. Tell us when you book and we mop damp, not wet."],
      ],
    },
  }),

  west: area({
    img: "regular",
    nl: {
      place: "Amsterdam-West",
      title: "Schoonmaak aan huis in Amsterdam-West | Whistle Cleaning",
      desc: "Schoonmaker in Amsterdam-West: Oud-West, De Baarsjes, Bos en Lommer en Westerpark. Reguliere schoonmaak, dieptereiniging en verhuisschoonmaak. Boek online.",
      lede: "Van Oud-West tot Bos en Lommer: schoonmaak aan huis in heel Amsterdam-West, met alle apparatuur. Elke dag van de week.",
      intro: [
        "Amsterdam-West is een mix van oude bovenwoningen met een smalle trap, compacte appartementen en nieuwe woningen rond het Westerpark. Veel huizen hebben een open keuken en weinig opbergruimte, dus vet en stof komen sneller terug.",
        "Een vaste [reguliere schoonmaak](/schoonmaak-amsterdam) om de 1 of 2 weken houdt dat makkelijk bij. Gaat je huurcontract aflopen? Dan maken we het klaar voor de oplevering met een [verhuisschoonmaak](/verhuisschoonmaak-amsterdam).",
      ],
      hoods: ["Oud-West", "De Baarsjes", "Bos en Lommer", "Westerpark", "Kinkerbuurt", "Hoofdweg", "Staatsliedenbuurt", "Spaarndammerbuurt"],
      tips: ["Open keuken? Voeg de binnenkant van de oven of magnetron toe als die het nodig heeft.", "Bovenwoning met eigen trap? Vul het aantal trappen in de calculator in.", "Balkon of dakterras? Kies balkon als extra."],
      faq: [
        ["Komen jullie in heel Amsterdam-West?", "Ja, van Oud-West tot Bos en Lommer en het Westerpark."],
        ["Kunnen jullie op zaterdag of zondag komen?", "Ja. We werken elke dag van de week, van 07:00 tot 22:00."],
      ],
    },
    en: {
      place: "Amsterdam-West",
      title: "Home cleaning in Amsterdam-West | Whistle Cleaning",
      desc: "Cleaner in Amsterdam-West: Oud-West, De Baarsjes, Bos en Lommer and Westerpark. Regular, deep and move-out cleaning. See your price and book online.",
      lede: "From Oud-West to Bos en Lommer: home cleaning across Amsterdam-West, with all equipment. Every day of the week.",
      intro: [
        "Amsterdam-West is a mix of old upstairs flats with a narrow staircase, compact apartments and new homes around the Westerpark. Many homes have an open kitchen and little storage, so grease and dust come back faster.",
        "[Regular Cleaning](/schoonmaak-amsterdam) every 1 or 2 weeks keeps up with that easily. Is your lease ending? We get the home ready for handover with a [move-out clean](/verhuisschoonmaak-amsterdam).",
      ],
      hoods: ["Oud-West", "De Baarsjes", "Bos en Lommer", "Westerpark", "Kinkerbuurt", "Hoofdweg", "Staatsliedenbuurt", "Spaarndammerbuurt"],
      tips: ["Open kitchen? Add the inside of the oven or microwave if it needs it.", "Upstairs flat with its own stairs? Enter the number of flights in the calculator.", "Balcony or roof terrace? Add balcony as an extra."],
      faq: [
        ["Do you cover all of Amsterdam-West?", "Yes, from Oud-West to Bos en Lommer and the Westerpark."],
        ["Can you come on Saturday or Sunday?", "Yes. We work every day of the week, 07:00 to 22:00."],
      ],
    },
  }),

  oost: area({
    img: "deep",
    nl: {
      place: "Amsterdam-Oost",
      title: "Schoonmaak aan huis in Amsterdam-Oost | Whistle Cleaning",
      desc: "Schoonmaker in Amsterdam-Oost: Oosterparkbuurt, Watergraafsmeer, Indische Buurt en IJburg. Reguliere schoonmaak, dieptereiniging en verhuisschoonmaak.",
      lede: "Van de Oosterparkbuurt tot IJburg: schoonmaak aan huis in heel Amsterdam-Oost, met alle apparatuur. Elke dag van de week.",
      intro: [
        "Amsterdam-Oost heeft alles: klassieke appartementen in de Oosterparkbuurt en Dapperbuurt, gezinswoningen in de Watergraafsmeer en nieuwbouw met grote balkons op IJburg en het Oostelijk Havengebied.",
        "Op IJburg en Zeeburgereiland zijn het vooral de grote ramen, balkons en kalk in de badkamer die aandacht vragen. Daar is een [dieptereiniging](/dieptereiniging-amsterdam) een goed begin. In de oudere buurten zijn het juist de trappen, plinten en radiatoren.",
      ],
      hoods: ["Oosterparkbuurt", "Dapperbuurt", "Transvaalbuurt", "Indische Buurt", "Watergraafsmeer", "Oostelijk Havengebied", "IJburg", "Zeeburgereiland"],
      tips: ["Groot balkon of terras? Kies balkon als extra.", "Veel glas? Voeg ramen aan de binnenkant toe.", "Gezinswoning in de Watergraafsmeer? Vul trappen, badkamers en toiletten in voor een kloppende prijs."],
      faq: [
        ["Komen jullie ook op IJburg?", "Ja, in heel Amsterdam-Oost, inclusief IJburg en Zeeburgereiland."],
        ["Kan ik een schoonmaak boeken voor de dag waarop ik intrek?", "Ja. Plan het liefst een paar uur vóór de verhuizers komen, zodat het huis leeg en schoon is."],
      ],
    },
    en: {
      place: "Amsterdam-Oost",
      title: "Home cleaning in Amsterdam-Oost | Whistle Cleaning",
      desc: "Cleaner in Amsterdam-Oost: Oosterparkbuurt, Watergraafsmeer, Indische Buurt and IJburg. Regular, deep and move-out cleaning. See your price and book online.",
      lede: "From the Oosterparkbuurt to IJburg: home cleaning across Amsterdam-Oost, with all equipment. Every day of the week.",
      intro: [
        "Amsterdam-Oost has it all: classic flats in the Oosterparkbuurt and Dapperbuurt, family houses in the Watergraafsmeer, and new builds with big balconies on IJburg and in the Eastern Docklands.",
        "On IJburg and Zeeburgereiland it is mostly the big windows, balconies and bathroom limescale that need attention, so a [deep clean](/dieptereiniging-amsterdam) is a good start. In the older neighbourhoods it is the stairs, skirting boards and radiators.",
      ],
      hoods: ["Oosterparkbuurt", "Dapperbuurt", "Transvaalbuurt", "Indische Buurt", "Watergraafsmeer", "Oostelijk Havengebied", "IJburg", "Zeeburgereiland"],
      tips: ["Big balcony or terrace? Add balcony as an extra.", "Lots of glass? Add windows on the inside.", "Family house in the Watergraafsmeer? Fill in stairs, bathrooms and toilets for a correct price."],
      faq: [
        ["Do you come to IJburg?", "Yes, all of Amsterdam-Oost, including IJburg and Zeeburgereiland."],
        ["Can I book a clean for the day I move in?", "Yes. Ideally plan it a few hours before the movers arrive, so the home is empty and clean."],
      ],
    },
  }),

  // ---------------------------------------------------------------- tips
  tips: {
    kind: "tips", img: "move",
    nl: {
      title: "Schoonmaaktips en advies | Whistle Cleaning Amsterdam",
      desc: "Praktische tips over schoonmaken, de eindschoonmaak van je huurwoning, je borg terugkrijgen en wat een schoonmaker in Amsterdam kost.",
      crumb: "Tips",
      kicker: "Tips",
      h1: "Schoonmaaktips en advies",
      lede: "Praktische uitleg van ons team: over verhuizen, je borg, de juiste schoonmaak kiezen en wat het kost.",
      card: "Praktische uitleg over verhuizen, je borg en de juiste schoonmaak.",
      blocks: [{ t: "links", items: ["t-checklist", "t-deposit", "t-cost", "t-deep-vs-regular"], big: true }],
    },
    en: {
      title: "Cleaning tips and advice | Whistle Cleaning Amsterdam",
      desc: "Practical tips on cleaning, end-of-tenancy cleaning, getting your deposit back and what a cleaner costs in Amsterdam.",
      crumb: "Tips",
      kicker: "Tips",
      h1: "Cleaning tips and advice",
      lede: "Practical advice from our team: on moving, your deposit, choosing the right clean and what it costs.",
      card: "Practical advice on moving, your deposit and choosing the right clean.",
      blocks: [{ t: "links", items: ["t-checklist", "t-deposit", "t-cost", "t-deep-vs-regular"], big: true }],
    },
  },

  "t-checklist": {
    kind: "article", img: "move", date: "2026-12-05",
    nl: {
      title: "Checklist eindschoonmaak huurwoning (per kamer) | Whistle Cleaning",
      desc: "Complete checklist voor de eindschoonmaak van je huurwoning, kamer voor kamer. Met tips voor de voorinspectie, foto's en de oplevering.",
      crumb: "Checklist eindschoonmaak",
      kicker: "Verhuizen",
      h1: "Checklist eindschoonmaak huurwoning",
      lede: "Ga je uit je huurwoning? Met deze checklist, kamer voor kamer, lever je het huis schoon op en voorkom je discussie over je borg.",
      card: "Kamer voor kamer alles wat schoon moet voor de oplevering.",
      blocks: [
        { t: "text", h: "Waarom de eindschoonmaak zo belangrijk is", p: [
          "Bij het einde van je huurcontract lever je de woning op. De verhuurder kijkt dan of het huis in dezelfde staat is als toen je erin trok, op normale slijtage na. Een vieze keuken of kalk in de badkamer is geen slijtage: de verhuurder kan schoonmaakkosten dan van je borg aftrekken.",
          "Een goede eindschoonmaak kost een paar uur, maar voorkomt dat je een deel van je borg kwijt bent. Hieronder staat alles wat je niet mag vergeten.",
        ] },
        { t: "checklist", h: "De checklist, kamer voor kamer", groups: [
          ["Keuken", ["Binnenkant van alle kastjes en lades", "Oven, roosters en bakplaten", "Koelkast en vriezer (ontdooien!)", "Vaatwasser, filter en deurrubbers", "Afzuigkap en filters ontvetten", "Kookplaat, tegels en voegen", "Spoelbak en kranen ontkalken", "Achter en onder apparaten"]],
          ["Badkamer en toilet", ["Douchewand, tegels en voegen ontkalken", "Schimmelplekjes op voegen en kit", "Toilet, onder de rand en achter de pot", "Wastafel, kraan en spiegel", "Binnenkant kastjes en spiegelkast", "Afvoeren en ventilatierooster", "Lampen en armaturen"]],
          ["Slaapkamers en woonkamer", ["Binnenkant kledingkasten en inbouwkasten", "Plinten, vensterbanken en radiatoren", "Deurposten, deuren en klinken", "Stopcontacten en lichtschakelaars", "Vlekken op muren", "Kozijnen, rails en jaloezieën"]],
          ["Hal, berging en buiten", ["Meterkast", "Berging leeg en geveegd", "Voordeur en brievenbus", "Balkon geschrobd", "Trap en overloop"]],
          ["Als laatste", ["Alle vloeren gestofzuigd en gedweild", "Strepen en vlekken verwijderd", "Foto's van elke ruimte gemaakt"]],
        ] },
        { t: "steps", h: "Zo pak je het aan", items: [
          ["Eerst leeg, dan schoon", "Maak pas schoon als alle spullen eruit zijn. Anders moet je opnieuw beginnen na de verhuizers."],
          ["Van boven naar beneden", "Begin bij lampen, kasten en vensterbanken en eindig met de vloer. Zo valt het stof op een plek die je nog schoonmaakt."],
          ["Maak foto's", "Fotografeer elke ruimte na de schoonmaak, met datum. Dat is je bewijs als er later vragen komen."],
        ] },
        { t: "text", h: "Tips voor de oplevering", p: [
          "Vraag of je verhuurder een **voorinspectie** doet. Dan hoor je ruim van tevoren wat er nog moet gebeuren, en heb je tijd om het op te lossen.",
          "Kleine reparaties, zoals gaatjes in de muur dichten, zijn meestal voor rekening van de huurder. Doe die **vóór** de schoonmaak, dan wordt het stof meteen meegenomen.",
          "Lees ook [hoe je je borg terugkrijgt na het verhuizen](/tips/borg-terug-na-verhuizen).",
        ] },
        { t: "cta", h: "Geen tijd om het zelf te doen?", p: "Onze [verhuisschoonmaak](/verhuisschoonmaak-amsterdam) doet deze hele checklist, met 2 schoonmakers en een fotoverslag voor je verhuurder." },
      ],
    },
    en: {
      title: "End-of-tenancy cleaning checklist (room by room) | Whistle Cleaning",
      desc: "A complete end-of-tenancy cleaning checklist for your rented home, room by room. With tips for the pre-inspection, photos and the handover.",
      crumb: "End-of-tenancy checklist",
      kicker: "Moving",
      h1: "End-of-tenancy cleaning checklist",
      lede: "Moving out of a rented home? With this room-by-room checklist you hand the home back clean and avoid arguments about your deposit.",
      card: "Everything that needs to be clean for the handover, room by room.",
      blocks: [
        { t: "text", h: "Why the final clean matters", p: [
          "At the end of your lease you hand the home back. The landlord checks whether it is in the same state as when you moved in, apart from normal wear and tear. A dirty kitchen or limescale in the bathroom is not wear and tear: the landlord can then deduct cleaning costs from your deposit.",
          "A good final clean takes a few hours, but it keeps you from losing part of your deposit. Below is everything you must not forget.",
        ] },
        { t: "checklist", h: "The checklist, room by room", groups: [
          ["Kitchen", ["Inside every cabinet and drawer", "Oven, racks and trays", "Fridge and freezer (defrost!)", "Dishwasher, filter and door seals", "Degrease extractor hood and filters", "Hob, tiles and grout", "Descale sink and taps", "Behind and under appliances"]],
          ["Bathroom and toilet", ["Descale shower screen, tiles and grout", "Mould spots on grout and sealant", "Toilet, under the rim and behind the bowl", "Sink, tap and mirror", "Inside cabinets and mirror cabinet", "Drains and ventilation grille", "Lights and fittings"]],
          ["Bedrooms and living room", ["Inside wardrobes and built-in cupboards", "Skirting boards, sills and radiators", "Door frames, doors and handles", "Sockets and light switches", "Marks on walls", "Window frames, tracks and blinds"]],
          ["Hallway, storage and outside", ["Meter cupboard", "Storage room emptied and swept", "Front door and letterbox", "Balcony scrubbed", "Stairs and landing"]],
          ["Last of all", ["All floors vacuumed and mopped", "Scuffs and marks removed", "Photos taken of every room"]],
        ] },
        { t: "steps", h: "How to go about it", items: [
          ["Empty first, then clean", "Only clean once everything is out. Otherwise you start again after the movers."],
          ["Top to bottom", "Start with lights, cupboards and sills and finish with the floor. That way dust falls where you still have to clean."],
          ["Take photos", "Photograph every room after the clean, with the date. That is your proof if questions come up later."],
        ] },
        { t: "text", h: "Tips for the handover", p: [
          "Ask whether your landlord does a **pre-inspection**. You then hear well in advance what still needs doing, and you have time to fix it.",
          "Small repairs, such as filling holes in the wall, are usually the tenant's job. Do them **before** the clean, so the dust is cleaned up straight away.",
          "Also read [how to get your deposit back after moving](/tips/borg-terug-na-verhuizen).",
        ] },
        { t: "cta", h: "No time to do it yourself?", p: "Our [move-out clean](/verhuisschoonmaak-amsterdam) covers this whole checklist, with 2 cleaners and a photo report for your landlord." },
      ],
    },
  },

  "t-cost": {
    kind: "article", img: "regular", date: "2026-12-05",
    nl: {
      title: "Wat kost een schoonmaker in Amsterdam? | Whistle Cleaning",
      desc: "Wat kost een schoonmaker in Amsterdam per uur en per beurt? Uitleg over uurtarief, btw, minimum aantal uur en voorbeeldprijzen voor een studio, appartement en huis.",
      crumb: "Wat kost een schoonmaker?",
      kicker: "Prijzen",
      h1: "Wat kost een schoonmaker in Amsterdam?",
      lede: "Uurtarief, btw, minimum en wat het uiteindelijk per beurt kost. Met voorbeeldprijzen voor een studio, een appartement en een eengezinswoning.",
      card: "Uurtarief, btw en voorbeeldprijzen voor een studio, appartement en huis.",
      blocks: [
        { t: "text", h: "Waar de prijs van afhangt", p: [
          "Een schoonmaker rekent bijna altijd per uur. Wat je per beurt betaalt, hangt af van hoeveel werk er is. Dat bepalen vooral: de **grootte** van je huis (kamers, badkamers en vierkante meters), de **staat** waarin het is, het **soort schoonmaak** en eventuele **extra's**, zoals de binnenkant van de oven of de ramen.",
          "Let bij het vergelijken ook op of de prijs **inclusief btw** is en of er een **minimum** aantal uur geldt. Een laag uurtarief met een hoog minimum kan uiteindelijk duurder zijn.",
        ] },
        { t: "text", h: "Onze prijzen", p: [
          "Wij rekenen {rate} per uur excl. btw, dat is {rateIncl} incl. 9% btw. Een reguliere schoonmaak is minimaal {min:regular} uur, een dieptereiniging of verhuisschoonmaak minimaal {min:deep} uur. Alle apparatuur is inbegrepen; er komen geen reiskosten bij.",
        ] },
        { t: "examples", h: "Voorbeeldprijzen", note: "Schattingen incl. btw, voor een huis in normale staat. De calculator rekent met jouw huis.", rows: [
          ["Studio, ongeveer 35 m²", "Reguliere schoonmaak", "studio"],
          ["Appartement, 2 slaapkamers, ongeveer 70 m²", "Reguliere schoonmaak", "flat2"],
          ["Eengezinswoning, 3 slaapkamers, trap, ongeveer 100 m²", "Reguliere schoonmaak", "house3"],
          ["Appartement, 2 slaapkamers, ongeveer 70 m²", "Dieptereiniging", "deep2"],
          ["Leeg appartement, 2 slaapkamers, ongeveer 70 m²", "Verhuisschoonmaak", "move2"],
        ] },
        { t: "text", h: "Zo houd je de kosten laag", p: [
          "**Boek op vaste momenten.** Een huis dat elke 1 of 2 weken wordt schoongemaakt, wordt nooit echt vies. Daardoor is er per beurt minder werk.",
          "**Begin met een dieptereiniging.** Als er veel kalk en vet zit, kost een reguliere schoonmaak steeds meer tijd. Eén keer een [dieptereiniging](/dieptereiniging-amsterdam) maakt de beurten daarna sneller.",
          "**Ruim van tevoren op.** Spullen van de vloer en het aanrecht halen scheelt tijd die je anders betaalt.",
        ] },
        { t: "cta", h: "Wat kost het voor jouw huis?", p: "Vul de [prijscalculator](/prices) in en zie in een minuut je geschatte prijs incl. btw." },
      ],
    },
    en: {
      title: "What does a cleaner cost in Amsterdam? | Whistle Cleaning",
      desc: "What does a cleaner cost in Amsterdam per hour and per visit? Hourly rate, VAT, minimum hours and example prices for a studio, a flat and a family house.",
      crumb: "What does a cleaner cost?",
      kicker: "Prices",
      h1: "What does a cleaner cost in Amsterdam?",
      lede: "Hourly rate, VAT, minimums and what it really costs per visit. With example prices for a studio, a flat and a family house.",
      card: "Hourly rate, VAT and example prices for a studio, a flat and a house.",
      blocks: [
        { t: "text", h: "What the price depends on", p: [
          "A cleaner almost always charges by the hour. What you pay per visit depends on how much work there is. The main factors are the **size** of your home (rooms, bathrooms and square metres), the **state** it is in, the **type of clean** and any **extras**, such as inside the oven or the windows.",
          "When you compare, also check whether the price **includes VAT** and whether there is a **minimum** number of hours. A low hourly rate with a high minimum can end up costing more.",
        ] },
        { t: "text", h: "Our prices", p: [
          "We charge {rate} per hour excl. VAT, which is {rateIncl} incl. 9% VAT. Regular Cleaning is at least {min:regular} hours, a deep clean or move-out clean at least {min:deep} hours. All equipment is included and there are no travel costs.",
        ] },
        { t: "examples", h: "Example prices", note: "Estimates incl. VAT, for a home in normal condition. The calculator works it out for your home.", rows: [
          ["Studio, about 35 m²", "Regular Cleaning", "studio"],
          ["Flat, 2 bedrooms, about 70 m²", "Regular Cleaning", "flat2"],
          ["Family house, 3 bedrooms, stairs, about 100 m²", "Regular Cleaning", "house3"],
          ["Flat, 2 bedrooms, about 70 m²", "Deep Detailed Cleaning", "deep2"],
          ["Empty flat, 2 bedrooms, about 70 m²", "Move-in/out Cleaning", "move2"],
        ] },
        { t: "text", h: "How to keep costs down", p: [
          "**Book at regular intervals.** A home cleaned every 1 or 2 weeks never gets really dirty, so there is less work each visit.",
          "**Start with a deep clean.** With lots of limescale and grease, every regular clean takes longer. One [deep clean](/dieptereiniging-amsterdam) makes the visits after it faster.",
          "**Tidy up beforehand.** Clearing the floor and countertops saves time you would otherwise pay for.",
        ] },
        { t: "cta", h: "What does it cost for your home?", p: "Fill in the [price calculator](/prices) and see your estimated price incl. VAT in a minute." },
      ],
    },
  },

  "t-deep-vs-regular": {
    kind: "article", img: "deep", date: "2026-12-05",
    nl: {
      title: "Dieptereiniging of reguliere schoonmaak: wat heb je nodig? | Whistle Cleaning",
      desc: "Wat is het verschil tussen een dieptereiniging en een reguliere schoonmaak? Wanneer kies je welke, en hoe combineer je ze slim? Met een overzicht.",
      crumb: "Dieptereiniging of regulier?",
      kicker: "Advies",
      h1: "Dieptereiniging of reguliere schoonmaak: wat heb je nodig?",
      lede: "Ze lijken op elkaar, maar doen iets anders. Zo kies je de schoonmaak die past bij je huis, zonder te veel te betalen.",
      card: "Het verschil, wanneer je welke kiest en hoe je ze combineert.",
      blocks: [
        { t: "text", h: "Het korte antwoord", p: [
          "Een **reguliere schoonmaak** houdt een schoon huis schoon. Een **dieptereiniging** maakt een huis dat dat niet meer is weer helemaal schoon. Is het meer dan een maand geleden dat er goed is schoongemaakt, of zie je kalk, vet of stof op plinten en radiatoren? Dan heb je eerst een dieptereiniging nodig.",
        ] },
        { t: "table", h: "Het verschil in één overzicht", head: ["", "Reguliere schoonmaak", "Dieptereiniging"], rows: [
          ["Doel", "Fris houden", "Volledige reset"],
          ["Keuken", "Aanrecht, kookplaat, spoelbak, kastdeurtjes buiten", "Plus ontvetten van tegels en afzuigkap, alle kastdeurtjes, binnenkant magnetron"],
          ["Badkamer", "Toilet, douche, wastafel, spiegel", "Plus ontkalken, voegen schrobben, achter het toilet, afvoeren"],
          ["Kamers", "Afstoffen, bed opmaken, opruimen", "Plus onder meubels, plinten, radiatoren, bovenkant kasten"],
          ["Schoonmakers", "Meestal 1", "2"],
          ["Minimum", "{min:regular} uur", "{min:deep} uur"],
          ["Voorbeeld, 2 slaapkamers", "ongeveer {p:flat2}", "ongeveer {p:deep2}"],
        ] },
        { t: "text", h: "De slimste combinatie", p: [
          "De meeste huizen zijn het best af met **eerst één dieptereiniging en daarna een reguliere schoonmaak** om de 1, 2 of 4 weken. Na de dieptereiniging is alles op nul gezet, en de reguliere beurten houden het zo, in minder tijd.",
          "Een tweede dieptereiniging is daarna meestal pas nodig bij een voorjaarsschoonmaak of voor een speciale gelegenheid.",
        ] },
        { t: "text", h: "En een verhuisschoonmaak?", p: [
          "Ga je verhuizen? Dan is een [verhuisschoonmaak](/verhuisschoonmaak-amsterdam) de juiste keuze. Die doet alles van de dieptereiniging, plus de binnenkant van elke kast en elk apparaat, met een fotoverslag voor de oplevering.",
        ] },
        { ...SERVICE_LINKS, h: "Bekijk de diensten" },
      ],
    },
    en: {
      title: "Deep clean or regular cleaning: which do you need? | Whistle Cleaning",
      desc: "What is the difference between a deep clean and regular cleaning? When to choose which, and how to combine them well. With a side-by-side overview.",
      crumb: "Deep or regular?",
      kicker: "Advice",
      h1: "Deep clean or regular cleaning: which do you need?",
      lede: "They look alike but do different things. Here is how to choose the clean that fits your home, without paying too much.",
      card: "The difference, when to choose which, and how to combine them.",
      blocks: [
        { t: "text", h: "The short answer", p: [
          "**Regular cleaning** keeps a clean home clean. A **deep clean** gets a home that is no longer clean back to fully clean. Has it been more than a month since a good clean, or do you see limescale, grease or dust on skirting boards and radiators? Then you need a deep clean first.",
        ] },
        { t: "table", h: "The difference at a glance", head: ["", "Regular Cleaning", "Deep Detailed Cleaning"], rows: [
          ["Goal", "Keep it fresh", "Full reset"],
          ["Kitchen", "Countertops, hob, sink, cabinet fronts", "Plus degreasing tiles and hood, all cabinet fronts, inside the microwave"],
          ["Bathroom", "Toilet, shower, sink, mirror", "Plus descaling, scrubbing grout, behind the toilet, drains"],
          ["Rooms", "Dusting, making beds, tidying", "Plus under furniture, skirting boards, radiators, tops of cupboards"],
          ["Cleaners", "Usually 1", "2"],
          ["Minimum", "{min:regular} hours", "{min:deep} hours"],
          ["Example, 2 bedrooms", "about {p:flat2}", "about {p:deep2}"],
        ] },
        { t: "text", h: "The smartest combination", p: [
          "Most homes do best with **one deep clean first, then regular cleaning** every 1, 2 or 4 weeks. The deep clean resets everything, and the regular visits keep it that way in less time.",
          "After that, another deep clean is usually only needed for a spring clean or a special occasion.",
        ] },
        { t: "text", h: "And a move-out clean?", p: [
          "Moving house? Then [Move-in/out Cleaning](/verhuisschoonmaak-amsterdam) is the right choice. It covers everything in the deep clean, plus the inside of every cupboard and appliance, with a photo report for the handover.",
        ] },
        { ...SERVICE_LINKS, h: "See the services" },
      ],
    },
  },

  "t-deposit": {
    kind: "article", img: "move", date: "2026-12-05",
    nl: {
      title: "Zo krijg je je borg terug na verhuizen | Whistle Cleaning",
      desc: "Je borg terugkrijgen na het verhuizen: wat zegt de wet, binnen hoeveel dagen moet de verhuurder betalen en wat mag hij inhouden? Met praktische tips.",
      crumb: "Borg terug na verhuizen",
      kicker: "Verhuizen",
      h1: "Zo krijg je je borg terug na verhuizen",
      lede: "Wat de regels zeggen, wat je verhuurder mag inhouden en wat je zelf doet om je volledige borg terug te krijgen.",
      card: "De regels, wat je verhuurder mag inhouden en wat je zelf doet.",
      blocks: [
        { t: "text", h: "De regels in het kort", p: [
          "Voor huurcontracten vanaf 1 juli 2023 mag een verhuurder maximaal **twee maanden kale huur** als borg vragen. Na het einde van de huur moet de verhuurder de borg binnen **14 dagen** terugbetalen.",
          "Is er schade of een huurachterstand? Dan mag de verhuurder die kosten verrekenen, maar moet hij het restant binnen **30 dagen** terugbetalen, met een schriftelijke specificatie van de kosten. Normale slijtage mag niet van je borg af. Bekijk de actuele regels op [Rijksoverheid.nl](https://www.rijksoverheid.nl/onderwerpen/woning-huren/vraag-en-antwoord/woning-huren-waarborgsom).",
        ] },
        { t: "list", h: "Wat je verhuurder wél mag inhouden", items: ["Achterstallige huur", "Servicekosten die je nog moet betalen", "Kosten voor schade die je zelf hebt veroorzaakt", "Kosten om een vies opgeleverd huis schoon te maken"] },
        { t: "steps", h: "Vijf stappen naar je volledige borg", items: [
          ["Zoek je inspectierapport op", "Kijk hoe het huis eruitzag toen je erin trok. Dat is de maatstaf bij de oplevering."],
          ["Vraag om een voorinspectie", "Dan hoor je op tijd wat er nog moet gebeuren."],
          ["Doe kleine reparaties", "Gaatjes dichten, lampjes vervangen en kleine dingen die bij de huurder horen. Doe dit vóór de schoonmaak."],
          ["Lever het huis schoon op", "Volg onze [checklist eindschoonmaak](/tips/checklist-eindschoonmaak-huurwoning), of laat een [verhuisschoonmaak](/verhuisschoonmaak-amsterdam) doen."],
          ["Leg alles vast", "Maak foto's van elke ruimte op de dag van de oplevering, en teken alleen een opleverrapport waar je het mee eens bent."],
        ] },
        { t: "text", h: "En als je je borg niet terugkrijgt?", p: [
          "Stuur je verhuurder eerst een brief of e-mail waarin je de borg terugvraagt, met een termijn. Krijg je dan nog steeds niets, of ben je het niet eens met wat er is ingehouden? Dan kun je naar het juridisch loket, de gemeente of de rechter. Je foto's en het opleverrapport zijn dan je bewijs.",
        ] },
        { t: "note", p: "Dit artikel geeft algemene uitleg en is geen juridisch advies. Voor jouw situatie kun je terecht bij het Juridisch Loket." },
        { t: "cta", h: "Huis schoon opleveren zonder zorgen?", p: "Onze [verhuisschoonmaak](/verhuisschoonmaak-amsterdam) maakt je huis klaar voor de oplevering, met een fotoverslag als bewijs." },
      ],
    },
    en: {
      title: "How to get your deposit back after moving | Whistle Cleaning",
      desc: "Getting your rental deposit back in the Netherlands: what the law says, how many days your landlord has to pay and what they may deduct. With practical tips.",
      crumb: "Get your deposit back",
      kicker: "Moving",
      h1: "How to get your deposit back after moving",
      lede: "What the rules say, what your landlord may deduct, and what you can do to get your full deposit back.",
      card: "The rules, what your landlord may deduct and what you can do.",
      blocks: [
        { t: "text", h: "The rules in short", p: [
          "For leases signed from 1 July 2023, a landlord in the Netherlands may ask for a deposit of at most **two months' basic rent**. After the lease ends, the landlord must pay the deposit back within **14 days**.",
          "Is there damage or rent owed? Then the landlord may deduct those costs, but must pay back the rest within **30 days**, with a written breakdown of the costs. Normal wear and tear may not be deducted. See the current rules on [Rijksoverheid.nl](https://www.rijksoverheid.nl/onderwerpen/woning-huren/vraag-en-antwoord/woning-huren-waarborgsom) (Dutch government).",
        ] },
        { t: "list", h: "What your landlord may deduct", items: ["Rent arrears", "Service charges you still owe", "Costs of damage you caused", "Costs of cleaning a home handed back dirty"] },
        { t: "steps", h: "Five steps to your full deposit", items: [
          ["Find your move-in report", "Check what the home looked like when you moved in. That is the standard at the handover."],
          ["Ask for a pre-inspection", "You then hear in time what still needs doing."],
          ["Do small repairs", "Filling holes, replacing bulbs and the small jobs that are the tenant's. Do these before the clean."],
          ["Hand the home back clean", "Follow our [end-of-tenancy checklist](/tips/checklist-eindschoonmaak-huurwoning), or book a [move-out clean](/verhuisschoonmaak-amsterdam)."],
          ["Record everything", "Take photos of every room on handover day, and only sign a handover report you agree with."],
        ] },
        { t: "text", h: "What if you don't get your deposit back?", p: [
          "First send your landlord a letter or email asking for the deposit, with a deadline. Still nothing, or do you disagree with what was deducted? You can go to the Juridisch Loket (free legal advice), the municipality or the court. Your photos and the handover report are then your proof.",
        ] },
        { t: "note", p: "This article gives general information and is not legal advice. For your situation, contact the Juridisch Loket." },
        { t: "cta", h: "Hand the home back without worries?", p: "Our [move-out clean](/verhuisschoonmaak-amsterdam) gets your home ready for handover, with a photo report as proof." },
      ],
    },
  },
};

// Area pages all follow the same layout; only the text differs.
function area({ img, nl, en }) {
  const build = (L, x) => {
    const isNl = L === "nl";
    return {
      title: x.title, desc: x.desc,
      crumb: isNl ? `Schoonmaak ${x.place}` : `Cleaning ${x.place}`,
      kicker: isNl ? "Werkgebied" : "Service area",
      h1: isNl ? `Schoonmaak aan huis in ${x.place}` : `Home cleaning in ${x.place}`,
      lede: x.lede,
      card: isNl ? `Schoonmaak aan huis in ${x.place}.` : `Home cleaning in ${x.place}.`,
      facts: AREA_FACTS[L],
      place: x.place,
      blocks: [
        { t: "text", h: isNl ? `Schoonmaken in ${x.place}` : `Cleaning in ${x.place}`, p: x.intro },
        { t: "chips", h: isNl ? "Wijken waar we komen" : "Neighbourhoods we cover", items: x.hoods },
        { ...SERVICE_LINKS, h: isNl ? `Onze diensten in ${x.place}` : `Our services in ${x.place}` },
        { t: "list", h: isNl ? "Tips voor je boeking" : "Tips for your booking", items: x.tips },
        BOOK_STEPS[L],
        { t: "faq", h: isNl ? `Vragen over schoonmaak in ${x.place}` : `Questions about cleaning in ${x.place}`, items: [
          ...x.faq,
          isNl
            ? ["Wat kost een schoonmaker in " + x.place + "?", "Hetzelfde als in de rest van Amsterdam: {rate} per uur excl. btw ({rateIncl} incl. btw), zonder reiskosten. In de [calculator](/prices) zie je de prijs voor je eigen huis."]
            : ["What does a cleaner cost in " + x.place + "?", "The same as in the rest of Amsterdam: {rate} per hour excl. VAT ({rateIncl} incl. VAT), with no travel costs. The [calculator](/prices) shows the price for your home."],
        ] },
        { t: "areas", h: isNl ? "Ook in de buurt" : "Also nearby" },
      ],
    };
  };
  return { kind: "area", img, nl: build("nl", nl), en: build("en", en) };
}
