import express from 'express'
import cors from 'cors'
import { getAllowedOrigins } from './config/env.js'
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js'
import petsRouter from './routes/pets.js'
import myListingsRouter from './routes/myListings.js'
import adoptionRequestsRouter from './routes/adoptionRequests.js'
import myRequestsRouter from './routes/myRequests.js'

const app = express()

app.use(
  cors({
    origin(origin, callback) {
      const allowed = getAllowedOrigins()
      if (!origin || allowed.includes(origin)) {
        return callback(null, true)
      }
      return callback(new Error('Origin is not allowed by CORS'))
    },
    credentials: true,
  }),
)

app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      service: 'pawhaven-server',
      timestamp: new Date().toISOString(),
    },
  })
})

app.use('/api/pets', petsRouter)
app.use('/api/my-listings', myListingsRouter)
app.use('/api/adoption-requests', adoptionRequestsRouter)
app.use('/api/my-requests', myRequestsRouter)

app.use(notFoundHandler)
app.use(errorHandler)

export default app
