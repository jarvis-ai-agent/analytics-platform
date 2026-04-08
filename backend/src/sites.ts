import { Router, Request, Response, NextFunction } from 'express'
import { db } from './db'

export const sitesRouter = Router()

function requireAdminKey(req: Request, res: Response, next: NextFunction) {
  const key = req.headers['x-api-key']
  if (!process.env.ADMIN_API_KEY || key === process.env.ADMIN_API_KEY) {
    return next()
  }
  res.status(401).json({ error: 'Unauthorized' })
}

sitesRouter.use(requireAdminKey)

sitesRouter.get('/', async (_req: Request, res: Response) => {
  const { data, error } = await db.from('analytics_sites').select('*').order('created_at', { ascending: false })
  if (error) return res.status(500).json({ error: error.message })
  res.json({ sites: data })
})

sitesRouter.post('/', async (req: Request, res: Response) => {
  const { domain, name, timezone } = req.body
  if (!domain) return res.status(400).json({ error: 'domain is required' })

  const clean = domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]
  const { data, error } = await db.from('analytics_sites').insert({
    domain: clean,
    name: name || clean,
    timezone: timezone || 'UTC',
  }).select().single()

  if (error) return res.status(400).json({ error: error.message })
  res.status(201).json(data)
})

sitesRouter.delete('/:domain', async (req: Request, res: Response) => {
  const { error } = await db.from('analytics_sites').delete().eq('domain', req.params.domain)
  if (error) return res.status(400).json({ error: error.message })
  res.status(204).send()
})

sitesRouter.get('/:domain', async (req: Request, res: Response) => {
  const { data, error } = await db.from('analytics_sites').select('*').eq('domain', req.params.domain).single()
  if (error || !data) return res.status(404).json({ error: 'Not found' })
  res.json(data)
})
