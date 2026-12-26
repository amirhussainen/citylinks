# CityLinks — Smart Waste Management Platform

CityLinks is a smart-city platform for municipal waste management. Sensor-equipped
trash bins report their fill level and fire-alarm state over low-power radio links;
the data lands in PostgreSQL and is monitored by municipality staff through a
multilingual admin dashboard with a live map, alerts, and reports. A public
multilingual website presents the platform.

Built by **Amirhossein Dastgoshadeh** — IoT developer working on smart-city and
smart-agriculture systems in Gilan, Iran. The smart-bin system was pilot-deployed
in Rudsar.

## How it works

```mermaid
flowchart LR
    A[Smart bin sensors<br/>ultrasonic fill level] -->|LoRa| G[Gateway]
    B[Fire sensor] -->|433 MHz| G
    G -->|UDP packets<br/>'full' / 'half' / 'empty'<br/>'true' / 'false'| L[UDP listener<br/>Python + psycopg2]
    L --> DB[(PostgreSQL<br/>bin_db)]
    DB --> API[REST API<br/>Node.js + Express + JWT]
    API --> DASH[Municipality admin dashboard<br/>React + Vite PWA]
    WEB[Public website<br/>Next.js, 4 languages] -.->|contact form via SMTP| MAIL[Inbox]
```

1. **Sensing** — each bin measures fill level (empty / half / full / overflow) and
   fire-alarm state.
2. **Transport** — readings travel over LoRa (fill level) and 433 MHz (fire alarm)
   to a gateway, which forwards them as plain-text UDP packets.
3. **Ingestion** — the Python UDP listener (`services/udp-listener`) writes each
   packet into the `trash_bins` table in PostgreSQL.
4. **Operations** — staff use the admin dashboard (`apps/municipality-admin`) to
   see bin status on a Neshan map, get fire alerts (polled every 3 s with an
   audible alarm), manage bins/locations/users, and view reports. Bin lists
   refresh automatically every 30 s.
5. **Public face** — the marketing site (`apps/citylink-landing`) explains the
   platform in English, Persian (RTL), Turkish, and Estonian, with an interactive
   3D city scene and a contact form.

## Repository structure

```
citylinks/
├── apps/
│   ├── citylink-landing/     # Public website — Next.js 15, React 19, next-intl
│   └── municipality-admin/   # Staff dashboard (React+Vite PWA) + REST API (Express)
│       ├── src/              #   Dashboard frontend
│       ├── backend/          #   Express + PostgreSQL API
│       ├── db-schema.sql     #   Database schema
│       └── vanilla-js-mapbox/#   Standalone Neshan map prototype
└── services/
    └── udp-listener/         # Python UDP → PostgreSQL sensor ingestion
```

## Tech stack

| Part | Stack |
|---|---|
| Public website | Next.js 15, React 19, TypeScript, Tailwind CSS 4, next-intl (en/fa/tr/et, RTL), Three.js / React Three Fiber, Framer Motion, GSAP, Nodemailer |
| Admin dashboard | React 18, TypeScript, Vite, Tailwind CSS, Zustand, React Router, Recharts, Leaflet, Neshan Maps (Mapbox GL), vite-plugin-pwa |
| API | Node.js, Express 5, TypeScript, PostgreSQL (`pg`), JWT auth, bcrypt |
| Sensor ingestion | Python 3, UDP sockets, psycopg2 connection pool |
| Hardware links | LoRa (fill level), 433 MHz (fire alarm), ultrasonic level sensing |

## Getting started

Prerequisites: Node.js 18+, Python 3.10+, PostgreSQL 14+.

### 1. Database

```bash
createdb bin_db
psql -d bin_db -f apps/municipality-admin/db-schema.sql
```

### 2. API (`apps/municipality-admin/backend`)

```bash
cd apps/municipality-admin/backend
cp .env.example .env   # FILL_ME: DATABASE_URL, JWT_SECRET, seed passwords
npm install
npm run seed           # creates superuser/normaluser + sample locations & bins
npm run dev            # http://127.0.0.1:4000
```

### 3. Admin dashboard (`apps/municipality-admin`)

```bash
cd apps/municipality-admin
cp .env.example .env   # FILL_ME: Neshan Maps API keys
npm install
npm run dev            # http://localhost:3000/municipality-admin/
```

The Vite dev server proxies `/municipality-admin/api/*` to the API on port 4000.

### 4. UDP sensor listener (`services/udp-listener`)

```bash
cd services/udp-listener
cp .env.example .env   # FILL_ME: DB credentials + TARGET_BIN_ID
pip install -r requirements.txt
set -a; source .env; set +a
python udp_listener.py # listens on UDP 53727
```

Test it without hardware:

```bash
echo -n "full" | nc -u -w1 127.0.0.1 53727
```

### 5. Public website (`apps/citylink-landing`)

```bash
cd apps/citylink-landing
cp .env.example .env.local  # FILL_ME: site URL + SMTP settings
npm install
npm run dev                 # http://localhost:3000
```

## Configuration

Every part ships a `.env.example` with `FILL_ME` placeholders — copy it, fill in
your own values, and never commit the real `.env` (it is git-ignored).

| File | Variables |
|---|---|
| `apps/citylink-landing/.env.example` | `NEXT_PUBLIC_SITE_URL`, `SITE_URL`, `CONTACT_TO_EMAIL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SMTP_TLS_SERVERNAME` |
| `apps/municipality-admin/.env.example` | `VITE_NESHAN_WEB_API_KEY`, `VITE_NESHAN_SERVICE_API_KEY` |
| `apps/municipality-admin/backend/.env.example` | `PORT`, `DATABASE_URL`, `JWT_SECRET`, `SEED_SUPERUSER_PASSWORD`, `SEED_NORMALUSER_PASSWORD` |
| `services/udp-listener/.env.example` | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `UDP_IP`, `UDP_PORT`, `TARGET_BIN_ID` |

## Deployment notes

- TODO/FILL_ME: production host, domain, and process manager details.
- The dashboard is built to be served under the `/municipality-admin/` base path,
  with `/municipality-admin/api/*` reverse-proxied to the Express API (port 4000).
- The public site is a standard Next.js production build (`npm run build && npm start`)
  behind a reverse proxy with HTTPS.
- The UDP listener runs as a long-lived service next to PostgreSQL; open its UDP
  port only to the gateway network.

## Status & roadmap

Working today: sensor ingestion over UDP, fill-level and fire-alarm tracking,
role-based dashboard (superuser / normaluser / operator), map with routing,
reports, and the four-language public site.

Planned / TODO:

- [ ] Multi-bin packets (include bin id in the UDP payload instead of a single `TARGET_BIN_ID`)
- [ ] Authenticated/encrypted gateway protocol instead of plain-text UDP
- [ ] Fill-level-based collection-route optimization
- [ ] Automated tests and CI
- [ ] TODO/FILL_ME: screenshots and a live demo link

## Author

**Amirhossein Dastgoshadeh** — IoT Developer, smart city & smart agriculture.
TODO/FILL_ME: contact / LinkedIn / GitHub profile link.

## License

TODO/FILL_ME: choose a license. Until then, all rights reserved.
