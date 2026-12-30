const base = process.env.API_URL || 'http://localhost:5055/api'
const j = (r) => r.json().then((b) => ({ status: r.status, body: b }))

;(async () => {
  console.log('health', await j(await fetch(base + '/health')))
  const login = await j(
    await fetch(base + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@nexora.app', password: 'Student@1234' }),
    })
  )
  console.log('login', login.status, login.body.user)
  const token = login.body.token
  const H = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }
  const exams = await j(await fetch(base + '/exams'))
  console.log('exams', exams.status, exams.body.length, exams.body[0].title, 'quiz_count', exams.body[0].quiz_count)
  const examId = exams.body[0].id
  const exam = await j(await fetch(base + '/exams/' + examId))
  console.log('exam detail', exam.status, 'quizzes', exam.body.quizzes.length, 'leaks answer?', JSON.stringify(exam.body.quizzes).includes('correct_answer'))
  const quizzes = exam.body.quizzes
  const answers = quizzes.map((q, i) => ({ quiz_id: q.id, answer: q.options[i % q.options.length] }))
  const submit = await j(
    await fetch(base + '/quizzes/submit', { method: 'POST', headers: H, body: JSON.stringify({ exam_id: examId, answers }) })
  )
  console.log('submit', submit.status, { score: submit.body.score, total: submit.body.total, correct: submit.body.correct })
  console.log(
    'submit unauth (expect 401)',
    (await fetch(base + '/quizzes/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ exam_id: examId, answers }) })).status
  )
  const stats = await j(await fetch(base + '/stats/me', { headers: H }))
  console.log('stats/me', stats.status, stats.body.totals, 'weak', stats.body.weakChapters.length, 'chapters', stats.body.chapters.length)
  console.log(
    'student create exam (expect 403)',
    (await fetch(base + '/exams', { method: 'POST', headers: H, body: JSON.stringify({ title: 'Hack', subject: 'Maths', level: 'BAC', year: 2025 }) })).status
  )
  console.log('teacher stats as student (expect 403)', (await fetch(base + '/stats/teacher', { headers: H })).status)
  const tLogin = await j(
    await fetch(base + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'teacher@nexora.app', password: 'Teacher@1234' }),
    })
  )
  const TH = { Authorization: 'Bearer ' + tLogin.body.token, 'Content-Type': 'application/json' }
  const ts = await j(await fetch(base + '/stats/teacher', { headers: TH }))
  console.log('teacher stats', ts.status, { students: ts.body.studentCount, exams: ts.body.examCount, quizzes: ts.body.quizCount, avg: ts.body.averageScore }, 'recent', ts.body.recentAttempts.length)
  const students = await j(await fetch(base + '/users', { headers: TH }))
  console.log('students', students.status, students.body.map((s) => ({ name: s.name, rate: s.successRate })))
  const chapters = await j(await fetch(base + '/chapters'))
  console.log('chapters', chapters.status, chapters.body.length)
  const full = await j(await fetch(base + '/quizzes/full?examId=' + examId, { headers: TH }))
  console.log('full quizzes', full.status, 'has answers', !!full.body[0].correct_answer)
  console.log(
    'bad register short pw (expect 400)',
    (await fetch(base + '/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'X', email: 'x@y.fr', password: '123' }) })).status
  )
  console.log(
    'teacher code wrong (expect 403)',
    (await fetch(base + '/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Test Teacher', email: 't' + Date.now() + '@y.fr', password: 'Password123', role: 'teacher', teacherCode: 'WRONG' }) })).status
  )
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
