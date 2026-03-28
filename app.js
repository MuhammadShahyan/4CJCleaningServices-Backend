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

app.get('/api/debug-env', (req, res) => {
    res.json({
        smtp_email: process.env.SMTP_EMAIL,
        smtp_password: !!process.env.SMTP_PASSWORD,
        node_env: process.env.NODE_ENV
    })
})

app.use(notFound)
app.use(errorHandler)

export default app
