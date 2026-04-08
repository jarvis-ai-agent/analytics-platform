import { query, mutation } from './_generated/server'
import { v } from 'convex/values'

export const list = query({
  args: {},
  handler: async (ctx) => ctx.db.query('sites').order('desc').collect(),
})

export const getByDomain = query({
  args: { domain: v.string() },
  handler: async (ctx, { domain }) =>
    ctx.db.query('sites').withIndex('by_domain', q => q.eq('domain', domain)).unique(),
})

export const create = mutation({
  args: { domain: v.string(), name: v.string(), timezone: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const clean = args.domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]
    const existing = await ctx.db.query('sites').withIndex('by_domain', q => q.eq('domain', clean)).unique()
    if (existing) throw new Error('Domain already exists')
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
    const apiKey = Array.from({ length: 32 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
    return ctx.db.insert('sites', { domain: clean, name: args.name || clean, timezone: args.timezone ?? 'UTC', apiKey })
  },
})

export const remove = mutation({
  args: { id: v.id('sites') },
  handler: async (ctx, { id }) => ctx.db.delete(id),
})
