const express = require('express')
const pool = require('../services/db')
const { authenticate, requireRole } = require('../middleware/auth')
const { parseId } = require('../utils/validate')

const router = express.Router()

function rate(answered, correct) {
  return answered ? Math.round((correct / answered) * 100) : 0
}

async function buildStudentStats(userId) {
  const [totalsRes, subjectRes, chapterRes, attemptsRes, examsCountRes, progressRes] = await Promise.all([
    pool.query(
      `SELECT COUNT(*)::int AS answered,
              COUNT(*) FILTER (WHERE is_correct)::int AS correct,
              COUNT(DISTINCT attempt_id)::int AS attempts,
              COUNT(DISTINCT exam_id)::int AS exams_attempted
       FROM quiz_results WHERE user_id = $1`,
      [userId]
    ),
    pool.query(
      `SELECT e.subject,
              COUNT(*)::int AS answered,
              COUNT(*) FILTER (WHERE qr.is_correct)::int AS correct
       FROM quiz_results qr JOIN exams e ON e.id = qr.exam_id
       WHERE qr.user_id = $1
       GROUP BY e.subject ORDER BY e.subject`,
      [userId]
    ),
    pool.query(
      `SELECT c.id, c.name AS chapter, c.subject, c.level,
              COUNT(DISTINCT q.id)::int AS total_questions,
              COUNT(qr.id)::int AS answered,
              COUNT(qr.id) FILTER (WHERE qr.is_correct)::int AS correct,
              (up.completed IS TRUE) AS completed
       FROM chapters c
       JOIN quizzes q ON q.chapter_id = c.id
       LEFT JOIN quiz_results qr ON qr.quiz_id = q.id AND qr.user_id = $1
       LEFT JOIN user_progress up ON up.chapter_id = c.id AND up.user_id = $1
       GROUP BY c.id, up.completed
       ORDER BY c.subject, c.level, c.name`,
      [userId]
    ),
    pool.query(
      `SELECT qr.attempt_id, e.id AS exam_id, e.title, e.subject, e.level, e.year,
              COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE qr.is_correct)::int AS correct,
              MAX(qr.created_at) AS created_at
       FROM quiz_results qr JOIN exams e ON e.id = qr.exam_id
       WHERE qr.user_id = $1
       GROUP BY qr.attempt_id, e.id
       ORDER BY MAX(qr.created_at) DESC
       LIMIT 10`,
      [userId]
    ),
    pool.query(
      `SELECT
        (SELECT COUNT(*)::int FROM exams) AS total_exams,
        (SELECT COUNT(*)::int FROM chapters) AS total_chapters`
    ),
    pool.query('SELECT COUNT(*)::int AS done FROM user_progress WHERE user_id = $1 AND completed = true', [userId]),
  ])

  const t = totalsRes.rows[0]
  const meta = examsCountRes.rows[0]

  const chapters = chapterRes.rows.map((c) => {
    const successRate = rate(c.answered, c.correct)
    let status = 'todo'
    if (c.answered > 0) status = successRate < 60 ? 'weak' : successRate >= 80 ? 'mastered' : 'ok'
    return { ...c, successRate, status }
  })

  return {
    totals: {
      answered: t.answered,
      correct: t.correct,
      attempts: t.attempts,
      examsAttempted: t.exams_attempted,
      totalExams: meta.total_exams,
      successRate: rate(t.answered, t.correct),
      overallProgress: meta.total_exams ? Math.round((t.exams_attempted / meta.total_exams) * 100) : 0,
      chaptersCompleted: progressRes.rows[0].done,
      totalChapters: meta.total_chapters,
    },
    bySubject: subjectRes.rows.map((s) => ({
      subject: s.subject,
      answered: s.answered,
      correct: s.correct,
      successRate: rate(s.answered, s.correct),
    })),
    chapters,
    weakChapters: chapters.filter((c) => c.status === 'weak'),
    recentAttempts: attemptsRes.rows.map((a) => ({
      attempt_id: a.attempt_id,
      exam_id: a.exam_id,
      title: a.title,
      subject: a.subject,
      level: a.level,
      year: a.year,
      total: a.total,
      correct: a.correct,
      score: rate(a.total, a.correct),
      created_at: a.created_at,
    })),
  }
}

// Statistiques de l'élève connecté.
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const stats = await buildStudentStats(req.user.id)
    res.json({ ...stats, user: req.user })
  } catch (err) {
    next(err)
  }
})

