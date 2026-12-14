# TECHXNOM SOLUTIONS website

React + GSAP front end, Node/Express back end, SQLite database, admin dashboard and CMS.

```
techxnom-solutions/
  frontend/   React (Vite) site, admin screens, server-side rendering entry
  backend/    Express API, SQLite database, security, sitemap, SEO rendering
```

## Run it

Requires Node.js 22.13 or newer.

```bash
npm run setup          # installs both folders and builds the site
cd backend
cp .env.example .env   # set SITE_URL and ADMIN_EMAIL / ADMIN_PASSWORD (12+ characters)
npm start
```

Open http://localhost:4000 and the admin at http://localhost:4000/admin.
If you do not set `ADMIN_PASSWORD`, a random one is printed once on first start.
Reset a password later: `npm run create-admin -- you@company.com "a long new password"` (from `backend/`).

Front-end development with live reload: run `npm start` in `backend/`, then `npm run dev` in `frontend/`.
Tests: `npm test` in `backend/`.

## The 385 pages

Pages are generated from the CMS and rendered on the server, so search engines receive full HTML.

| Pages | Count |
|---|---|
| Home, About, Services, Industries, Portfolio, Insights, Contact, Privacy | 8 |
| 24 service pages | 24 |
| 14 industry pages | 14 |
| 24 services x 14 industries landing pages | 336 |
| 3 articles | 3 |

Each page has its own title, description, canonical link, breadcrumb data and a place in `/sitemap.xml`.
Add a service or an industry in the admin and its new pages appear automatically.

## Admin dashboard (`/admin`)

Enquiries (status, CSV export), services, industries, landing-page overrides, custom pages, articles,
portfolio, testimonials, image uploads, site settings and account password.
The generated landing pages have shared wording. In **Landing pages** you can rewrite the heading, description, introduction
and extra content of any one page, or hide it from search engines.

## Before you launch

- Replace the **sample** portfolio items and testimonials (marked on the site) with real, approved ones.
- Photographs load from Unsplash. Replace them with your own in Admin > Settings and Portfolio, or upload files in Media.
- Fill in phone, address and email in Admin > Settings.
- Set `SITE_URL` to your real address, and `HTTPS=1` (plus `TRUST_PROXY=1` behind a proxy) once served over HTTPS.
- Back up `backend/data/site.db` and `backend/uploads/`.
- Have the privacy notice reviewed for your location.

## Security built in

Hashed passwords (scrypt), server-side sessions in HttpOnly SameSite=Strict cookies, login rate limiting,
anti-CSRF header on every change request, input validation, strict Content-Security-Policy and other Helmet headers,
upload type checked by file contents, spam trap and rate limit on the contact form, spreadsheet-safe CSV export.
