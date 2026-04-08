import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { errorHandler } from './middleware/error-handler.js'
import { apiRouter } from './routes/index.js'

const app = express()

app.use(helmet({ contentSecurityPolicy: false }))

const corsOrigin = process.env.CORS_ORIGIN?.trim()
const isProduction = process.env.NODE_ENV === 'production'
const devDefaultOrigin =
  process.env.FRONTEND_URL?.trim() || 'http://localhost:5177'
const origin =
  corsOrigin != null && corsOrigin !== ''
    ? corsOrigin
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean)
    : isProduction
      ? false
      : devDefaultOrigin

app.use(cors({ origin, credentials: true }))
app.use(express.json({ limit: '2mb' }))

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/v1', apiRouter)

app.use(errorHandler)

export { app }
