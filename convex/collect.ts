import { httpAction } from './_generated/server'
import { internal } from './_generated/api'

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }
}

function hashId(parts: string[]): string {
  // Simple hash — crypto.subtle not available in Convex runtime, use djb2
  let hash = 5381
  const str = parts.join('|')
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i)
    hash = hash & hash // convert to 32-bit int
  }
  return Math.abs(hash).toString(36).padStart(8, '0')
}

function parseReferrerSource(referrer: string): string {
  if (!referrer) return 'Direct / None'
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '')
    if (['google', 'bing', 'yahoo', 'duckduckgo', 'baidu', 'yandex'].some(s => host.includes(s))) return 'Organic Search'
    if (['facebook', 'twitter', 't.co', 'instagram', 'linkedin', 'youtube', 'tiktok', 'reddit'].some(s => host.includes(s))) return host
    return host
  } catch { return 'Direct / None' }
}

function getPathname(url: string): string {
  try { return new URL(url).pathname || '/' } catch { return '/' }
}

function parseUA(ua: string): { browser: string; os: string; deviceType: string } {
  // Simple UA parsing without external libs (Convex runtime restrictions)
  const browser =
    /Edg\//.test(ua) ? 'Edge' :
    /Chrome\//.test(ua) ? 'Chrome' :
    /Firefox\//.test(ua) ? 'Firefox' :
    /Safari\//.test(ua) && /Version\//.test(ua) ? 'Safari' :
    /OPR\//.test(ua) ? 'Opera' :
    'Other'
  const os =
    /Windows/.test(ua) ? 'Windows' :
    /iPhone|iPad/.test(ua) ? 'iOS' :
    /Mac OS X/.test(ua) ? 'macOS' :
    /Android/.test(ua) ? 'Android' :
    /Linux/.test(ua) ? 'Linux' : 'Other'
  const deviceType =
    /iPhone|Android.*Mobile|Mobile/.test(ua) ? 'Mobile' :
    /iPad|Tablet/.test(ua) ? 'Tablet' : 'Desktop'
  return { browser, os, deviceType }
}

export const collect = httpAction(async (ctx, request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders() })
  }

  try {
    const body = await request.json() as {
      domain?: string; event?: string; url?: string; referrer?: string
      screen_w?: number; props?: Record<string, unknown>
      utm_source?: string; utm_medium?: string; utm_campaign?: string
    }

    const { domain, event, url, referrer, screen_w, props, utm_source, utm_medium, utm_campaign } = body
    if (!domain || !event || !url) {
      return new Response('{}', { status: 202, headers: corsHeaders() })
    }

    const ua = request.headers.get('user-agent') ?? ''
    const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim()
    const { browser, os, deviceType } = parseUA(ua)

    const dateStr = new Date().toISOString().slice(0, 10)
    const hourStr = new Date().toISOString().slice(0, 13)

    await ctx.runMutation(internal.events.insert, {
      domain: String(domain),
      eventType: String(event),
      url: String(url).slice(0, 2000),
      pathname: getPathname(String(url)),
      referrer: referrer ? String(referrer).slice(0, 500) : undefined,
      referrerSource: parseReferrerSource(referrer ? String(referrer) : ''),
      utmSource: utm_source ? String(utm_source) : undefined,
      utmMedium: utm_medium ? String(utm_medium) : undefined,
      utmCampaign: utm_campaign ? String(utm_campaign) : undefined,
      visitorId: hashId([ip, ua, String(domain), dateStr]),
      sessionId: hashId([ip, ua, String(domain), hourStr]),
      deviceType,
      browser,
      os,
      screenWidth: screen_w ? Number(screen_w) : undefined,
      props: props ?? undefined,
    })
  } catch (err) {
    console.error('Collect error:', err)
  }

  return new Response('{}', {
    status: 202,
    headers: { 'Content-Type': 'application/json', ...corsHeaders() },
  })
})
