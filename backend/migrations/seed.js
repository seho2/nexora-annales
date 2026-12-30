require('dotenv').config()
const bcrypt = require('bcryptjs')
const pool = require('../src/services/db')

const CHAPTERS = [
  ['Mathématiques', 'BEPC', 'Nombres et calculs'],
  ['Mathématiques', 'BEPC', 'Équations et inéquations'],
  ['Mathématiques', 'BEPC', 'Géométrie plane'],
  ['Mathématiques', 'BAC', 'Fonctions et limites'],
  ['Mathématiques', 'BAC', 'Suites numériques'],
  ['Mathématiques', 'BAC', 'Probabilités'],
  ['Français', 'BEPC', 'Compréhension de texte'],
  ['Français', 'BEPC', 'Grammaire et conjugaison'],
  ['Français', 'BAC', 'Dissertation littéraire'],
  ['Français', 'BAC', 'Commentaire composé'],
  ['SVT', 'BEPC', 'Biologie humaine'],
  ['SVT', 'BAC', 'Génétique'],
  ['Physique-Chimie', 'BEPC', 'Électricité'],
  ['Physique-Chimie', 'BAC', 'Mécanique'],
  ['Histoire-Géographie', 'BEPC', 'Histoire de la Côte d\'Ivoire'],
  ['Histoire-Géographie', 'BAC', 'Géographie économique'],
  ['Anglais', 'BEPC', 'Grammar and vocabulary'],
  ['Anglais', 'BAC', 'Reading comprehension'],
  ['Philosophie', 'BAC', 'La conscience'],
]

const EXAMS = [
  {
    title: 'BEPC Mathématiques 2024 - Sujet complet',
    subject: 'Mathématiques',
    level: 'BEPC',
    year: 2024,
    description: 'Épreuve de mathématiques du BEPC 2024 avec exercices de calcul, équations et géométrie.',
    quizzes: [
      {
        chapter: 'Équations et inéquations',
        question: 'Quelle est la solution de l\'équation 2x + 6 = 14 ?',
        options: ['x = 2', 'x = 4', 'x = 8', 'x = 10'],
        correct_answer: 'x = 4',
        explanation: '2x = 14 - 6 = 8 donc x = 4.',
      },
      {
        chapter: 'Nombres et calculs',
        question: 'Quel est le PGCD de 18 et 24 ?',
        options: ['2', '3', '6', '12'],
        correct_answer: '6',
        explanation: 'Les diviseurs communs de 18 et 24 sont 1, 2, 3 et 6. Le plus grand est 6.',
      },
      {
        chapter: 'Géométrie plane',
        question: 'Dans un triangle rectangle, la somme des angles aigus vaut :',
        options: ['45°', '90°', '180°', '360°'],
        correct_answer: '90°',
        explanation: 'La somme des angles d\'un triangle vaut 180° et l\'angle droit vaut 90°, donc les deux autres totalisent 90°.',
      },
    ],
  },
  {
    title: 'BAC Mathématiques Série D 2023',
    subject: 'Mathématiques',
    level: 'BAC',
    year: 2023,
    description: 'Sujet du BAC série D 2023 : études de fonctions, suites et probabilités.',
    quizzes: [
      {
        chapter: 'Fonctions et limites',
        question: 'Quelle est la limite de (2x + 1)/(x - 3) quand x tend vers +∞ ?',
        options: ['0', '1', '2', '3'],
        correct_answer: '2',
        explanation: 'On divise numérateur et dénominateur par x : la limite est 2/1 = 2.',
      },
      {
        chapter: 'Suites numériques',
        question: 'La suite u(n) = 3 x 2^n est une suite :',
        options: ['Arithmétique de raison 2', 'Géométrique de raison 2', 'Constante', 'Ni arithmétique ni géométrique'],
        correct_answer: 'Géométrique de raison 2',
        explanation: 'On multiplie chaque terme par 2 pour passer au suivant.',
      },
      {
        chapter: 'Probabilités',
        question: 'On lance un dé équilibré à 6 faces. Quelle est la probabilité d\'obtenir un nombre pair ?',
        options: ['1/6', '1/3', '1/2', '2/3'],
        correct_answer: '1/2',
        explanation: 'Il y a 3 faces paires (2, 4, 6) sur 6, soit 3/6 = 1/2.',
      },
    ],
  },
  {
    title: 'BEPC Français 2024 - Sujet complet',
    subject: 'Français',
    level: 'BEPC',
    year: 2024,
    description: 'Texte de compréhension, grammaire et conjugaison du BEPC 2024.',
    quizzes: [
      {
        chapter: 'Grammaire et conjugaison',
        question: 'Quel est le temps du verbe dans « Il partit très tôt » ?',
        options: ['Passé composé', 'Imparfait', 'Passé simple', 'Futur simple'],
        correct_answer: 'Passé simple',
        explanation: '« Partit » est le passé simple du verbe partir à la 3e personne du singulier.',
      },
      {
        chapter: 'Compréhension de texte',
        question: 'L\'idée principale d\'un texte se trouve généralement :',
        options: ['Dans le dernier mot', 'Dans le titre et le premier paragraphe', 'Dans les notes de bas de page', 'Uniquement dans les dialogues'],
        correct_answer: 'Dans le titre et le premier paragraphe',
        explanation: 'Le titre et l\'introduction présentent le thème et la thèse de l\'auteur.',
      },
    ],
  },
  {
    title: 'BAC Français 2023 - Sujet complet',
    subject: 'Français',
    level: 'BAC',
    year: 2023,
    description: 'Dissertation et commentaire composé au programme du BAC 2023.',
    quizzes: [
      {
        chapter: 'Dissertation littéraire',
        question: 'Dans une dissertation, la partie qui réfute une opinion contraire s\'appelle :',
        options: ['La thèse', 'L\'antithèse', 'La synthèse', 'L\'introduction'],
        correct_answer: 'L\'antithèse',
        explanation: 'La thèse soutient une idée, l\'antithèse la discute, la synthèse dépasse l\'opposition.',
      },
    ],
  },
  {
    title: 'BEPC SVT 2024 - Sujet complet',
    subject: 'SVT',
    level: 'BEPC',
    year: 2024,
    description: 'Épreuve de sciences de la vie et de la terre du BEPC 2024.',
    quizzes: [
      {
        chapter: 'Biologie humaine',
        question: 'Quel organe pompe le sang dans tout le corps ?',
        options: ['Le foie', 'Le cœur', 'Les poumons', 'L\'estomac'],
        correct_answer: 'Le cœur',
        explanation: 'Le cœur est la pompe du système circulatoire.',
      },
    ],
  },
  {
    title: 'BAC Physique-Chimie Série C 2024',
    subject: 'Physique-Chimie',
    level: 'BAC',
    year: 2024,
    description: 'Mécanique, électricité et chimie organique au programme du BAC série C.',
    quizzes: [
      {
        chapter: 'Mécanique',
        question: 'L\'unité de l\'intensité du courant électrique est :',
        options: ['Le volt', 'L\'ohm', 'L\'ampère', 'Le watt'],
        correct_answer: 'L\'ampère',
        explanation: 'L\'intensité se mesure en ampères (A).',
      },
    ],
  },
]

