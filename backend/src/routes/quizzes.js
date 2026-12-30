const express = require('express')
const { randomUUID } = require('crypto')
const pool = require('../services/db')
const { authenticate, requireRole } = require('../middleware/auth')
const { cleanString, parseId } = require('../utils/validate')

const router = express.Router()

function validateQuiz(body) {
  const exam_id = parseId(body?.exam_id)
  const chapter_id = body?.chapter_id ? parseId(body.chapter_id) : null
  const question = cleanString(body?.question, 1000)
  const explanation = cleanString(body?.explanation, 1000)
  const rawOptions = Array.isArray(body?.options) ? body.options : []
  const options = rawOptions.map((o) => cleanString(String(o ?? ''), 300)).filter(Boolean)
  const correct_answer = cleanString(body?.correct_answer, 300)

  if (!exam_id) return { error: 'Sujet (examen) requis' }
  if (question.length < 3) return { error: 'La question doit contenir au moins 3 caractères' }
  if (options.length < 2 || options.length > 6) return { error: 'Il faut entre 2 et 6 propositions' }
  if (new Set(options).size !== options.length) return { error: 'Les propositions doivent être différentes' }
  if (!options.includes(correct_answer)) return { error: 'La bonne réponse doit faire partie des propositions' }

  return { data: { exam_id, chapter_id, question, options, correct_answer, explanation: explanation || null } }
}

// Liste publique : jamais de bonne réponse ni d'explication.
router.get('/', async (req, res, next) => {
  try {
    const examId = req.query.examId ? parseId(req.query.examId) : null
    if (req.query.examId && !examId) return res.status(400).json({ message: 'Identifiant de sujet invalide' })
    const values = []
    let where = ''
    if (examId) {
      values.push(examId)
      where = ' WHERE q.exam_id = $1'
    }
    const result = await pool.query(
      `SELECT q.id, q.exam_id, q.chapter_id, c.name AS chapter, q.question, q.options, q.created_at
       FROM quizzes q LEFT JOIN chapters c ON c.id = q.chapter_id
       ${where}
       ORDER BY q.exam_id, q.id`,
      values
    )
    res.json(result.rows)
  } catch (err) {
    next(err)
  }
})

// Version complète (avec réponses) réservée aux enseignants.
router.get('/full', authenticate, requireRole('teacher'), async (req, res, next) => {
  try {
    const examId = parseId(req.query.examId)
    if (!examId) return res.status(400).json({ message: 'Sujet requis' })
    const result = await pool.query(
      `SELECT q.id, q.exam_id, q.chapter_id, c.name AS chapter, q.question, q.options,
              q.correct_answer, q.explanation, q.created_at
       FROM quizzes q LEFT JOIN chapters c ON c.id = q.chapter_id
       WHERE q.exam_id = $1 ORDER BY q.id`,
      [examId]
    )
    res.json(result.rows)
  } catch (err) {
    next(err)
  }
})

router.post('/', authenticate, requireRole('teacher'), async (req, res, next) => {
  try {
    const { data, error } = validateQuiz(req.body)
    if (error) return res.status(400).json({ message: error })

    const exam = await pool.query('SELECT id FROM exams WHERE id = $1', [data.exam_id])
    if (!exam.rows.length) return res.status(404).json({ message: 'Sujet introuvable' })
    if (data.chapter_id) {
      const ch = await pool.query('SELECT id FROM chapters WHERE id = $1', [data.chapter_id])
      if (!ch.rows.length) return res.status(400).json({ message: 'Chapitre introuvable' })
    }

    const result = await pool.query(
      `INSERT INTO quizzes (exam_id, chapter_id, question, options, correct_answer, explanation, created_by)
       VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7)
       RETURNING *`,
      [data.exam_id, data.chapter_id, data.question, JSON.stringify(data.options), data.correct_answer, data.explanation, req.user.id]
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
    const { data, error } = validateQuiz(req.body)
    if (error) return res.status(400).json({ message: error })

    const result = await pool.query(
      `UPDATE quizzes
       SET exam_id = $1, chapter_id = $2, question = $3, options = $4::jsonb,
           correct_answer = $5, explanation = $6
       WHERE id = $7 RETURNING *`,
      [data.exam_id, data.chapter_id, data.question, JSON.stringify(data.options), data.correct_answer, data.explanation, id]
    )
    if (!result.rows.length) return res.status(404).json({ message: 'Question introuvable' })
    res.json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', authenticate, requireRole('teacher'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(400).json({ message: 'Identifiant invalide' })
    const result = await pool.query('DELETE FROM quizzes WHERE id = $1 RETURNING id', [id])
    if (!result.rows.length) return res.status(404).json({ message: 'Question introuvable' })
    res.json({ message: 'Question supprimée' })
  } catch (err) {
    next(err)
  }
})

// Soumission d'un quiz : le serveur corrige, l'identité vient du jeton.
router.post('/submit', authenticate, async (req, res, next) => {
  const client = await pool.connect()
  try {
    const exam_id = parseId(req.body?.exam_id)
    const rawAnswers = Array.isArray(req.body?.answers) ? req.body.answers : []
    if (!exam_id) return res.status(400).json({ message: 'Sujet requis' })
    if (rawAnswers.length < 1 || rawAnswers.length > 200) {
      return res.status(400).json({ message: 'Réponses manquantes' })
    }

    const seen = new Set()
    const answers = []
    for (const item of rawAnswers) {
      const quiz_id = parseId(item?.quiz_id)
      if (!quiz_id || seen.has(quiz_id)) {
        return res.status(400).json({ message: 'Réponses invalides' })
      }
      seen.add(quiz_id)
      answers.push({ quiz_id, answer: typeof item.answer === 'string' ? item.answer.slice(0, 300) : null })
    }

    const quizzesRes = await client.query(
      `SELECT q.id, q.exam_id, q.correct_answer, q.explanation, q.options, c.name AS chapter
       FROM quizzes q LEFT JOIN chapters c ON c.id = q.chapter_id
       WHERE q.exam_id = $1`,
      [exam_id]
    )
    if (!quizzesRes.rows.length) return res.status(404).json({ message: 'Aucun quiz pour ce sujet' })

    const byId = new Map(quizzesRes.rows.map((q) => [q.id, q]))
    for (const a of answers) {
      if (!byId.has(a.quiz_id)) return res.status(400).json({ message: 'Question hors de ce sujet' })
    }

    const attemptId = randomUUID()
    let correct = 0
    const results = []

    await client.query('BEGIN')
    for (const a of answers) {
      const quiz = byId.get(a.quiz_id)
      const isCorrect = a.answer !== null && a.answer === quiz.correct_answer
      if (isCorrect) correct++
      await client.query(
        `INSERT INTO quiz_results (attempt_id, user_id, exam_id, quiz_id, selected_answer, is_correct)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [attemptId, req.user.id, exam_id, a.quiz_id, a.answer, isCorrect]
      )
      results.push({
        quiz_id: quiz.id,
        selected_answer: a.answer,
        correct_answer: quiz.correct_answer,
        is_correct: isCorrect,
        explanation: quiz.explanation,
        chapter: quiz.chapter,
      })
    }
    await client.query('COMMIT')

    const total = answers.length
    res.status(201).json({
      attempt_id: attemptId,
      score: total ? correct / total : 0,
      correct,
      total,
      percentage: total ? Math.round((correct / total) * 100) : 0,
      results,
    })
  } catch (err) {
    try {
      await client.query('ROLLBACK')
    } catch {}
    next(err)
  } finally {
    client.release()
  }
})

module.exports = router
