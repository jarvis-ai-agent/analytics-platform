import { internalMutation, query } from './_generated/server'
import { v } from 'convex/values'

export const insert = internalMutation({
  args: {
    domain: v.string(),
    eventType: v.string(),
    url: v.optional(v.string()),
    pathname: v.optional(v.string()),
    referrer: v.optional(v.string()),
    referrerSource: v.optional(v.string()),
    utmSource: v.optional(v.string()),
    utmMedium: v.optional(v.string()),
    utmCampaign: v.optional(v.string()),
    visitorId: v.string(),
    sessionId: v.string(),
    country: v.optional(v.string()),
    region: v.optional(v.string()),
    city: v.optional(v.string()),
    deviceType: v.optional(v.string()),
    browser: v.optional(v.string()),
    os: v.optional(v.string()),
    screenWidth: v.optional(v.number()),
    props: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const site = await ctx.db.query('sites').withIndex('by_domain', q => q.eq('domain', args.domain)).unique()
    await ctx.db.insert('events', { ...args, siteId: site?._id })
  },
})

export const overview = query({
  args: { domain: v.string(), daysBack: v.number() },
  handler: async (ctx, { domain, daysBack }) => {
    const since = Date.now() - daysBack * 86400 * 1000
    const events = await ctx.db.query('events')
      .withIndex('by_domain_time', q => q.eq('domain', domain).gte('_creationTime', since))
      .collect()
    const pvEvents = events.filter(e => e.eventType === 'pageview')
    const visitors = new Set(events.map(e => e.visitorId)).size
    const pageviews = pvEvents.length
    const sessionIds = [...new Set(events.map(e => e.sessionId))]
    const sessions = sessionIds.length
    const bounceSessions = sessionIds.filter(sid => pvEvents.filter(e => e.sessionId === sid).length === 1).length
    return {
      visitors,
      pageviews,
      sessions,
      bounceRate: sessions > 0 ? Math.round((bounceSessions / sessions) * 100) : 0,
      viewsPerVisit: sessions > 0 ? +(pageviews / sessions).toFixed(1) : 0,
    }
  },
})

export const timeseries = query({
  args: { domain: v.string(), daysBack: v.number() },
  handler: async (ctx, { domain, daysBack }) => {
    const since = Date.now() - daysBack * 86400 * 1000
    const events = await ctx.db.query('events')
      .withIndex('by_domain_time', q => q.eq('domain', domain).gte('_creationTime', since))
      .filter(q => q.eq(q.field('eventType'), 'pageview'))
      .collect()
    const byDay: Record<string, { visitors: Set<string>; pageviews: number }> = {}
    events.forEach(e => {
      const day = new Date(e._creationTime).toISOString().slice(0, 10)
      if (!byDay[day]) byDay[day] = { visitors: new Set(), pageviews: 0 }
      byDay[day].visitors.add(e.visitorId)
      byDay[day].pageviews++
    })
    return Object.entries(byDay).sort(([a], [b]) => a.localeCompare(b))
      .map(([date, d]) => ({ date, visitors: d.visitors.size, pageviews: d.pageviews }))
  },
})

export const pages = query({
  args: { domain: v.string(), daysBack: v.number() },
  handler: async (ctx, { domain, daysBack }) => {
    const since = Date.now() - daysBack * 86400 * 1000
    const events = await ctx.db.query('events')
      .withIndex('by_domain_time', q => q.eq('domain', domain).gte('_creationTime', since))
      .filter(q => q.eq(q.field('eventType'), 'pageview'))
      .collect()
    const pmap: Record<string, { visitors: Set<string>; pageviews: number }> = {}
    events.forEach(e => {
      const p = e.pathname ?? '/'
      if (!pmap[p]) pmap[p] = { visitors: new Set(), pageviews: 0 }
      pmap[p].visitors.add(e.visitorId)
      pmap[p].pageviews++
    })
    return Object.entries(pmap).sort(([, a], [, b]) => b.pageviews - a.pageviews).slice(0, 50)
      .map(([pathname, d]) => ({ pathname, visitors: d.visitors.size, pageviews: d.pageviews }))
  },
})

