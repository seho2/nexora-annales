const jwt = require('jsonwebtoken')
const pool = require('../services/db')
const config = require('../config')

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, config.jwtSecret, { expiresIn: '7d' })
}

async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentification requise' })
  }
  const token = authHeader.slice(7).trim()
  if (!token) return res.status(401).json({ message: 'Jeton manquant' })

  try {
    const payload = jwt.verify(token, config.jwtSecret)
    const result = await pool.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
      [payload.id]
    )
    if (!result.rows.length) {
      return res.status(401).json({ message: 'Compte introuvable' })
    }
    req.user = result.rows[0]
    return next()
  } catch (err) {
    return res.status(401).json({ message: 'Session invalide ou expirée' })
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Authentification requise' })
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès refusé' })
    }
    return next()
  }
}

module.exports = { authenticate, requireRole, signToken }
