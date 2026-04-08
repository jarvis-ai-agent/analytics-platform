# Analytics Platform

Self-hosted, privacy-first web analytics. Drop-in tracker script + beautiful dashboard.

## Features
- Lightweight JS tracker (< 5KB) — auto-tracks pageviews, SPA navigation, outbound links
- Custom events via `window.analytics.track('Event', { props })`
- 7 dashboard views: Overview, Pages, Sources, Locations, Devices, Events, Realtime
- Multi-site: add any domain, get a snippet instantly
- No cookies, no PII stored — GDPR-clean

## Stack
- **Backend:** Node.js + Express + TypeScript (Railway)
- **Frontend:** React + Vite + Tailwind v4 + Recharts (Netlify)
- **Database:** Supabase (Postgres)

## Setup

### 1. Database
Run `backend/supabase/schema.sql` in your Supabase SQL Editor.

### 2. Backend
```bash
cd backend
cp .env.example .env  # fill in SUPABASE_URL, SUPABASE_SERVICE_KEY, ADMIN_API_KEY
npm install
npm run dev
```

### 3. Frontend
```bash
cd frontend
cp .env.example .env  # set VITE_BACKEND_URL, VITE_ADMIN_API_KEY
npm install
npm run dev
```

### 4. Embed tracker
```html
<script async defer
  src="https://your-backend.up.railway.app/tracker.js"
  data-domain="yoursite.com">
</script>
```
