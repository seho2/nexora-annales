const express = require('express')
const pool = require('../services/db')
const { authenticate, requireRole } = require('../middleware/auth')
const { cleanString, parseId, isHttpUrl, normalizeUrl, LEVELS } = require('../utils/validate')

const router = express.Router()

function validateExam(body) {
  const title = cleanString(body?.title, 200)
  const subject = cleanString(body?.subject, 100)
  const level = cleanString(body?.level, 10).toUpperCase()
  const year = Number(body?.year)
  const file_url = normalizeUrl(body?.file_url)
  const correction_url = normalizeUrl(body?.correction_url)
  const description = cleanString(body?.description, 2000)

  if (title.length < 3) return { error: 'Le titre doit contenir au moins 3 caractères' }
  if (subject.length < 2) return { error: 'La matière est requise' }
  if (!LEVELS.includes(level)) return { error: 'Le niveau doit être BEPC ou BAC' }
  if (!Number.isInteger(year) || year < 1990 || year > 2100) return { error: 'Année invalide' }
  if (!isHttpUrl(file_url)) return { error: 'Lien du sujet invalide (http/https)' }
  if (!isHttpUrl(correction_url)) return { error: 'Lien du corrigé invalide (http/https)' }

  return { data: { title, subject, level, year, file_url, correction_url, description: description || null } }
}

// GET /api/exams?level=&subject=&year=&search=
router.get('/', async (req, res, next) => {
  try {
    const conditions = []
    const values = []

    const level = cleanString(req.query.level, 10).toUpperCase()
    if (level && LEVELS.includes(level)) {
      values.push(level)
      conditions.push(`e.level = $${values.length}`)
    }
    const subject = cleanString(req.query.subject, 100)
    if (subject) {
      values.push(subject)
      conditions.push(`e.subject = $${values.length}`)
    }
    const year = Number(req.query.year)
    if (Number.isInteger(year) && year >= 1990 && year <= 2100) {
      values.push(year)
      conditions.push(`e.year = $${values.length}`)
    }
    const search = cleanString(req.query.search, 100)
    if (search) {
      values.push(`%${search}%`)
      conditions.push(`e.title ILIKE $${values.length}`)
    }

    let query = `
      SELECT e.id, e.title, e.subject, e.level, e.year, e.file_url, e.correction_url,
             e.description, e.created_by, e.created_at, e.updated_at,
             u.name AS author_name,
             (SELECT COUNT(*)::int FROM quizzes q WHERE q.exam_id = e.id) AS quiz_count
      FROM exams e
      LEFT JOIN users u ON u.id = e.created_by`
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ')
    query += ' ORDER BY e.level, e.subject, e.year DESC, e.id DESC'

    const result = await pool.query(query, values)
    res.json(result.rows)
  } catch (err) {
    next(err)
  }
})

router.get('/meta', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT DISTINCT subject, level, year FROM exams ORDER BY subject, level, year DESC
    `)
    const subjects = [...new Set(result.rows.map((r) => r.subject))].sort((a, b) => a.localeCompare(b))
    const years = [...new Set(result.rows.map((r) => r.year))].sort((a, b) => b - a)
    res.json({ subjects, years, levels: LEVELS })
  } catch (err) {
    next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(400).json({ message: 'Identifiant invalide' })

    const examRes = await pool.query(
      `SELECT e.*, u.name AS author_name
       FROM exams e LEFT JOIN users u ON u.id = e.created_by
       WHERE e.id = $1`,
      [id]
    )
    if (!examRes.rows.length) return res.status(404).json({ message: 'Sujet introuvable' })

    const quizzesRes = await pool.query(
      `SELECT q.id, q.exam_id, q.chapter_id, c.name AS chapter, q.question, q.options, q.created_at
       FROM quizzes q LEFT JOIN chapters c ON c.id = q.chapter_id
       WHERE q.exam_id = $1 ORDER BY q.id`,
      [id]
    )
    res.json({ ...examRes.rows[0], quizzes: quizzesRes.rows })
  } catch (err) {
    next(err)
  }
})

router.post('/', authenticate, requireRole('teacher'), async (req, res, next) => {
  try {
    const { data, error } = validateExam(req.body)
    if (error) return res.status(400).json({ message: error })

    const result = await pool.query(
      `INSERT INTO exams (title, subject, level, year, file_url, correction_url, description, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [data.title, data.subject, data.level, data.year, data.file_url, data.correction_url, data.description, req.user.id]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

router.put('/:id', authenticate, requireRole('teacher'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(400).json({ message: 'Identifiant invalide' })
    const { data, error } = validateExam(req.body)
    if (error) return res.status(400).json({ message: error })

    const result = await pool.query(
      `UPDATE exams
       SET title = $1, subject = $2, level = $3, year = $4, file_url = $5,
           correction_url = $6, description = $7, updated_at = NOW()
       WHERE id = $8
       RETURNING *`,
      [data.title, data.subject, data.level, data.year, data.file_url, data.correction_url, data.description, id]
    )
    if (!result.rows.length) return res.status(404).json({ message: 'Sujet introuvable' })
    res.json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', authenticate, requireRole('teacher'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(400).json({ message: 'Identifiant invalide' })
    const result = await pool.query('DELETE FROM exams WHERE id = $1 RETURNING id', [id])
    if (!result.rows.length) return res.status(404).json({ message: 'Sujet introuvable' })
    res.json({ message: 'Sujet supprimé' })
  } catch (err) {
    next(err)
  }
})

module.exports = router
