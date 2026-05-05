# Parkway

A ParkMobile-style parking platform. Three components:

- **`api/`** — Node.js + Express + SQLite REST API (auth, zones, sessions, vehicles, payment methods)
- **`web/`** — Next.js marketing site + account portal
- **`mobile/`** — Expo React Native app (find parking, start session, manage vehicles)

## Deploy from your phone

If you have no laptop, you can have the website live in ~10 minutes using free tiers. Both dashboards work fine on a phone browser.

### A. API on Render (~5 min)

1. Open **render.com** and sign in with GitHub.
2. Tap **New +** → **Blueprint** → pick the `Parking-app` repo.
3. Render reads `render.yaml` and shows one service named `parkway-api`. Tap **Apply**.
4. Wait for the status to flip to **Live**. Note the URL (e.g. `https://parkway-api.onrender.com`).
5. Sanity check: open `https://<your-render-url>/health` — you should see `{"ok":true,"service":"parkway-api"}`.

> Free Render services sleep after 15 min idle. The first request after sleep takes ~30 seconds — totally fine for a demo, just don't panic.

### B. Web on Vercel (~3 min)

1. Open **vercel.com** and sign in with GitHub.
2. Tap **Add New…** → **Project** → import the `Parking-app` repo.
3. Set **Root Directory** to `web`. Framework auto-detects as Next.js.
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_API_URL` = the Render URL from step A (no trailing slash).
5. Tap **Deploy**. After ~1 minute, tap the preview URL.

### C. Lock CORS to your Vercel URL (optional, ~1 min)

1. Back on Render, open the `parkway-api` service → **Environment**.
2. Add `WEB_ORIGIN` = your Vercel URL (e.g. `https://parking-app.vercel.app`).
3. **Manual Deploy** to apply.

### Test it on your phone

1. Open the Vercel URL → marketing home loads.
2. Tap **Sign in** → use `demo@parkway.app` / `demo1234`.
3. **Start a session** → enter zone `1234` → **Find** → pick a duration → **Start session**.
4. Use **+30 min** to extend, then **Stop**. Visit **History** to see it.
5. Add a card under **Payment** with test number `4242 4242 4242 4242`.

If the account pages show "Failed to fetch", the Render service is probably still waking up — wait 30s and reload. If you see a CORS error, double-check `WEB_ORIGIN` matches your Vercel URL exactly (with `https://`, no trailing slash).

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
