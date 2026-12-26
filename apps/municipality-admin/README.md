# Municipality Admin — CityLinks Dashboard & API

Staff dashboard and REST API for the CityLinks smart waste-management platform:
monitor sensor-equipped trash bins (fill level + fire alarm), manage bins,
locations and users, and plan collection on a live map.

## Features

- **Dashboard** — bin counts by status/type, charts (Recharts), recent activity
- **Trash bins** — CRUD, status (`empty`/`half`/`full`/`overflow`), type
  (general/recyclable/organic/hazardous), maintenance flag, auto-refresh every 30 s
- **Fire alerts** — polled every 3 s, banner + audible alarm (`public/sounds/firealarm.mp3`)
- **Map** — Neshan Maps (Mapbox GL) with bin markers, user location, and driving
  directions; Leaflet also available
- **Locations** — districts and collection points
- **Reports** — collection/status analytics
- **Users & roles** — `superuser` / `normaluser` / `operator`, JWT auth, bcrypt passwords
- **Multilingual UI** — Persian (RTL, default), English, Turkish, Estonian
- **PWA** — installable, auto-updating service worker (vite-plugin-pwa)

## Stack

- Frontend: React 18, TypeScript, Vite 5, Tailwind CSS 3, Zustand, React Router 6
- Backend: Node.js, Express 5, TypeScript, PostgreSQL (`pg`), `jsonwebtoken`, `bcrypt`
- Database schema: [`db-schema.sql`](db-schema.sql) — `users`, `locations`,
  `trash_bins`, `emptying_logs`, `maintenance_requests`, `user_settings`

## Run locally

```bash
# 1. Database
createdb bin_db
psql -d bin_db -f db-schema.sql

# 2. API (port 4000)
cd backend
cp .env.example .env   # FILL_ME: DATABASE_URL, JWT_SECRET, seed passwords
npm install
npm run seed           # superuser + normaluser, sample Tehran locations/bins
npm run dev

# 3. Dashboard (port 3000, base path /municipality-admin/)
cd ..
cp .env.example .env   # FILL_ME: VITE_NESHAN_WEB_API_KEY, VITE_NESHAN_SERVICE_API_KEY
npm install
npm run dev
```

Open http://localhost:3000/municipality-admin/ and log in with the seeded
superuser (password = `SEED_SUPERUSER_PASSWORD` from your `.env`).
The dev server proxies `/municipality-admin/api/*` to `http://127.0.0.1:4000`.

Production build: `npm run build` (frontend) and `npm run build && npm start` (backend).

## API overview

| Route | Description |
|---|---|
| `POST /auth/login` | Log in, returns JWT |
| `POST /auth/verify-superuser` | Verify superuser password |
| `POST/GET/PUT/DELETE /auth/users…` | User management (superuser only) |
| `GET/POST/PATCH/DELETE /trash-bins` | Bin CRUD (also mounted at `/trash`) |
| `GET /trash-bins/fire-alert` | Bins currently in fire-alarm state |
| `GET /locations` | Collection locations |
| `GET/POST /users` | User list/create (superuser only) |

Sensor data arrives out-of-band: the Python UDP listener in
[`../../services/udp-listener`](../../services/udp-listener) updates
`trash_bins.status` / `trash_bins.fire_alarm` directly in PostgreSQL.

## Notes

- `src/data/mockData.ts` contains sample/demo data only (fictional names).
- `vanilla-js-mapbox/` is a standalone Neshan map + routing prototype
  (needs `VITE_NESHANMAP_API_KEY`, see its `.env.example`).
- TODO/FILL_ME: screenshots, production URL, test suite.
