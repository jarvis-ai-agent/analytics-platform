const BACKEND = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001'
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY || ''

async function req<T>(url: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(url, opts)
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || 'Request failed')
  }
  return res.json()
}

export interface Site {
  id: string
  domain: string
  name: string
  timezone: string
  api_key: string
  created_at: string
}

export interface QueryOpts {
  date_range?: string
  from?: string
  to?: string
}

export const api = {
  listSites: () => req<{ sites: Site[] }>(`${BACKEND}/api/sites`, {
    headers: { 'X-API-Key': ADMIN_KEY }
  }).then(r => r.sites),

  addSite: (domain: string, name: string, timezone: string) =>
    req<Site>(`${BACKEND}/api/sites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': ADMIN_KEY },
      body: JSON.stringify({ domain, name, timezone })
    }),

  deleteSite: (domain: string) =>
    fetch(`${BACKEND}/api/sites/${encodeURIComponent(domain)}`, {
      method: 'DELETE', headers: { 'X-API-Key': ADMIN_KEY }
    }),

  query: (siteId: string, metric: string, opts: QueryOpts = {}) =>
    req<unknown>(`${BACKEND}/api/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ site_id: siteId, metric, ...opts })
    }),

  backendUrl: () => BACKEND,
}
