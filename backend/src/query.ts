import { Router, Request, Response } from 'express'
import { db } from './db'

export const queryRouter = Router()

function dateRange(range: string, from?: string, to?: string): [string, string] {
  const now = new Date()
  const fmt = (d: Date) => d.toISOString()
  const sub = (days: number) => { const d = new Date(now); d.setDate(d.getDate() - days); return fmt(d) }
  const subMo = (mo: number) => { const d = new Date(now); d.setMonth(d.getMonth() - mo); return fmt(d) }

  if (range === 'custom' && from && to) return [new Date(from).toISOString(), new Date(to + 'T23:59:59').toISOString()]
  if (range === '1d') return [sub(1), fmt(now)]
  if (range === '7d') return [sub(7), fmt(now)]
  if (range === '30d') return [sub(30), fmt(now)]
  if (range === '6mo') return [subMo(6), fmt(now)]
  if (range === '12mo') return [subMo(12), fmt(now)]
  return [sub(7), fmt(now)] // default 7d
}

queryRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { site_id, metric, date_range = '7d', from, to } = req.body
    if (!site_id || !metric) return res.status(400).json({ error: 'site_id and metric required' })

    const [start, end] = dateRange(date_range, from, to)

    const base = db.from('analytics_events')
      .select('*')
      .eq('domain', site_id)
      .gte('timestamp', start)
      .lte('timestamp', end)

    if (metric === 'overview') {
      const { data: events } = await base
      if (!events || events.length === 0) {
        return res.json({ visitors: 0, pageviews: 0, sessions: 0, bounce_rate: 0, views_per_visit: 0 })
      }
      const pvEvents = events.filter(e => e.event_type === 'pageview')
      const visitors = new Set(events.map(e => e.visitor_id)).size
      const pageviews = pvEvents.length
      const sessionIds = [...new Set(events.map(e => e.session_id))]
      const sessions = sessionIds.length
      const sessionPageviews = sessionIds.map(sid => pvEvents.filter(e => e.session_id === sid).length)
      const bounceSessions = sessionPageviews.filter(c => c === 1).length
      const bounce_rate = sessions > 0 ? Math.round((bounceSessions / sessions) * 100) : 0
      const views_per_visit = sessions > 0 ? +(pageviews / sessions).toFixed(1) : 0
      return res.json({ visitors, pageviews, sessions, bounce_rate, views_per_visit })
    }

    if (metric === 'timeseries') {
      const { data: events } = await base.eq('event_type', 'pageview')
      if (!events) return res.json([])
      const byDay: Record<string, { visitors: Set<string>; pageviews: number }> = {}
      events.forEach(e => {
        const day = e.timestamp.slice(0, 10)
        if (!byDay[day]) byDay[day] = { visitors: new Set(), pageviews: 0 }
        byDay[day].visitors.add(e.visitor_id)
        byDay[day].pageviews++
      })
      return res.json(Object.entries(byDay).sort(([a], [b]) => a.localeCompare(b)).map(([date, d]) => ({
        date, visitors: d.visitors.size, pageviews: d.pageviews
      })))
    }

    if (metric === 'pages') {
      const { data: events } = await base.eq('event_type', 'pageview')
      if (!events) return res.json([])
      const pages: Record<string, { visitors: Set<string>; pageviews: number; sessions: Set<string> }> = {}
      events.forEach(e => {
        const p = e.pathname || '/'
        if (!pages[p]) pages[p] = { visitors: new Set(), pageviews: 0, sessions: new Set() }
        pages[p].visitors.add(e.visitor_id)
        pages[p].pageviews++
        pages[p].sessions.add(e.session_id)
      })
      return res.json(Object.entries(pages).sort(([, a], [, b]) => b.pageviews - a.pageviews).slice(0, 50).map(([pathname, d]) => ({
        pathname, visitors: d.visitors.size, pageviews: d.pageviews
      })))
    }

    if (metric === 'sources') {
      const { data: events } = await base
      if (!events) return res.json({ sources: [], utms: [] })
      const sources: Record<string, Set<string>> = {}
      const utms: Record<string, { visitors: Set<string>; medium: string; campaign: string }> = {}
      events.forEach(e => {
        const src = e.referrer_source || 'Direct / None'
        if (!sources[src]) sources[src] = new Set()
        sources[src].add(e.visitor_id)
        if (e.utm_source) {
          const k = e.utm_source
          if (!utms[k]) utms[k] = { visitors: new Set(), medium: e.utm_medium || '', campaign: e.utm_campaign || '' }
          utms[k].visitors.add(e.visitor_id)
        }
      })
      return res.json({
        sources: Object.entries(sources).sort(([, a], [, b]) => b.size - a.size).slice(0, 20).map(([source, v]) => ({ source, visitors: v.size })),
        utms: Object.entries(utms).sort(([, a], [, b]) => b.visitors.size - a.visitors.size).slice(0, 20).map(([source, d]) => ({ source, medium: d.medium, campaign: d.campaign, visitors: d.visitors.size }))
      })
    }

    if (metric === 'locations') {
      const { data: events } = await base
      if (!events) return res.json({ countries: [], cities: [] })
      const countries: Record<string, Set<string>> = {}
      const cities: Record<string, Set<string>> = {}
      events.forEach(e => {
        if (e.country) {
          if (!countries[e.country]) countries[e.country] = new Set()
          countries[e.country].add(e.visitor_id)
        }
        if (e.city) {
          if (!cities[e.city]) cities[e.city] = new Set()
          cities[e.city].add(e.visitor_id)
        }
      })
      return res.json({
        countries: Object.entries(countries).sort(([, a], [, b]) => b.size - a.size).slice(0, 30).map(([country, v]) => ({ country, visitors: v.size })),
        cities: Object.entries(cities).sort(([, a], [, b]) => b.size - a.size).slice(0, 20).map(([city, v]) => ({ city, visitors: v.size }))
      })
    }

    if (metric === 'devices') {
      const { data: events } = await base
      if (!events) return res.json({ device_types: [], browsers: [], os: [] })
      const count = (field: keyof typeof events[0]) => {
        const m: Record<string, Set<string>> = {}
        events.forEach(e => {
          const v = String(e[field] || 'Unknown')
          if (!m[v]) m[v] = new Set()
          m[v].add(e.visitor_id as string)
        })
        return Object.entries(m).sort(([, a], [, b]) => b.size - a.size).map(([name, v]) => ({ name, visitors: v.size }))
      }
      return res.json({ device_types: count('device_type'), browsers: count('browser'), os: count('os') })
    }

    if (metric === 'events') {
      const { data: events } = await base.neq('event_type', 'pageview')
      if (!events) return res.json([])
      const evts: Record<string, { count: number; visitors: Set<string> }> = {}
      events.forEach(e => {
        if (!evts[e.event_type]) evts[e.event_type] = { count: 0, visitors: new Set() }
        evts[e.event_type].count++
        evts[e.event_type].visitors.add(e.visitor_id)
      })
      return res.json(Object.entries(evts).sort(([, a], [, b]) => b.count - a.count).map(([event, d]) => ({
        event, occurrences: d.count, visitors: d.visitors.size
      })))
    }

    if (metric === 'realtime') {
      const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()
      const { data } = await db.from('analytics_events').select('visitor_id').eq('domain', site_id).gte('timestamp', fiveMinAgo)
      const live = new Set(data?.map(e => e.visitor_id)).size
      return res.json({ live })
    }

    res.status(400).json({ error: `Unknown metric: ${metric}` })
  } catch (err) {
    console.error('Query error:', err)
    res.status(500).json({ error: 'Internal error' })
  }
})
