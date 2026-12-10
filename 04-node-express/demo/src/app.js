import express from 'express'
import booksRouter from './routes/books.js'
import { errorHandler, notFound } from './middleware/error.js'
import { requestId } from './middleware/request-id.js'

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.use(requestId)
  app.use(express.json({ limit: '32kb' }))

  app.get('/health', (req, res) => {
    res.json({ ok: true, uptime: process.uptime(), requestId: req.id })
  })

  app.use('/api/books', booksRouter)

  app.use(notFound)
  app.use(errorHandler)

  return app
}
