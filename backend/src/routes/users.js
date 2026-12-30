const express = require('express')
const pool = require('../services/db')
const { authenticate, requireRole } = require('../middleware/auth')
const { parseId } = require('../utils/validate')

const router = express.Router()

router.get('/me', authenticate, (req, res) => {
  res.json(req.user)
})

// Liste des élèves avec leurs statistiques (enseignant uniquement).
router.get('/', authenticate, requireRole('teacher'), async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.name, u.email, u.created_at,
        (SELECT COUNT(DISTINCT qr.attempt_id)::int FROM quiz_results qr WHERE qr.user_id = u.id) AS attempts,
        (SELECT COUNT(*)::int FROM quiz_results qr WHERE qr.user_id = u.id) AS answered,
        (SELECT COUNT(*)::int FROM quiz_results qr WHERE qr.user_id = u.id AND qr.is_correct) AS correct,
        (SELECT MAX(qr.created_at) FROM quiz_results qr WHERE qr.user_id = u.id) AS last_activity
      FROM users u
      WHERE u.role = 'student'
      ORDER BY u.created_at DESC
    `)
    res.json(
      result.rows.map((r) => ({
        ...r,
        successRate: r.answered ? Math.round((r.correct / r.answered) * 100) : 0,
      }))
    )
  } catch (err) {
    next(err)
  }
})

// Marquer un chapitre comme travaillé (élève connecté).
router.patch('/progress', authenticate, async (req, res, next) => {
  try {
    const chapter_id = parseId(req.body?.chapter_id)
    const completed = req.body?.completed !== false
    if (!chapter_id) return res.status(400).json({ message: 'Chapitre requis' })
    const ch = await pool.query('SELECT id FROM chapters WHERE id = $1', [chapter_id])
    if (!ch.rows.length) return res.status(404).json({ message: 'Chapitre introuvable' })

    await pool.query(
      `INSERT INTO user_progress (user_id, chapter_id, completed, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (user_id, chapter_id) DO UPDATE SET completed = EXCLUDED.completed, updated_at = NOW()`,
      [req.user.id, chapter_id, completed]
    )
    res.json({ message: 'Progression enregistrée', chapter_id, completed })
  } catch (err) {
    next(err)
  }
})

module.exports = router