// Un enseignant consulte un élève précis.
router.get('/user/:userId', authenticate, requireRole('teacher'), async (req, res, next) => {
  try {
    const userId = parseId(req.params.userId)
    if (!userId) return res.status(400).json({ message: 'Identifiant invalide' })
    const userRes = await pool.query('SELECT id, name, email FROM users WHERE id = $1 AND role = $2', [userId, 'student'])
    if (!userRes.rows.length) return res.status(404).json({ message: 'Élève introuvable' })
    const stats = await buildStudentStats(userId)
    res.json({ ...stats, user: userRes.rows[0] })
  } catch (err) {
    next(err)
  }
})

// Statistiques globales pour les enseignants.
router.get('/teacher', authenticate, requireRole('teacher'), async (req, res, next) => {
  try {
    const [countsRes, avgRes, subjectRes, examRes, recentRes, studentsRes] = await Promise.all([
      pool.query(`
        SELECT
          (SELECT COUNT(*)::int FROM users WHERE role = 'student') AS student_count,
          (SELECT COUNT(*)::int FROM exams) AS exam_count,
          (SELECT COUNT(*)::int FROM quizzes) AS quiz_count,
          (SELECT COUNT(DISTINCT attempt_id)::int FROM quiz_results) AS attempt_count,
          (SELECT COUNT(*)::int FROM quiz_results) AS answer_count
      `),
      pool.query(`
        SELECT COALESCE(ROUND(AVG(score) * 100), 0)::int AS average_score
        FROM (
          SELECT attempt_id, AVG(CASE WHEN is_correct THEN 1.0 ELSE 0.0 END) AS score
          FROM quiz_results GROUP BY attempt_id
        ) t
      `),
      pool.query(`
        SELECT e.subject,
               COUNT(DISTINCT e.id)::int AS exams,
               (SELECT COUNT(*)::int FROM quizzes q2 JOIN exams e2 ON e2.id = q2.exam_id WHERE e2.subject = e.subject) AS quizzes,
               COUNT(DISTINCT qr.attempt_id)::int AS attempts,
               COUNT(qr.id)::int AS answered,
               COUNT(*) FILTER (WHERE qr.is_correct)::int AS correct
        FROM exams e
        LEFT JOIN quiz_results qr ON qr.exam_id = e.id
        GROUP BY e.subject
        ORDER BY e.subject
      `),
      pool.query(`
        SELECT e.id, e.title, e.subject, e.level, e.year,
               (SELECT COUNT(*)::int FROM quizzes q WHERE q.exam_id = e.id) AS quiz_count,
               COUNT(DISTINCT qr.attempt_id)::int AS attempts,
               COALESCE(ROUND(AVG(CASE WHEN qr.id IS NULL THEN NULL WHEN qr.is_correct THEN 100.0 ELSE 0.0 END)), 0)::int AS average_score
        FROM exams e
        LEFT JOIN quiz_results qr ON qr.exam_id = e.id
        GROUP BY e.id
        ORDER BY e.created_at DESC
        LIMIT 12
      `),
      pool.query(`
        SELECT qr.attempt_id, e.id AS exam_id, e.title, e.subject, e.level,
               u.id AS user_id, u.name AS student_name,
               COUNT(*)::int AS total,
               COUNT(*) FILTER (WHERE qr.is_correct)::int AS correct,
               MAX(qr.created_at) AS created_at
        FROM quiz_results qr
        JOIN exams e ON e.id = qr.exam_id
        JOIN users u ON u.id = qr.user_id
        GROUP BY qr.attempt_id, e.id, u.id
        ORDER BY MAX(qr.created_at) DESC
        LIMIT 12
      `),
      pool.query(`
        SELECT u.id, u.name, u.email,
               (SELECT COUNT(*)::int FROM quiz_results qr WHERE qr.user_id = u.id) AS answered,
               (SELECT COUNT(*)::int FROM quiz_results qr WHERE qr.user_id = u.id AND qr.is_correct) AS correct
        FROM users u WHERE u.role = 'student'
        ORDER BY answered DESC, u.name
        LIMIT 8
      `),
    ])

    const c = countsRes.rows[0]
    res.json({
      studentCount: c.student_count,
      examCount: c.exam_count,
      quizCount: c.quiz_count,
      attemptCount: c.attempt_count,
      answerCount: c.answer_count,
      averageScore: avgRes.rows[0].average_score,
      bySubject: subjectRes.rows.map((s) => ({
        subject: s.subject,
        exams: s.exams,
        quizzes: s.quizzes,
        attempts: s.attempts,
        answered: s.answered,
        correct: s.correct,
        successRate: rate(s.answered, s.correct),
      })),
      exams: examRes.rows,
      recentAttempts: recentRes.rows.map((r) => ({
        ...r,
        score: rate(r.total, r.correct),
      })),
      topStudents: studentsRes.rows.map((s) => ({
        ...s,
        successRate: rate(s.answered, s.correct),
      })),
    })
  } catch (err) {
    next(err)
  }
})

module.exports = router
