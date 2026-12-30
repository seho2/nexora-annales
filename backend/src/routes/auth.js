const express = require('express')
const bcrypt = require('bcryptjs')
const pool = require('../services/db')
const config = require('../config')
const { authenticate, signToken } = require('../middleware/auth')
const { cleanString, isEmail } = require('../utils/validate')

const router = express.Router()

function publicUser(row) {
  return { id: row.id, name: row.name, email: row.email, role: row.role, created_at: row.created_at }
}

router.post('/register', async (req, res, next) => {
  try {
    const name = cleanString(req.body?.name, 100)
    const email = cleanString(req.body?.email, 150).toLowerCase()
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    const requestedRole = req.body?.role === 'teacher' ? 'teacher' : 'student'
    const teacherCode = cleanString(req.body?.teacherCode, 200)

    if (name.length < 2) return res.status(400).json({ message: 'Le nom doit contenir au moins 2 caractères' })
    if (!isEmail(email)) return res.status(400).json({ message: 'Adresse email invalide' })
    if (password.length < 8) return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 8 caractères' })
    if (password.length > 72) return res.status(400).json({ message: 'Le mot de passe est trop long' })

    let role = 'student'
    if (requestedRole === 'teacher') {
      if (teacherCode !== config.teacherCode) {
        return res.status(403).json({ message: "Code enseignant invalide" })
      }
      role = 'teacher'
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email])
    if (existing.rows.length) {
      return res.status(409).json({ message: 'Un compte existe déjà avec cet email' })
    }

    const hash = await bcrypt.hash(password, 12)
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at`,
      [name, email, hash, role]
    )
    const user = publicUser(result.rows[0])
    return res.status(201).json({ user, token: signToken(user) })
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Un compte existe déjà avec cet email' })
    }
    return next(err)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const email = cleanString(req.body?.email, 150).toLowerCase()
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe requis' })
    }

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email])
    const row = result.rows[0]
    const valid = row ? await bcrypt.compare(password, row.password) : false
    if (!valid) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' })
    }
    const user = publicUser(row)
    return res.json({ user, token: signToken(user) })
  } catch (err) {
    return next(err)
  }
})

router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user })
})

module.exports = router
