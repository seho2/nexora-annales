import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Protected from '../../components/Protected'
import { examAPI, quizAPI } from '../../lib/api'

export default function QuizPage() {
  const router = useRouter()
  const { examId } = router.query
  const [exam, setExam] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!examId) return
    examAPI
      .getById(examId)
      .then((res) => setExam(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Sujet introuvable'))
      .finally(() => setLoading(false))
  }, [examId])

  const quizzes = exam?.quizzes || []
  const current = quizzes[index]

  const choose = (option) => setAnswers((a) => ({ ...a, [current.id]: option }))

  const finish = async () => {
    setSubmitting(true)
    setError('')
    try {
      const payload = {
        exam_id: Number(examId),
        answers: quizzes
          .filter((q) => answers[q.id] !== undefined)
          .map((q) => ({ quiz_id: q.id, answer: answers[q.id] })),
      }
      const res = await quizAPI.submit(payload)
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible d\'envoyer les réponses')
    } finally {
      setSubmitting(false)
    }
  }

  const replay = () => {
    setAnswers({})
    setIndex(0)
    setResult(null)
    setError('')
  }

  if (loading) {
    return (
      <Protected>
        <div className="section text-center">
          <i className="bi bi-arrow-repeat text-3xl text-primary-custom animate-spin inline-block"></i>
        </div>
      </Protected>
    )
  }

  if (!exam || quizzes.length === 0) {
    return (
      <Protected>
        <div className="section container-nexora text-center">
          <h1 className="text-2xl mb-2">{error || 'Aucun quiz disponible pour ce sujet'}</h1>
          <Link href="/annales" className="btn btn-primary mt-3">Retour aux annales</Link>
        </div>
      </Protected>
    )
  }

  const answeredCount = Object.keys(answers).length

  return (
    <Protected>
      <section className="section bg-soft min-h-[70vh]">
        <div className="container-nexora max-w-3xl">
          <Link href={`/annales/${exam.id}`} className="text-primary-custom font-semibold text-sm inline-flex items-center gap-1 mb-5">
            <i className="bi bi-arrow-left"></i> Retour au sujet
          </Link>

          <div className="card-premium static">
            <span className="eyebrow">Quiz d'entraînement</span>
            <h1 className="text-2xl mb-1">{exam.title}</h1>
            <p className="text-sm text-slate mb-6">{exam.subject} · {exam.level} · {exam.year}</p>

            {error && <div className="alert-error">{error}</div>}

            {result ? (
              <div className="fade-in">
                <div className="text-center py-6 border-y border-line mb-6">
                  <div className="text-sm text-slate mb-1">Votre résultat</div>
                  <div className="font-display text-5xl font-extrabold text-navy mb-2">{result.percentage}%</div>
                  <div className="badge-soft badge-success inline-flex">
                    {result.correct} / {result.total} bonnes réponses
                  </div>
                </div>

                <h2 className="text-lg mb-4">Correction détaillée</h2>
                <div className="space-y-3 mb-6">
                  {result.results.map((r, i) => {
                    const quiz = quizzes.find((q) => q.id === r.quiz_id)
                    return (
                      <div key={r.quiz_id} className={`p-4 rounded-xl border ${r.is_correct ? 'bg-[#E7F9F0] border-[#ABEFC6]' : 'bg-[#FEF0F0] border-[#FECDCA]'}`}>
                        <div className="flex items-start gap-2 mb-2">
                          <i className={`bi ${r.is_correct ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-[#DC3545]'} mt-0.5`}></i>
                          <div className="font-semibold text-navy text-sm">
                            {i + 1}. {quiz?.question}
                          </div>
                        </div>
                        <div className="text-sm text-slate ml-6">
                          <div>Votre réponse : <strong className="text-navy">{r.selected_answer ?? 'Aucune'}</strong></div>
                          {!r.is_correct && (
                            <div>Bonne réponse : <strong className="text-navy">{r.correct_answer}</strong></div>
                          )}
                          {r.explanation && <div className="mt-1"><i className="bi bi-info-circle me-1"></i>{r.explanation}</div>}
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="flex flex-wrap gap-3">
                  <button onClick={replay} className="btn btn-primary">
                    <i className="bi bi-arrow-repeat"></i> Rejouer
                  </button>
                  <Link href="/progression" className="btn btn-light">
                    Voir ma progression
                  </Link>
                  <Link href="/annales" className="btn btn-light">
                    Autres annales
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-slate mb-2">
                    <span>Question {index + 1} sur {quizzes.length}</span>
                    <span>{answeredCount} répondue{answeredCount > 0 ? 's' : ''}</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${((index + 1) / quizzes.length) * 100}%` }}></div>
                  </div>
                </div>

                {current && (
                  <div className="fade-in" key={current.id}>
                    {current.chapter && (
                      <span className="badge-soft mb-3">
                        <i className="bi bi-bookmark"></i> {current.chapter}
                      </span>
                    )}
                    <h2 className="text-xl mb-5 mt-2">{current.question}</h2>
                    <div className="space-y-3">
                      {(current.options || []).map((opt) => {
                        const selected = answers[current.id] === opt
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => choose(opt)}
                            className={`w-full text-left flex items-center gap-3 p-4 rounded-xl border-2 transition ${
                              selected
                                ? 'border-primary bg-alt text-navy'
                                : 'border-line bg-white hover:border-primary/40'
                            }`}
                          >
                            <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selected ? 'border-primary' : 'border-slate-light'}`}>
                              {selected && <span className="w-2.5 h-2.5 rounded-full bg-primary"></span>}
                            </span>
                            <span className="text-sm font-medium">{opt}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div className="flex justify-between gap-3 mt-8">
                  <button
                    onClick={() => setIndex((i) => Math.max(0, i - 1))}
                    className="btn btn-light"
                    disabled={index === 0}
                  >
                    <i className="bi bi-arrow-left"></i> Précédent
                  </button>
                  {index < quizzes.length - 1 ? (
                    <button onClick={() => setIndex((i) => i + 1)} className="btn btn-primary">
                      Suivant <i className="bi bi-arrow-right"></i>
                    </button>
                  ) : (
                    <button onClick={finish} className="btn btn-primary" disabled={submitting || answeredCount === 0}>
                      {submitting ? 'Correction...' : 'Terminer et corriger'}
                    </button>
                  )}
                </div>
                {index === quizzes.length - 1 && answeredCount < quizzes.length && (
                  <p className="text-xs text-slate-light mt-3 mb-0">
                    Les questions sans réponse seront comptées comme fausses.
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </Protected>
  )
}
