require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const config = require('./config')

const app = express()

app.disable('x-powered-by')
app.set('trust proxy', 1)

app.use(helmet())

const allowedOrigins = config.frontendOrigins
app.use(
  cors({
    origin(origin, callback) {
      // Requêtes sans Origin : application mobile, curl, tests serveur.
      if (!origin) return callback(null, true)
      if (allowedOrigins.length === 0) return callback(null, true)
      const cleaned = origin.replace(/\/$/, '')
      if (allowedOrigins.includes(cleaned)) return callback(null, true)
      if (/^https?:\/\/localhost(:\d+)?$/.test(cleaned)) return callback(null, true)
      if (/^https:\/\/nexora-annales[a-z0-9-]*\.vercel\.app$/.test(cleaned)) return callback(null, true)
      return callback(null, false)
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

app.use(express.json({ limit: '200kb' }))

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Trop de requêtes, réessayez plus tard' },
})
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Trop de tentatives, réessayez dans 15 minutes' },
})

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'nexora-annales-api', time: new Date().toISOString() })
})

app.use('/api', apiLimiter)
app.use('/api/auth', authLimiter, require('./routes/auth'))
app.use('/api/exams', require('./routes/exams'))
app.use('/api/chapters', require('./routes/chapters'))
app.use('/api/quizzes', require('./routes/quizzes'))
app.use('/api/users', require('./routes/users'))
app.use('/api/stats', require('./routes/stats'))

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Route introuvable' })
})

// Gestion centralisée des erreurs : jamais de détail interne renvoyé au client.
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'JSON invalide' })
  }
  console.error('Erreur serveur:', err)
  return res.status(500).json({ message: 'Erreur interne du serveur' })
})

if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`API Nexora démarrée sur le port ${config.port}`)
  })
}

module.exports = app
