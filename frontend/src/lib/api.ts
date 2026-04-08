import { ConvexHttpClient } from 'convex/browser'

const CONVEX_URL = import.meta.env.VITE_CONVEX_URL || ''
const CONVEX_SITE_URL = import.meta.env.VITE_CONVEX_SITE_URL || ''

// Lazy client
let _client: ConvexHttpClient | null = null
function getClient(): ConvexHttpClient {
  if (!_client) {
    if (!CONVEX_URL) {
      throw new Error('VITE_CONVEX_URL not set. Run `npx convex dev` to get your deployment URL.')
    }
    _client = new ConvexHttpClient(CONVEX_URL)
  }
  return _client
}

export interface Site {
  _id: string
  domain: string
  name: string
  timezone: string
  apiKey: string
  _creationTime: number
  // compat shim
  created_at?: string
  id?: string
}

const DAYS_MAP: Record<string, number> = {
  '1d': 1, '7d': 7, '30d': 30, '6mo': 180, '12mo': 365,
}

// Lazy import of generated API — will work after `npx convex dev` creates _generated/
async function getApi() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (await import('../../convex/_generated/api')) as any
}

export const api = {
  listSites: async (): Promise<Site[]> => {
    const { api: convexApi } = await getApi()
    const sites = await getClient().query(convexApi.sites.list, {})
    return sites.map((s: Site) => ({ ...s, id: s._id, created_at: new Date(s._creationTime).toISOString() }))
  },

  addSite: async (domain: string, name: string, timezone: string): Promise<Site> => {
    const { api: convexApi } = await getApi()
    const id = await getClient().mutation(convexApi.sites.create, { domain, name, timezone })
    const site = await getClient().query(convexApi.sites.getByDomain, { domain: domain.replace(/^https?:\/\//, '').replace(/^www\./, '') })
    return { ...site, id, created_at: new Date(site._creationTime).toISOString() }
  },

  deleteSite: async (domainOrId: string): Promise<void> => {
    const { api: convexApi } = await getApi()
    // Try by ID first
    try {
      await getClient().mutation(convexApi.sites.remove, { id: domainOrId })
    } catch {
      // fallback: look up by domain
      const site = await getClient().query(convexApi.sites.getByDomain, { domain: domainOrId })
      if (site) await getClient().mutation(convexApi.sites.remove, { id: site._id })
    }
  },

  query: async (siteId: string, metric: string, opts: { date_range?: string } = {}): Promise<unknown> => {
    const { api: convexApi } = await getApi()
    const daysBack = DAYS_MAP[opts.date_range ?? '7d'] ?? 7
    const args = { domain: siteId, daysBack }

    switch (metric) {
      case 'overview': return getClient().query(convexApi.events.overview, args)
      case 'timeseries': return getClient().query(convexApi.events.timeseries, args)
      case 'pages': return getClient().query(convexApi.events.pages, args)
      case 'sources': return getClient().query(convexApi.events.sources, args)
      case 'locations': return getClient().query(convexApi.events.locations, args)
      case 'devices': return getClient().query(convexApi.events.devices, args)
      case 'events': return getClient().query(convexApi.events.customEvents, args)
      case 'realtime': return getClient().query(convexApi.events.realtime, { domain: siteId })
      default: throw new Error(`Unknown metric: ${metric}`)
    }
  },

  backendUrl: () => CONVEX_SITE_URL,
}
