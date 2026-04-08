import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  sites: defineTable({
    domain: v.string(),
    name: v.string(),
    timezone: v.optional(v.string()),
    apiKey: v.string(),
  }).index('by_domain', ['domain']),

  events: defineTable({
    siteId: v.optional(v.id('sites')),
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
  })
    .index('by_domain', ['domain'])
    .index('by_domain_time', ['domain', '_creationTime'])
    .index('by_visitor', ['visitorId'])
    .index('by_session', ['sessionId']),
})
