// Calendar events for bookings: one .ics file per booking (Studio) and the calendar feed (Worker).
const SVC = { regular: "Regular Cleaning", deep: "Deep Detailed Cleaning", move: "Move-in/out, empty", move_furnished: "Move-in/out, furnished" };

// Amsterdam local date + minutes since midnight -> UTC "YYYYMMDDTHHMMSSZ"
export function amsToUTC(date, min) {
  const [y, m, d] = date.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d, Math.floor(min / 60), min % 60);
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Amsterdam", hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(guess)).map((p) => [p.type, p.value]));
  const shown = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return new Date(guess - (shown - guess)).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function eventInfo(b) {
  const block = b.kind === "block";
  const title = block ? "Whistle: blocked" : `Whistle: ${SVC[b.service] || "Cleaning"} – ${b.name || ""}`.trim();
  const lines = block ? [b.notes || ""] : [
    b.ref && "Ref " + b.ref,
    b.phone && "Phone " + b.phone,
    b.email && "Email " + b.email,
    b.price_cents != null && "Estimate €" + (b.price_cents / 100).toFixed(2).replace(".", ",") + " incl. VAT",
    b.cleaners && b.cleaners + " cleaner(s)",
    b.notes && "Notes: " + b.notes,
    "Status: " + b.status,
  ].filter(Boolean);
  return { title, details: lines.join("\n"), location: b.address || "", start: amsToUTC(b.date, b.start_min), end: amsToUTC(b.date, b.end_min) };
}

const icsText = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
// long lines are folded, as the calendar format asks
const fold = (line) => (line.length <= 73 ? line : line.match(/.{1,73}/g).join("\r\n "));

export function vevent(b, stamp) {
  const e = eventInfo(b);
  return [
    "BEGIN:VEVENT",
    `UID:${b.id}@cleaning.whistlesolutions.nl`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${e.start}`,
    `DTEND:${e.end}`,
    `SUMMARY:${icsText(e.title)}`,
    e.location && `LOCATION:${icsText(e.location)}`,
    `DESCRIPTION:${icsText(e.details)}`,
    b.status === "cancelled" ? "STATUS:CANCELLED" : b.status === "pending" ? "STATUS:TENTATIVE" : "STATUS:CONFIRMED",
    "END:VEVENT",
  ].filter(Boolean).map(fold).join("\r\n");
}

export function calendar(bookings, name = "Whistle bookings") {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Whistle Cleaning//Studio//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    `X-WR-CALNAME:${name}`, "X-WR-TIMEZONE:Europe/Amsterdam", "REFRESH-INTERVAL;VALUE=DURATION:PT1H", "X-PUBLISHED-TTL:PT1H",
    ...bookings.map((b) => vevent(b, stamp)), "END:VCALENDAR"].join("\r\n") + "\r\n";
}

export function googleLink(b) {
  const e = eventInfo(b);
  const q = new URLSearchParams({ action: "TEMPLATE", text: e.title, dates: `${e.start}/${e.end}`, details: e.details, location: e.location });
  return "https://calendar.google.com/calendar/render?" + q;
}
