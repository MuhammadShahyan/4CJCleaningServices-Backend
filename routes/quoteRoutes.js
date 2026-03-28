import { Router } from 'express'
import { submitQuote } from '../controllers/quoteController.js'
import { validateQuote } from '../middleware/validateQuote.js'

const router = Router()
router.post('/', validateQuote, submitQuote)

export default router
