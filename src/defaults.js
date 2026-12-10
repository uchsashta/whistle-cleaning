// Default configuration. Every value can be changed in /admin; the saved version lives in D1.
export const DEFAULT_CONFIG = {
 "version": 1,
 "tasks": [
  {
   "id": "S1",
   "area": "setup",
   "en": "Arrival, walkthrough, set up gear",
   "nl": "Aankomst, rondgang, spullen klaarzetten",
   "min": 5,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "job"
  },
  {
   "id": "S2",
   "area": "setup",
   "en": "Final check",
   "nl": "Eindcontrole",
   "min": 5,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "job"
  },
  {
   "id": "K1",
   "area": "kitchen",
   "en": "Wipe countertops and backsplash",
   "nl": "Aanrecht en achterwand afnemen",
   "min": 6,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K2",
   "area": "kitchen",
   "en": "Clean hob surface",
   "nl": "Kookplaat schoonmaken",
   "min": 4,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K3",
   "area": "kitchen",
   "en": "Clean sink and taps",
   "nl": "Gootsteen en kranen schoonmaken",
   "min": 4,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K4",
   "area": "kitchen",
   "en": "Wipe cabinet fronts and handles (spot)",
   "nl": "Kastfronten en grepen afnemen (vlekken)",
   "min": 4,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K5",
   "area": "kitchen",
   "en": "Wipe outside of appliances",
   "nl": "Buitenkant apparaten afnemen",
   "min": 4,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K6",
   "area": "kitchen",
   "en": "Wipe dining table and chairs",
   "nl": "Eettafel en stoelen afnemen",
   "min": 3,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 0,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K7",
   "area": "kitchen",
   "en": "Empty bin, new bag",
   "nl": "Prullenbak legen, nieuwe zak",
   "min": 2,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 0,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K8",
   "area": "kitchen",
   "en": "Degrease hob and knobs thoroughly",
   "nl": "Kookplaat en knoppen grondig ontvetten",
   "min": 6,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K9",
   "area": "kitchen",
   "en": "Degrease tiles and grout behind hob and sink",
   "nl": "Tegels en voegen achter kookplaat en gootsteen ontvetten",
   "min": 7,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K10",
   "area": "kitchen",
   "en": "Wash all cabinet fronts fully, plus tops of cabinets",
   "nl": "Alle kastfronten volledig afwassen, ook bovenop",
   "min": 8,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K11",
   "area": "kitchen",
   "en": "Extractor hood outside and filters",
   "nl": "Afzuigkap buitenkant en filters",
   "min": 8,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K12",
   "area": "kitchen",
   "en": "Inside microwave",
   "nl": "Binnenkant magnetron",
   "min": 20,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 0,
    "move_furnished": 0
   },
   "unit": "kitchen"
  },
  {
   "id": "K13",
   "area": "kitchen",
   "en": "Descale sink, taps and drain",
   "nl": "Gootsteen, kranen en afvoer ontkalken",
   "min": 4,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K14",
   "area": "kitchen",
   "en": "Clean inside of bin and bin cupboard",
   "nl": "Binnenkant prullenbak en afvalkast",
   "min": 3,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K15",
   "area": "kitchen",
   "en": "Light switches and sockets",
   "nl": "Lichtschakelaars en stopcontacten",
   "min": 2,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K16",
   "area": "kitchen",
   "en": "Inside all cabinets and drawers",
   "nl": "Binnenkant alle kasten en lades",
   "min": 15,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K17",
   "area": "kitchen",
   "en": "Inside oven, racks and trays",
   "nl": "Binnenkant oven, roosters en bakplaten",
   "min": 30,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K18",
   "area": "kitchen",
   "en": "Inside fridge and freezer",
   "nl": "Binnenkant koelkast en vriezer",
   "min": 15,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K19",
   "area": "kitchen",
   "en": "Inside dishwasher and filter",
   "nl": "Binnenkant vaatwasser en filter",
   "min": 9,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K20",
   "area": "kitchen",
   "en": "Behind and under movable appliances",
   "nl": "Achter en onder verplaatsbare apparaten",
   "min": 9,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "kitchen"
  },
  {
   "id": "K21",
   "area": "kitchen",
   "en": "Inside tumble dryer: drum, door seal and lint filter",
   "nl": "Binnenkant wasdroger: trommel, deurrubber en pluizenfilter",
   "min": 15,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 0,
    "move_furnished": 0
   },
   "unit": "job"
  },
  {
   "id": "B1",
   "area": "bathroom",
   "en": "Clean and disinfect toilet",
   "nl": "Toilet schoonmaken en desinfecteren",
   "min": 10,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B2",
   "area": "bathroom",
   "en": "Clean sink and tap",
   "nl": "Wastafel en kraan schoonmaken",
   "min": 4,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B3",
   "area": "bathroom",
   "en": "Clean shower / bath",
   "nl": "Douche / bad schoonmaken",
   "min": 10,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B4",
   "area": "bathroom",
   "en": "Clean mirror",
   "nl": "Spiegel schoonmaken",
   "min": 2,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B5",
   "area": "bathroom",
   "en": "Wipe shelves and surfaces",
   "nl": "Planken en oppervlakken afnemen",
   "min": 3,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B6",
   "area": "bathroom",
   "en": "Empty bin",
   "nl": "Prullenbak legen",
   "min": 1,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 0,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B7",
   "area": "bathroom",
   "en": "Descale shower screen and wall tiles",
   "nl": "Douchewand en wandtegels ontkalken",
   "min": 11,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B8",
   "area": "bathroom",
   "en": "Scrub grout, remove mould spots",
   "nl": "Voegen schrobben, schimmelplekjes verwijderen",
   "min": 11,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B9",
   "area": "bathroom",
   "en": "Descale taps and shower head",
   "nl": "Kranen en douchekop ontkalken",
   "min": 4,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B10",
   "area": "bathroom",
   "en": "Toilet base, behind toilet, cistern",
   "nl": "Voet van toilet, achter toilet, stortbak",
   "min": 6,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B11",
   "area": "bathroom",
   "en": "Clear drains (hair removal)",
   "nl": "Afvoeren reinigen (haren verwijderen)",
   "min": 3,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B12",
   "area": "bathroom",
   "en": "Ventilation grille",
   "nl": "Ventilatierooster",
   "min": 3,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B13",
   "area": "bathroom",
   "en": "Outside of cabinets, door, switches",
   "nl": "Buitenkant kastjes, deur, schakelaars",
   "min": 3,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B14",
   "area": "bathroom",
   "en": "Inside cabinets, drawers, mirror cabinet",
   "nl": "Binnenkant kastjes, lades, spiegelkast",
   "min": 6,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B15",
   "area": "bathroom",
   "en": "Light fittings",
   "nl": "Lampen en armaturen",
   "min": 3,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "B16",
   "area": "bathroom",
   "en": "Limescale check to inspection standard",
   "nl": "Kalkcontrole op opleveringsniveau",
   "min": 6,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bathroom"
  },
  {
   "id": "T1",
   "area": "toilet",
   "en": "Clean and disinfect toilet",
   "nl": "Toilet schoonmaken en desinfecteren",
   "min": 10,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "toilet"
  },
  {
   "id": "T2",
   "area": "toilet",
   "en": "Clean hand basin and tap",
   "nl": "Fonteintje en kraan schoonmaken",
   "min": 2,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "toilet"
  },
  {
   "id": "T3",
   "area": "toilet",
   "en": "Tiles, behind toilet, cistern, door",
   "nl": "Tegels, achter toilet, stortbak, deur",
   "min": 7,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "toilet"
  },
  {
   "id": "T4",
   "area": "toilet",
   "en": "Ventilation grille, light fitting",
   "nl": "Ventilatierooster, lamp",
   "min": 3,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "toilet"
  },
  {
   "id": "BR1",
   "area": "bedroom",
   "en": "Dust reachable surfaces",
   "nl": "Bereikbare oppervlakken afstoffen",
   "min": 6,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bedroom"
  },
  {
   "id": "BR2",
   "area": "bedroom",
   "en": "Make bed / change linen",
   "nl": "Bed opmaken / beddengoed verschonen",
   "min": 5,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 0,
    "move_furnished": 0
   },
   "unit": "bedroom"
  },
  {
   "id": "BR3",
   "area": "bedroom",
   "en": "Tidy up",
   "nl": "Opruimen",
   "min": 3,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 0,
    "move_furnished": 0
   },
   "unit": "bedroom"
  },
  {
   "id": "BR4",
   "area": "bedroom",
   "en": "Clean mirrors",
   "nl": "Spiegels schoonmaken",
   "min": 2,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bedroom"
  },
  {
   "id": "BR5",
   "area": "bedroom",
   "en": "Empty bin",
   "nl": "Prullenbak legen",
   "min": 1,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 0,
    "move_furnished": 1
   },
   "unit": "bedroom"
  },
  {
   "id": "BR6",
   "area": "bedroom",
   "en": "Dust high: wardrobe tops, door frames",
   "nl": "Hoog afstoffen: bovenkant kasten, deurlijsten",
   "min": 4,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bedroom"
  },
  {
   "id": "BR7",
   "area": "bedroom",
   "en": "Skirting boards",
   "nl": "Plinten",
   "min": 4,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bedroom"
  },
  {
   "id": "BR8",
   "area": "bedroom",
   "en": "Switches, doors and handles",
   "nl": "Schakelaars, deuren en klinken",
   "min": 2,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bedroom"
  },
  {
   "id": "BR9",
   "area": "bedroom",
   "en": "Window sill and radiator",
   "nl": "Vensterbank en radiator",
   "min": 4,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bedroom"
  },
  {
   "id": "BR10",
   "area": "bedroom",
   "en": "Move light furniture, vacuum under bed",
   "nl": "Lichte meubels verschuiven, onder bed stofzuigen",
   "min": 6,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 0,
    "move_furnished": 1
   },
   "unit": "bedroom"
  },
  {
   "id": "BR11",
   "area": "bedroom",
   "en": "Vacuum mattress and upholstery",
   "nl": "Matras en stoffering stofzuigen",
   "min": 4,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 0,
    "move_furnished": 1
   },
   "unit": "bedroom"
  },
  {
   "id": "BR12",
   "area": "bedroom",
   "en": "Lamps and light fixtures",
   "nl": "Lampen en armaturen",
   "min": 2,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bedroom"
  },
  {
   "id": "BR13",
   "area": "bedroom",
   "en": "Inside wardrobes and drawers",
   "nl": "Binnenkant kledingkasten en lades",
   "min": 9,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bedroom"
  },
  {
   "id": "BR14",
   "area": "bedroom",
   "en": "Spot-clean walls",
   "nl": "Vlekken op muren verwijderen",
   "min": 6,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bedroom"
  },
  {
   "id": "BR15",
   "area": "bedroom",
   "en": "Sockets and hinges",
   "nl": "Stopcontacten en scharnieren",
   "min": 2,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "bedroom"
  },
  {
   "id": "L1",
   "area": "living",
   "en": "Dust surfaces, TV unit, tables",
   "nl": "Oppervlakken, tv-meubel, tafels afstoffen",
   "min": 8,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "L2",
   "area": "living",
   "en": "Tidy, straighten cushions",
   "nl": "Opruimen, kussens rechtleggen",
   "min": 4,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 0,
    "move_furnished": 0
   },
   "unit": "living"
  },
  {
   "id": "L3",
   "area": "living",
   "en": "Glass and mirror smudges",
   "nl": "Vegen op glas en spiegels",
   "min": 2,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "L4",
   "area": "living",
   "en": "Empty bins",
   "nl": "Prullenbakken legen",
   "min": 1,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 0,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "L5",
   "area": "living",
   "en": "Dust high, shelves, frames, decor item by item",
   "nl": "Hoog afstoffen, planken, lijsten, decoratie stuk voor stuk",
   "min": 8,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "L6",
   "area": "living",
   "en": "Skirting boards",
   "nl": "Plinten",
   "min": 6,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "L7",
   "area": "living",
   "en": "Window sills and radiators",
   "nl": "Vensterbanken en radiatoren",
   "min": 6,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "L8",
   "area": "living",
   "en": "Switches, doors and handles",
   "nl": "Schakelaars, deuren en klinken",
   "min": 3,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "L9",
   "area": "living",
   "en": "Under and behind sofa and furniture",
   "nl": "Onder en achter bank en meubels",
   "min": 7,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 0,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "L10",
   "area": "living",
   "en": "Vacuum sofa and upholstery",
   "nl": "Bank en stoffering stofzuigen",
   "min": 6,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 0,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "L11",
   "area": "living",
   "en": "Lamps, light fixtures, electronics",
   "nl": "Lampen, armaturen, elektronica",
   "min": 3,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "L12",
   "area": "living",
   "en": "Inside built-in cupboards",
   "nl": "Binnenkant inbouwkasten",
   "min": 6,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "L13",
   "area": "living",
   "en": "Spot-clean walls",
   "nl": "Vlekken op muren verwijderen",
   "min": 7,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "L14",
   "area": "living",
   "en": "Sockets, hinges, door frames detail",
   "nl": "Stopcontacten, scharnieren, deurlijsten in detail",
   "min": 3,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "L15",
   "area": "living",
   "en": "Inside freestanding cupboards, TV unit, drawers",
   "nl": "Binnenkant losse kasten, tv-meubel, lades",
   "min": 8,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 0,
    "move_furnished": 1
   },
   "unit": "living"
  },
  {
   "id": "H1",
   "area": "hallway",
   "en": "Dust surfaces, shoe area",
   "nl": "Oppervlakken en schoenenplek afstoffen",
   "min": 3,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "home"
  },
  {
   "id": "H2",
   "area": "hallway",
   "en": "Inside of front door and handle",
   "nl": "Binnenkant voordeur en klink",
   "min": 2,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "home"
  },
  {
   "id": "H3",
   "area": "hallway",
   "en": "Skirting, switches, door frames",
   "nl": "Plinten, schakelaars, deurlijsten",
   "min": 3,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "home"
  },
  {
   "id": "H4",
   "area": "hallway",
   "en": "Outside of coat cupboard",
   "nl": "Buitenkant kapstokkast",
   "min": 2,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "home"
  },
  {
   "id": "H5",
   "area": "hallway",
   "en": "Internal stairs (per flight)",
   "nl": "Binnentrap (per trap)",
   "min": 8,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "flight"
  },
  {
   "id": "H6",
   "area": "hallway",
   "en": "Meter cupboard",
   "nl": "Meterkast",
   "min": 5,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "home"
  },
  {
   "id": "H7",
   "area": "hallway",
   "en": "Inside cupboards",
   "nl": "Binnenkant kasten",
   "min": 5,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "home"
  },
  {
   "id": "H8",
   "area": "hallway",
   "en": "Storage room (berging): sweep and wipe",
   "nl": "Berging vegen en afnemen",
   "min": 12,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "storage"
  },
  {
   "id": "H9",
   "area": "hallway",
   "en": "Outside of front door, letterbox, doorbell",
   "nl": "Buitenkant voordeur, brievenbus, deurbel",
   "min": 3,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "home"
  },
  {
   "id": "W1",
   "area": "windows",
   "en": "Inside window glass",
   "nl": "Ramen binnenkant (glas)",
   "min": 2,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "window"
  },
  {
   "id": "W2",
   "area": "windows",
   "en": "Window frames and tracks",
   "nl": "Kozijnen en rails",
   "min": 2,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "window"
  },
  {
   "id": "W3",
   "area": "windows",
   "en": "Blinds / curtain rails",
   "nl": "Jaloezieën / gordijnrails",
   "min": 2,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 0,
    "move_furnished": 1
   },
   "unit": "window"
  },
  {
   "id": "BA1",
   "area": "balcony",
   "en": "Sweep floor, remove cobwebs",
   "nl": "Vloer vegen, spinnenwebben weghalen",
   "min": 8,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "balcony"
  },
  {
   "id": "BA2",
   "area": "balcony",
   "en": "Wipe railing / glass panels and balcony door",
   "nl": "Balustrade / glas en balkondeur afnemen",
   "min": 8,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "balcony"
  },
  {
   "id": "BA3",
   "area": "balcony",
   "en": "Scrub floor, remove bird droppings and moss",
   "nl": "Vloer schrobben, vogelpoep en mos verwijderen",
   "min": 10,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "balcony"
  },
  {
   "id": "F1",
   "area": "floors",
   "en": "Vacuum all floors",
   "nl": "Alle vloeren stofzuigen",
   "min": 12,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "floor50"
  },
  {
   "id": "F2",
   "area": "floors",
   "en": "Mop hard floors",
   "nl": "Harde vloeren dweilen",
   "min": 12,
   "in": {
    "regular": 1,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "floor50"
  },
  {
   "id": "F3",
   "area": "floors",
   "en": "Edges and corners in detail",
   "nl": "Randen en hoeken in detail",
   "min": 6,
   "in": {
    "regular": 0,
    "deep": 1,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "floor50"
  },
  {
   "id": "F4",
   "area": "floors",
   "en": "Remove scuffs, final full mop",
   "nl": "Strepen verwijderen, laatste volledige dweilbeurt",
   "min": 6,
   "in": {
    "regular": 0,
    "deep": 0,
    "move": 1,
    "move_furnished": 1
   },
   "unit": "floor50"
  }
 ],
  "params": {
  "studioFactor": 0.7,
  "floorBaseM2": 50,
  "petFactor": 1.1,
  "teamEfficiency": 0.9,
  "roundToMinutes": 30,
  "vatRate": 0.09,
  "condition": {
   "normal": 1,
   "dirty": 1.25,
   "very_dirty": 1.5
  }
 },
 "addons": [
  { "key": "oven", "taskId": "K17", "per": "kitchen", "en": "Inside the oven", "nl": "Binnenkant oven" },
  { "key": "fridge", "taskId": "K18", "per": "kitchen", "en": "Inside fridge & freezer", "nl": "Binnenkant koelkast en vriezer" },
  { "key": "microwave", "taskId": "K12", "per": "kitchen", "en": "Inside the microwave", "nl": "Binnenkant magnetron" },
  { "key": "dishwasher", "taskId": "K19", "per": "kitchen", "en": "Inside the dishwasher", "nl": "Binnenkant vaatwasser" },
  { "key": "dryer", "taskId": "K21", "per": "job", "en": "Inside the tumble dryer", "nl": "Binnenkant wasdroger" },
  { "key": "cabinets", "taskId": "K16", "per": "kitchen", "en": "Inside kitchen cupboards", "nl": "In keukenkastjes" },
  { "key": "wardrobes", "taskId": "BR13", "per": "bedroom", "en": "Inside wardrobes", "nl": "In kledingkasten" }
 ],
 "services": {
  "regular": { "cleaners": 1, "minHours": 3, "rate": 25 },
  "deep": { "cleaners": 2, "minHours": 3, "rate": 25 },
  "move": { "cleaners": 2, "minHours": 3, "rate": 25 },
  "move_furnished": { "cleaners": 2, "minHours": 3, "rate": 25 }
 },
 "discounts": { "weekly": 10, "biweekly": 7.5, "fourweekly": 5 },
 "promo": { "pct": 10, "from": "", "until": "2026-12-24" },
 "booking": {
  "open": "07:00",
  "close": "22:00",
  "latestEnd": "22:30",
  "stepMinutes": 30,
  "leadHours": 24,
  "staff": 2,
  "maxDaysAhead": 90
 },
 "business": {
  "email": "",
  "phone": "06 87 01 28 47",
  "kvk": "94796882",
  "vat": "NL005108893B73",
  "address": "Pieter Calandlaan 554, 1060 TV Amsterdam",
  "reviewUrl": "",
  "iban": ""
 },
 "team": []
};
