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
2. **Settings**: fill in email, phone, WhatsApp and KvK number (they appear on the website).
3. **Calculator**: fill in your hourly rates. Until a rate is filled in, customers see "price by email" for that service.
4. Press **Save changes**.

## Updating later

Change files, then run `npx wrangler deploy` again. Prices, task times and settings are changed in /admin, no deploy needed.

## Test on your own computer

```bash
echo 'ADMIN_PASSWORD="test"' > .dev.vars
npx wrangler d1 migrations apply whistle-cleaning-db --local
npx wrangler dev        # http://localhost:8787 and http://localhost:8787/admin
```

## Files

- `public/` – the website: `index.html`, `admin/index.html`, `privacy.html`, `css/`, `js/`
- `public/js/i18n.js` – all website text in English and Dutch
- `public/js/estimate.js` – the calculation (same code in the browser Studio and on the server)
- `src/index.js` – API: estimate, availability, bookings, admin
- `src/defaults.js` – starting values for the calculator (copied from the task sheet)
- `migrations/0001_init.sql` – database tables (already applied to the live database)
