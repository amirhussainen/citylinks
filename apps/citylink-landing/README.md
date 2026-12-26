# CityLink Landing Website

Premium public marketing site for **CityLink** — a Smart City / Municipality platform.

## Scope

This package is the **public-facing website only**.  
The municipality admin panel lives separately in `../municipality-admin` and is not modified here.

## Tech Stack

- Next.js 15 · React 19 · TypeScript · Tailwind CSS 4
- next-intl (`en`, `fa`, `tr`, `et`) with RTL for Persian
- Framer Motion · GSAP · Lenis
- Three.js / React Three Fiber / Drei (lazy-loaded hero scene)

## Structure

```
app/[locale]/     Localized pages + layout
components/       UI, layout, 3D, providers, SEO
sections/         Landing page sections
messages/         Translation files
i18n/             Routing + request config
styles/           Global design tokens (light theme)
public/           Static assets
```

## Run

```bash
npm install
cp -n .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — redirects to a negotiated locale.

Production canonical URL: **https://citylinks.ir** — TODO/FILL_ME: confirm deployment host/proxy details.

## Pages & features

- Marketing pages: home, platform, solutions (with per-solution detail pages),
  industries, technology, case studies, research, roadmap, about, FAQ, contact,
  privacy, terms
- Interactive 3D city scene (`/interactive-city`) and a dashboard demo
  (`/dashboard-demo`, sample data only)
- Contact form (`app/api/contact`) delivered by SMTP (Nodemailer);
  submissions are also appended to `data/contact-submissions.jsonl` at runtime
  (git-ignored, never commit it)
- Geo-based locale negotiation (`app/api/geo-locale`), SEO metadata, sitemap,
  robots, JSON-LD, light/dark theme

## Configuration

Copy `.env.example` to `.env.local` and replace every `FILL_ME`:
`NEXT_PUBLIC_SITE_URL`, `SITE_URL`, `CONTACT_TO_EMAIL`, `SMTP_HOST`, `SMTP_PORT`,
`SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SMTP_TLS_SERVERNAME`.

## Locales

| Code | Language | Direction |
|------|----------|-----------|
| `en` | English | LTR |
| `fa` | فارسی | RTL |
| `tr` | Türkçe | LTR |
| `et` | Eesti | LTR |

Detection: saved cookie → browser language → country (IR/TR/EE) → English.  
Manual header selection always wins and is persisted.
