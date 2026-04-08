import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import { runMigrations } from './migrate'
import { trackerRouter } from './tracker'
import { collectRouter } from './collect'
import { sitesRouter } from './sites'
import { queryRouter } from './query'

const app = express()
const PORT = process.env.PORT || 3001

app.set('trust proxy', 1)

app.use(cors({ origin: '*' }))
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(morgan('dev'))
app.use(express.json({ limit: '50kb' }))

// Health
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }))

// Tracker script
app.use('/tracker.js', trackerRouter)

// Collect — rate limited
app.use('/api/collect', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
}), collectRouter)

// Sites management
app.use('/api/sites', sitesRouter)

// Analytics query
app.use('/api/query', queryRouter)

app.listen(PORT, async () => {
  await runMigrations()
  console.log(`\n🚀 Analytics backend running on :${PORT}`)
  console.log(`  Tracker:  http://localhost:${PORT}/tracker.js`)
  console.log(`  Collect:  http://localhost:${PORT}/api/collect`)
  console.log(`  Query:    http://localhost:${PORT}/api/query`)
  console.log(`  Sites:    http://localhost:${PORT}/api/sites`)
})
