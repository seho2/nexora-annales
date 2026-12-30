const express = require('express')
const pool = require('../services/db')
const { authenticate, requireRole } = require('../middleware/auth')
const { cleanString, LEVELS } = require('../utils/validate')

const router = express.Router()

router.get('/', async (req, res, next) => {
  try {
    const values = []
    const conditions = []
    const subject = cleanString(req.query.subject, 100)
    const level = cleanString(req.query.level, 10).toUpperCase()
    if (subject) {
      values.push(subject)
      conditions.push(`subject = $${values.length}`)
    }
    if (level && LEVELS.includes(level)) {
      values.push(level)
      conditions.push(`level = $${values.length}`)
    }
    let query = 'SELECT id, subject, level, name FROM chapters'
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ')
    query += ' ORDER BY subject, level, name'
    const result = await pool.query(query, values)
    res.json(result.rows)
  } catch (err) {
    next(err)
  }
})

router.post('/', authenticate, requireRole('teacher'), async (req, res, next) => {
  try {
    const subject = cleanString(req.body?.subject, 100)
    const level = cleanString(req.body?.level, 10).toUpperCase()
    const name = cleanString(req.body?.name, 150)
    if (subject.length < 2 || name.length < 2 || !LEVELS.includes(level)) {
      return res.status(400).json({ message: 'Matière, niveau et nom du chapitre requis' })
    }
    const result = await pool.query(
      `INSERT INTO chapters (subject, level, name) VALUES ($1, $2, $3)
       ON CONFLICT (subject, level, name) DO UPDATE SET name = EXCLUDED.name
       RETURNING id, subject, level, name`,
      [subject, level, name]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

module.exports = router
