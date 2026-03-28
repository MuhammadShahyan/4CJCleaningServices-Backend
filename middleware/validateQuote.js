const required = ['name', 'phone', 'email', 'address', 'service']

export function validateQuote(req, res, next) {
  const missing = required.filter((field) => !req.body?.[field] || String(req.body[field]).trim() === '')
  if (missing.length) return res.status(400).json({ message: `Missing required fields: ${missing.join(', ')}` })
  if (!/^\S+@\S+\.\S+$/.test(String(req.body.email))) return res.status(400).json({ message: 'Invalid email format.' })
  return next()
}
