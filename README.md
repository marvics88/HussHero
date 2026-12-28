# Husshero-airdrop

A responsive React + Vite registration page with Vercel serverless endpoints and an `/admin` export dashboard.

## Run locally

```sh
npm install
npm run dev
```

Without KV environment variables, the API uses in-memory storage for local testing. The memory store resets when the server restarts and does not persist across serverless instances.

## Deploy to Vercel

Import this project into Vercel and deploy with the default Vite settings. Add these environment variables in **Project Settings → Environment Variables**:

- `KV_REST_API_URL` — Upstash Redis REST endpoint (or Vercel KV REST URL)
- `KV_REST_API_TOKEN` — matching REST token
- `ADMIN_PASSWORD` — password for `/admin`

Redeploy after adding or changing environment variables. `/api/submit` stores registrations in Redis and rejects duplicate wallets. Open `/admin` to sign in, copy wallet addresses, or download the full CSV. Set `X_POST_URL` in `src/config.ts` to the exact campaign post before launch.
