# Smart Parking Finder

An interactive parking lot game that visualizes **Uninformed vs Informed search algorithms** with animated cars.

## Deploy to Vercel (3 steps)

### Option A — Vercel CLI (fastest)
```bash
npm i -g vercel
cd smart-parking-finder
npm install
vercel
```
Follow the prompts → your site is live in ~60 seconds.

### Option B — GitHub + Vercel Dashboard
1. Push this folder to a GitHub repo
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your repo → click **Deploy**

No configuration needed. Vercel auto-detects Next.js.

## Run locally
```bash
npm install
npm run dev
# → http://localhost:3000
```

## How it works

| Mode | Algorithm | Behavior |
|------|-----------|----------|
| Uninformed | Sequential scan | Checks A1 → A2 → A3… stops at first empty slot |
| Informed | Distance formula | Calculates √(Δx²+Δy²) from entry, drives straight to nearest |

## Tech stack
- Next.js 14 (App Router)
- React 18
- Pure CSS (no Tailwind needed)
- No external dependencies
