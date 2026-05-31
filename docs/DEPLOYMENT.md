# Deployment Guide

Architecture: **Frontend (Next.js) → Vercel**, **Backend (Express) → Render**, **Database → MongoDB Atlas**.

```
[ Vercel: Next.js ]  ──HTTPS──>  [ Render: Express API ]  ──>  [ MongoDB Atlas ]
   NEXT_PUBLIC_API_URL               CLIENT_URL (CORS)            MONGO_URI
```

---

## Environment variables

### Backend (Render)
| Variable | Example | Notes |
|---|---|---|
| `NODE_ENV` | `production` | |
| `PORT` | *(auto)* | Render injects this — don't hardcode |
| `MONGO_URI` | `mongodb+srv://user:pass@cluster.mongodb.net/snippet-vault?retryWrites=true&w=majority` | Include the DB name |
| `JWT_SECRET` | `<64+ random hex chars>` | **Use a new secret for prod**, not the dev one |
| `JWT_EXPIRES_IN` | `7d` | |
| `CLIENT_URL` | `https://your-app.vercel.app` | Single origin or comma-separated list |

### Frontend (Vercel)
| Variable | Example | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `https://your-api.onrender.com` | **No** trailing slash, **no** `/api` suffix |

---

## Step 1 — MongoDB Atlas
1. Create a free **M0** cluster.
2. **Database Access** → add a user with a strong password (avoid `@ : / ?` or URL-encode them).
3. **Network Access** → add `0.0.0.0/0` (Render uses dynamic egress IPs, so allow-all is required on the free tier).
4. **Connect → Drivers** → copy the connection string; insert the password and `/snippet-vault` DB name.

## Step 2 — Backend on Render
1. Push the repo to GitHub.
2. Render → **New → Web Service** (or **Blueprint** to use [`render.yaml`](../render.yaml)).
3. Settings (if not using the blueprint):
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add the backend env vars above. **Leave `CLIENT_URL` blank for now** (you don't have the Vercel URL yet) or set a placeholder.
5. Deploy. Confirm `https://your-api.onrender.com/api/health` returns `{"status":"ok"}`.

## Step 3 — Frontend on Vercel
1. Vercel → **Add New → Project** → import the repo.
2. **Root Directory:** `client` (critical for a monorepo).
3. Framework preset: **Next.js** (auto-detected). Build/Output settings are automatic.
4. Add env var `NEXT_PUBLIC_API_URL = https://your-api.onrender.com`.
5. Deploy → you get `https://your-app.vercel.app`.

## Step 4 — Connect them (CORS)
1. Back in Render, set `CLIENT_URL = https://your-app.vercel.app` and redeploy.
2. Reload the Vercel app, sign up, create a snippet → confirm no CORS errors in the browser console.

---

## Production config already in place
- **CORS** ([server/src/app.js](../server/src/app.js)) reads `CLIENT_URL` (single or comma-separated) and auto-allows `*.vercel.app` preview deployments. Requests with no `Origin` (curl, health checks) pass.
- **Health check** at `/api/health` for Render's monitor.
- **`PORT`** comes from `process.env.PORT` (Render-friendly); server binds and *then* connects to Mongo, so a DB hiccup won't fail the health check.
- **`engines.node >= 20.19`** in both `package.json` files pins a compatible Node on both platforms.
- **Auth is stateless JWT** (Bearer header) — no session store needed, scales across Render restarts.

---

## Pre-deploy checklist
- [ ] `.env` files are **not** committed (only `.env.example`). Verify with `git status`.
- [ ] Generated a **fresh** `JWT_SECRET` for production.
- [ ] **Rotated** the dev DB password that was shared during development.
- [ ] Atlas Network Access allows `0.0.0.0/0`.
- [ ] `MONGO_URI` includes the database name (`/snippet-vault`).
- [ ] `NEXT_PUBLIC_API_URL` has no trailing slash and no `/api`.
- [ ] `CLIENT_URL` on Render matches the exact Vercel domain (`https://`, no trailing slash).
- [ ] `npm run build` passes locally in `client/`.
- [ ] Health check returns 200 after backend deploy.

---

## Common mistakes to avoid
1. **Wrong Vercel Root Directory.** Forgetting to set it to `client` makes Vercel build from the repo root and fail. #1 cause of failed first deploys here.
2. **Trailing slash / `/api` in `NEXT_PUBLIC_API_URL`.** The client appends `/api`, so `https://api.onrender.com/api` would produce `…/api/api/...` → 404s.
3. **CORS origin mismatch.** `http` vs `https`, a trailing slash, or the wrong subdomain all break CORS. Use the exact Vercel origin.
4. **Mixed content.** A frontend on `https` calling an `http` API is blocked by browsers. Both must be HTTPS (Render/Vercel give you HTTPS automatically).
5. **`NEXT_PUBLIC_` env changes need a rebuild.** These are inlined at build time; changing the value requires a redeploy, not just a restart.
6. **Atlas IP allowlist too narrow.** Render's egress IP isn't static on the free tier — `0.0.0.0/0` is required or connections time out.
7. **Committing secrets.** Never commit `.env`. If a secret was ever shared/committed, rotate it.
8. **Render free tier cold starts.** The service sleeps after inactivity; the first request can take ~30–60s. Expected on free tier — not a bug.
9. **Hardcoding `PORT`.** Always read `process.env.PORT`; Render assigns it.
10. **Special characters in `MONGO_URI`.** Passwords with `@`, `:`, `/`, `?` must be URL-encoded or auth fails.
