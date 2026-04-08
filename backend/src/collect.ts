import { Router, Request, Response } from 'express'
import { UAParser } from 'ua-parser-js'
import * as geoip from 'geoip-lite'
import { createHash } from 'crypto'
import { db } from './db'

export const collectRouter = Router()

function hashId(...parts: string[]): string {
  return createHash('sha256').update(parts.join('|')).digest('hex').slice(0, 16)
}

function parseReferrerSource(referrer: string): string {
  if (!referrer) return 'Direct / None'
  try {
    const url = new URL(referrer)
    const host = url.hostname.replace(/^www\./, '')
    const search = ['google', 'bing', 'yahoo', 'duckduckgo', 'baidu', 'yandex']
    if (search.some(s => host.includes(s))) return 'Organic Search'
    const social = ['facebook', 'twitter', 't.co', 'instagram', 'linkedin', 'youtube', 'tiktok', 'reddit']
    if (social.some(s => host.includes(s))) return host
    return host
  } catch {
    return referrer.slice(0, 100)
  }
}

function getPathname(url: string): string {
  try { return new URL(url).pathname || '/' } catch { return '/' }
}

// Handle CORS preflight
collectRouter.options('/', (req: Request, res: Response) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.status(204).send()
})

collectRouter.post('/', async (req: Request, res: Response) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.status(202).json({})

  try {
    const { domain, event, url, referrer, screen_w, props, utm_source, utm_medium, utm_campaign, utm_content, utm_term } = req.body

    if (!domain || !event || !url) return

    const ua = req.headers['user-agent'] || ''
    const ip = (req.headers['x-forwarded-for'] as string || req.ip || '').split(',')[0].trim()

    const parser = new UAParser(ua)
    const browser = parser.getBrowser()
    const os = parser.getOS()
    const device = parser.getDevice()

    const deviceType = device.type === 'mobile' ? 'Mobile'
      : device.type === 'tablet' ? 'Tablet' : 'Desktop'

    const geo = geoip.lookup(ip)
    const country = geo?.country || ''
    const region = geo?.region || ''
    const city = geo?.city || ''

    const dateStr = new Date().toISOString().slice(0, 10)
    const hourStr = new Date().toISOString().slice(0, 13)
    const visitorId = hashId(ip, ua, domain, dateStr)
    const sessionId = hashId(ip, ua, domain, hourStr)

    // Lookup site_id
    const { data: site } = await db.from('analytics_sites').select('id').eq('domain', domain).single()

    await db.from('analytics_events').insert({
      site_id: site?.id || null,
      domain,
      event_type: event,
      url: url.slice(0, 2000),
      pathname: getPathname(url),
      referrer: (referrer || '').slice(0, 500),
      referrer_source: parseReferrerSource(referrer || ''),
      utm_source: utm_source || null,
      utm_medium: utm_medium || null,
      utm_campaign: utm_campaign || null,
      utm_content: utm_content || null,
      utm_term: utm_term || null,
      visitor_id: visitorId,
      session_id: sessionId,
      country,
      region,
      city,
      device_type: deviceType,
      browser: browser.name || '',
      browser_version: browser.version || '',
      os: os.name || '',
      screen_width: screen_w || null,
      props: props || {},
    })
  } catch (err) {
    console.error('Collect error:', err)
  }
})
