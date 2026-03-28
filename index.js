import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

// Get the directory of this file for ES modules
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const envPath = path.join(__dirname, '.env')

// Load environment variables with explicit path
console.log('[STARTUP] Loading .env from:', envPath)
const result = dotenv.config({ path: envPath })

if (result.error) {
  console.error('[STARTUP] ⚠️ Error loading .env:', result.error)
} else {
  console.log('[STARTUP] ✅ .env loaded successfully')
  console.log('[STARTUP] Variables loaded:', Object.keys(result.parsed || {}).join(', '))
}

import app from './app.js'

const PORT = process.env.PORT || 5000
const NODE_ENV = process.env.NODE_ENV || 'development'

app.listen(PORT, () => {
  console.log(`\n${'='.repeat(60)}`)
  console.log(`🚀 EXPRESS SERVER STARTED`)
  console.log(`${'='.repeat(60)}`)
  console.log(`📌 Port: ${PORT}`)
  console.log(`📌 Environment: ${NODE_ENV}`)
  console.log(`📌 Client URL: ${process.env.CLIENT_URL || 'http://localhost:5173'}`)
  console.log(`${'='.repeat(60)}\n`)
})