async function seed() {
  const teacherPass = await bcrypt.hash('Teacher@1234', 12)
  const studentPass = await bcrypt.hash('Student@1234', 12)

  const teacher = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ('M. Kouassi (Enseignant)', 'teacher@nexora.app', $1, 'teacher')
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    [teacherPass]
  )
  await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ('Aïcha Traoré (Élève)', 'student@nexora.app', $1, 'student')
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name`,
    [studentPass]
  )
  const teacherId = teacher.rows[0].id

  const chapterIds = {}
  for (const [subject, level, name] of CHAPTERS) {
    const r = await pool.query(
      `INSERT INTO chapters (subject, level, name) VALUES ($1, $2, $3)
       ON CONFLICT (subject, level, name) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [subject, level, name]
    )
    chapterIds[`${subject}|${level}|${name}`] = r.rows[0].id
  }

  for (const exam of EXAMS) {
    const existing = await pool.query(
      `SELECT id FROM exams WHERE title = $1 AND subject = $2 AND level = $3 AND year = $4`,
      [exam.title, exam.subject, exam.level, exam.year]
    )
    let examId
    if (existing.rows.length) {
      examId = existing.rows[0].id
    } else {
      const r = await pool.query(
        `INSERT INTO exams (title, subject, level, year, file_url, correction_url, description, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [
          exam.title,
          exam.subject,
          exam.level,
          exam.year,
          'https://www.education.gouv.ci/',
          'https://www.education.gouv.ci/',
          exam.description,
          teacherId,
        ]
      )
      examId = r.rows[0].id
    }

    for (const q of exam.quizzes) {
      const qExists = await pool.query(
        'SELECT id FROM quizzes WHERE exam_id = $1 AND question = $2',
        [examId, q.question]
      )
      if (qExists.rows.length) continue
      const chapterId = chapterIds[`${exam.subject}|${exam.level}|${q.chapter}`] || null
      await pool.query(
        `INSERT INTO quizzes (exam_id, chapter_id, question, options, correct_answer, explanation, created_by)
         VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7)`,
        [examId, chapterId, q.question, JSON.stringify(q.options), q.correct_answer, q.explanation, teacherId]
      )
    }
  }

  console.log('Données de démonstration prêtes.')
  console.log('Enseignant : teacher@nexora.app / Teacher@1234')
  console.log('Élève      : student@nexora.app / Student@1234')
}

seed()
  .then(() => pool.end())
  .catch((err) => {
    console.error('Erreur de seed :', err.message)
    pool.end().finally(() => process.exit(1))
  })
