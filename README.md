# Whistle Cleaning website

Website, price estimate, online booking and admin Studio for cleaning.whistlesolutions.nl.
Runs on Cloudflare Workers with a D1 database (`whistle-cleaning-db`, Western Europe, already created with its tables).

## Go live (one time, about 5 minutes)

Pushing to the `main` branch of this repository deploys automatically (Cloudflare Workers Builds). The admin password must be set once as a secret named `ADMIN_PASSWORD` in the Worker's Settings → Variables and Secrets.

```bash
cd whistle-cleaning
npm install
npx wrangler login                       # opens the browser, log in to Cloudflare
npx wrangler secret put ADMIN_PASSWORD   # choose a strong password for /admin
npx wrangler deploy
```

`wrangler deploy` replaces the placeholder "Hello world" in your existing `whistle-cleaning` Worker and connects
`cleaning.whistlesolutions.nl`. This only works if `whistlesolutions.nl` is a domain (zone) in the same Cloudflare
account. If the domain is managed somewhere else, remove the `routes` lines from `wrangler.toml` and add a CNAME
record `cleaning` pointing to the workers.dev address that `wrangler deploy` prints, or move the domain's DNS to Cloudflare.

## After going live

1. Open https://cleaning.whistlesolutions.nl/admin and log in with your password.
2. **Settings**: check email, phone, KvK, VAT number and address (they appear on the website).
3. **Calculator**: hourly rates are excl. VAT (€25 to start); customers always see prices incl. 9% VAT.
4. **Photos**: upload the home page photo (a cleaner at work) and before/after pairs per service.
5. Press **Save changes** (photos save straight away).

## How booking works

- The website is Dutch by default, with an EN switch.
- Customers must get an estimate on /prices before they can book. The server signs every estimate;
  a booking is only accepted with that signature, so nobody can book without seeing the price.
- Start times run from opening time to "last start time", and a job (time on site after splitting
  over the cleaners) must finish by "latest finish" (22:30). Days where it can't fit show no times.
- The address is filled in from postcode + house number (PDOK, the official Dutch address register).

## Updating later

Change files, then run `npx wrangler deploy` again. Prices, task times and settings are changed in /admin, no deploy needed.

## Test on your own computer

```bash
echo 'ADMIN_PASSWORD="test"' > .dev.vars
npx wrangler d1 migrations apply whistle-cleaning-db --local
npx wrangler dev        # http://localhost:8787 and http://localhost:8787/admin
```

## Files

- `public/` – the website: `index.html`, `services.html`, `prices.html`, `book.html`, `privacy.html`, `admin/`, `css/`, `js/`, `img/`
- `public/js/text.js` – all website text in Dutch and English
- `public/js/estimate.js` – the calculation (same code in the browser Studio and on the server)
- `src/index.js` – API: estimate, availability, bookings, admin
- `src/render.js` – sends each page fully written out in Dutch (for Google), plus the business details as structured data
- `public/robots.txt`, `public/sitemap.xml` – for search engines (add new pages to the sitemap)
- `src/defaults.js` – starting values for the calculator (copied from the task sheet)
- `migrations/0001_init.sql` – bookings and settings tables (already applied); the photos table is created automatically on the first photo upload
