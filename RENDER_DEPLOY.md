# Deploying AegisHub Live on Render

This project is pre-configured for **Render** (`render.yaml`, `next start -H 0.0.0.0`, and Node >= 22.13 for built-in `node:sqlite`).

## Option A: One-Click Blueprint Deploy (Recommended)
1. Open the direct Blueprint link:
   `https://dashboard.render.com/blueprint?repo=https://github.com/adarshsharma1148-wq/aegishub`
   *(Or go to [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **Blueprint** and select `adarshsharma1148-wq/aegishub`.)*
2. Render automatically reads `render.yaml`, generates `AUTH_SECRET`, sets `NEXT_PUBLIC_PHONE_EMAIL_CLIENT_ID=15695407177920574360`, runs `npm install --legacy-peer-deps && npm run build`, and starts the app with `npm run start`.
3. Optional: If you want real inbox Email OTP delivery, fill in `RESEND_API_KEY` (from resend.com) or `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` when prompted (leave blank if using Phone.email / Demo Roles).

## Option B: Manual Web Service
- **Repository:** `https://github.com/adarshsharma1148-wq/aegishub` (branch `main`)
- **Runtime:** Node (Node 22+ / 24 via `engines` in `package.json`)
- **Build Command:** `npm install --legacy-peer-deps && npm run build`
- **Start Command:** `npm run start`
- **Environment Variables:**
  - `NODE_ENV` = `production`
  - `AUTH_SECRET` = any strong 64-char random string
  - `NEXT_PUBLIC_PHONE_EMAIL_CLIENT_ID` = `15695407177920574360`
  - `DATA_DIR` = `./data` (or `/var/data` if using a Render Persistent Disk)

## Post-Deploy: Phone.email Domain Whitelist
Once Render gives you your live URL (e.g. `https://aegishub-platform.onrender.com`):
1. Open your **Phone.email Admin Dashboard** for Client ID `15695407177920574360`.
2. Add your `*.onrender.com` hostname to **Allowed Domains** so **Sign in With Phone** works on Render.