export const sources = query({
  args: { domain: v.string(), daysBack: v.number() },
  handler: async (ctx, { domain, daysBack }) => {
    const since = Date.now() - daysBack * 86400 * 1000
    const events = await ctx.db.query('events')
      .withIndex('by_domain_time', q => q.eq('domain', domain).gte('_creationTime', since))
      .collect()
    const srcs: Record<string, Set<string>> = {}
    const utms: Record<string, { visitors: Set<string>; medium: string; campaign: string }> = {}
    events.forEach(e => {
      const src = e.referrerSource ?? 'Direct / None'
      if (!srcs[src]) srcs[src] = new Set()
      srcs[src].add(e.visitorId)
      if (e.utmSource) {
        if (!utms[e.utmSource]) utms[e.utmSource] = { visitors: new Set(), medium: e.utmMedium ?? '', campaign: e.utmCampaign ?? '' }
        utms[e.utmSource].visitors.add(e.visitorId)
      }
    })
    return {
      sources: Object.entries(srcs).sort(([, a], [, b]) => b.size - a.size).slice(0, 20).map(([source, v]) => ({ source, visitors: v.size })),
      utms: Object.entries(utms).sort(([, a], [, b]) => b.visitors.size - a.visitors.size).slice(0, 20).map(([source, d]) => ({ source, medium: d.medium, campaign: d.campaign, visitors: d.visitors.size })),
    }
  },
})

export const locations = query({
  args: { domain: v.string(), daysBack: v.number() },
  handler: async (ctx, { domain, daysBack }) => {
    const since = Date.now() - daysBack * 86400 * 1000
    const events = await ctx.db.query('events')
      .withIndex('by_domain_time', q => q.eq('domain', domain).gte('_creationTime', since))
      .collect()
    const countries: Record<string, Set<string>> = {}
    const cities: Record<string, Set<string>> = {}
    events.forEach(e => {
      if (e.country) { if (!countries[e.country]) countries[e.country] = new Set(); countries[e.country].add(e.visitorId) }
      if (e.city) { if (!cities[e.city]) cities[e.city] = new Set(); cities[e.city].add(e.visitorId) }
    })
    return {
      countries: Object.entries(countries).sort(([, a], [, b]) => b.size - a.size).slice(0, 30).map(([country, v]) => ({ country, visitors: v.size })),
      cities: Object.entries(cities).sort(([, a], [, b]) => b.size - a.size).slice(0, 20).map(([city, v]) => ({ city, visitors: v.size })),
    }
  },
})

export const devices = query({
  args: { domain: v.string(), daysBack: v.number() },
  handler: async (ctx, { domain, daysBack }) => {
    const since = Date.now() - daysBack * 86400 * 1000
    const events = await ctx.db.query('events')
      .withIndex('by_domain_time', q => q.eq('domain', domain).gte('_creationTime', since))
      .collect()
    const count = (field: 'deviceType' | 'browser' | 'os') => {
      const m: Record<string, Set<string>> = {}
      events.forEach(e => { const val = e[field] ?? 'Unknown'; if (!m[val]) m[val] = new Set(); m[val].add(e.visitorId) })
      return Object.entries(m).sort(([, a], [, b]) => b.size - a.size).map(([name, v]) => ({ name, visitors: v.size }))
    }
    return { deviceTypes: count('deviceType'), browsers: count('browser'), os: count('os') }
  },
})

export const customEvents = query({
  args: { domain: v.string(), daysBack: v.number() },
  handler: async (ctx, { domain, daysBack }) => {
    const since = Date.now() - daysBack * 86400 * 1000
    const events = await ctx.db.query('events')
      .withIndex('by_domain_time', q => q.eq('domain', domain).gte('_creationTime', since))
      .filter(q => q.neq(q.field('eventType'), 'pageview'))
      .collect()
    const evts: Record<string, { count: number; visitors: Set<string> }> = {}
    events.forEach(e => {
      if (!evts[e.eventType]) evts[e.eventType] = { count: 0, visitors: new Set() }
      evts[e.eventType].count++
      evts[e.eventType].visitors.add(e.visitorId)
    })
    return Object.entries(evts).sort(([, a], [, b]) => b.count - a.count)
      .map(([event, d]) => ({ event, occurrences: d.count, visitors: d.visitors.size }))
  },
})

export const realtime = query({
  args: { domain: v.string() },
  handler: async (ctx, { domain }) => {
    const since = Date.now() - 5 * 60 * 1000
    const events = await ctx.db.query('events')
      .withIndex('by_domain_time', q => q.eq('domain', domain).gte('_creationTime', since))
      .collect()
    return { live: new Set(events.map(e => e.visitorId)).size }
  },
})
