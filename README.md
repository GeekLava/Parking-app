# Parkway

A ParkMobile-style parking platform. Three components:

- **`api/`** — Node.js + Express + SQLite REST API (auth, zones, sessions, vehicles, payment methods)
- **`web/`** — Next.js marketing site + account portal
- **`mobile/`** — Expo React Native app (find parking, start session, manage vehicles)

## Quick start

```bash
# 1. API (port 4000)
cd api && npm install && npm run dev

# 2. Website (port 3000)
cd web && npm install && npm run dev

# 3. Mobile app (Expo)
cd mobile && npm install && npx expo start
```

The web app expects the API at `http://localhost:4000`. The mobile app expects the API at `http://<your-LAN-ip>:4000` — set `EXPO_PUBLIC_API_URL` in `mobile/.env`.

## Demo data

The API seeds a few zones, a demo user (`demo@parkway.app` / `demo1234`), and a couple of vehicles on first run.

## What's included

- Sign-up / log-in (JWT)
- Find zones by number or geo proximity
- Start, extend, and stop a parking session
- Manage vehicles and (mock) payment methods
- Session history
- Marketing pages (home, how-it-works, cities, operators)

## What's mocked

- Payments (no Stripe/Braintree)
- Map tiles (uses static fixtures, not Google/Mapbox)
- Push notifications
- SMS/email delivery
