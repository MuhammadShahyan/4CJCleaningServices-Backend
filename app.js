import cors from 'cors'
import express from 'express'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import quoteRoutes from './routes/quoteRoutes.js'
import serviceRoutes from './routes/serviceRoutes.js'

const app = express()
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json())

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))
app.use('/api/quote', quoteRoutes)
app.use('/api/services', serviceRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
