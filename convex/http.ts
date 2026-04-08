import { httpRouter } from 'convex/server'
import { collect } from './collect'
import { script } from './tracker'

const http = httpRouter()

// Analytics event collection (from tracker.js)
http.route({ path: '/collect', method: 'POST', handler: collect })
http.route({ path: '/collect', method: 'OPTIONS', handler: collect })

// Tracker script (embed on any site)
http.route({ path: '/tracker.js', method: 'GET', handler: script })

export default http
