# Deploying AegisHub Live on Render

This project is pre-configured for **Render** (`render.yaml`, `next start -H 0.0.0.0`, and Node >= 22.13 for built-in `node:sqlite`).

## Option A: One-Click Blueprint Deploy
1. Push `D:\vs code\CyberSecurityPlatform` to a GitHub repository.
2. Go to [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **Blueprint**.
3. Connect your GitHub repo. Render automatically detects `render.yaml`, installs dependencies, runs `npm run build`, and starts the app on `0.0.0.0:$PORT`.

## Option B: Manual Web Service
- **Runtime:** Node (ensure Node 22+ or 24 via `engines` in `package.json`)
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm run start`
- **Environment Variables:**
  - `NODE_ENV` = `production`
  - `AUTH_SECRET` = any strong random string
  - `DATA_DIR` = `./data` (or `/var/data` if you attach a Render Persistent Disk for SQLite persistence across redeploys)

## Admin Logs & Telemetry
Sign in with the **Platform Admin** account (`admin@aegishub.io` / `Demo@1234`) and open `/admin` to view:
- Live server runtime telemetry (Node version, uptime, memory RSS, SQLite DB size)
- Filterable & searchable security/server audit logs (with 5s live auto-refresh and JSON export)
