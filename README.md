# Analytics Platform

Self-hosted, privacy-first web analytics. Drop-in tracker script + beautiful dark dashboard.

## Stack
- **Backend:** Convex (reactive DB + serverless functions + HTTP actions)
- **Frontend:** React + Vite + Tailwind v4 + Recharts (Netlify)
- **Geo/Device:** Built into collect HTTP action (lightweight UA parsing)

## Features
- Lightweight JS tracker (`/tracker.js`) — auto-tracks pageviews, SPA nav, outbound links
- Custom events: `window.analytics.track('SignUp', { plan: 'pro' })`
- 7 dashboard views: Overview, Pages, Sources, Locations, Devices, Events, Realtime
- Multi-site: add any domain, get a snippet instantly
- No cookies, no PII stored — GDPR-clean

## Setup

### 1. Create Convex project
```bash
npm install
npx convex dev
# → logs in via GitHub, creates project, generates convex/_generated/
# → saves CONVEX_URL to .env.local
```

### 2. Run frontend
```bash
cd frontend
npm install
# Copy CONVEX_URL from root .env.local to frontend/.env:
echo "VITE_CONVEX_URL=https://xxx.convex.cloud" >> .env
echo "VITE_CONVEX_SITE_URL=https://xxx.convex.site" >> .env
npm run dev
```

### 3. Deploy
```bash
# Deploy Convex backend
npx convex deploy

# Deploy frontend to Netlify
cd frontend && npm run build
netlify deploy --dir=dist --prod
```

## Embed tracker on any site
```html
<script async defer
  src="https://your-deployment.convex.site/tracker.js"
  data-domain="yoursite.com">
</script>
```

## HTTP endpoints (via Convex HTTP actions)
- `POST https://<deployment>.convex.site/collect` — receive events from tracker
- `GET https://<deployment>.convex.site/tracker.js` — serve embed script

## Convex functions
- `sites.list`, `sites.create`, `sites.remove`, `sites.getByDomain`
- `events.overview`, `events.timeseries`, `events.pages`, `events.sources`
- `events.locations`, `events.devices`, `events.customEvents`, `events.realtime`
