import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Protected from '../../../components/Protected'
import { examAPI, quizAPI, chapterAPI } from '../../../lib/api'

const EMPTY_QUIZ = {
  id: null,
  question: '',
  options: ['', '', '', ''],
  correct_answer: '',
  chapter_id: '',
  explanation: '',
}

export default function ManageExamPage() {
  const router = useRouter()
  const { id } = router.query
  const [exam, setExam] = useState(null)
  const [quizzes, setQuizzes] = useState([])
  const [chapters, setChapters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [savingExam, setSavingExam] = useState(false)
  const [quizForm, setQuizForm] = useState(EMPTY_QUIZ)
  const [savingQuiz, setSavingQuiz] = useState(false)

  const load = useCallback(async () => {
    if (!id) return
    setLoading(true)
    try {
      const [examRes, quizRes] = await Promise.all([
        examAPI.getById(id),
        quizAPI.getFullByExam(id),
      ])
      const { quizzes: _ignored, ...examData } = examRes.data
      setExam(examData)
      setQuizzes(quizRes.data || [])
      const chapterRes = await chapterAPI.getAll({ subject: examData.subject, level: examData.level })
      setChapters(chapterRes.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger ce sujet')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const flash = (msg) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(''), 2500)
  }

  const setExamField = (key) => (e) => setExam((ex) => ({ ...ex, [key]: e.target.value }))

  const saveExam = async (e) => {
    e.preventDefault()
    setError('')
    setSavingExam(true)
    try {
      const res = await examAPI.update(id, {
        title: exam.title,
        subject: exam.subject,
        level: exam.level,
        year: Number(exam.year),
        file_url: exam.file_url || '',
        correction_url: exam.correction_url || '',
        description: exam.description || '',
      })
      setExam((ex) => ({ ...ex, ...res.data }))
      flash('Sujet mis à jour avec succès.')
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour')
    } finally {
      setSavingExam(false)
    }
  }

  const setQuizField = (key) => (e) => setQuizForm((f) => ({ ...f, [key]: e.target.value }))
  const setOption = (idx) => (e) =>
    setQuizForm((f) => {
      const options = [...f.options]
      const previous = options[idx]
      options[idx] = e.target.value
      const correct_answer = f.correct_answer === previous ? e.target.value : f.correct_answer
      return { ...f, options, correct_answer }
    })

  const addOption = () => setQuizForm((f) => (f.options.length < 6 ? { ...f, options: [...f.options, ''] } : f))
  const removeOption = (idx) =>
    setQuizForm((f) => {
      if (f.options.length <= 2) return f
      const options = f.options.filter((_, i) => i !== idx)
      return { ...f, options, correct_answer: options.includes(f.correct_answer) ? f.correct_answer : '' }
    })

  const saveQuiz = async (e) => {
    e.preventDefault()
    setError('')
    const options = quizForm.options.map((o) => o.trim()).filter(Boolean)
    if (options.length < 2) return setError('Ajoutez au moins 2 propositions')
    if (!options.includes(quizForm.correct_answer)) return setError('Choisissez la bonne réponse parmi les propositions')

    setSavingQuiz(true)
    try {
      const payload = {
        exam_id: Number(id),
        chapter_id: quizForm.chapter_id ? Number(quizForm.chapter_id) : null,
        question: quizForm.question,
        options,
        correct_answer: quizForm.correct_answer,
        explanation: quizForm.explanation,
      }
      if (quizForm.id) {
        await quizAPI.update(quizForm.id, payload)
        flash('Question mise à jour.')
      } else {
        await quizAPI.create(payload)
        flash('Question ajoutée.')
      }
      setQuizForm(EMPTY_QUIZ)
      const quizRes = await quizAPI.getFullByExam(id)
      setQuizzes(quizRes.data || [])
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement de la question")
    } finally {
      setSavingQuiz(false)
    }
  }

  const editQuiz = (q) => {
    setQuizForm({
      id: q.id,
      question: q.question,
      options: Array.isArray(q.options) ? q.options : ['', ''],
      correct_answer: q.correct_answer || '',
      chapter_id: q.chapter_id ? String(q.chapter_id) : '',
      explanation: q.explanation || '',
    })
    if (typeof window !== 'undefined') window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
  }

  const deleteQuiz = async (q) => {
    if (!window.confirm('Supprimer cette question ?')) return
    try {
      await quizAPI.delete(q.id)
      setQuizzes((list) => list.filter((x) => x.id !== q.id))
      if (quizForm.id === q.id) setQuizForm(EMPTY_QUIZ)
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la suppression')
    }
  }

  if (loading) {
    return (
      <Protected role="teacher">
        <div className="section text-center">
          <i className="bi bi-arrow-repeat text-3xl text-primary-custom animate-spin inline-block"></i>
        </div>
      </Protected>
    )
  }

  if (!exam) {
    return (
      <Protected role="teacher">
        <div className="section container-nexora text-center">
          <h1 className="text-2xl mb-3">{error || 'Sujet introuvable'}</h1>
          <Link href="/enseignant/annales" className="btn btn-primary">Retour aux sujets</Link>
        </div>
      </Protected>
    )
  }

  return (
    <Protected role="teacher">
      <section className="bg-soft py-10 border-b border-line">
        <div className="container-nexora">
          <Link href="/enseignant/annales" className="text-primary-custom font-semibold text-sm inline-flex items-center gap-1 mb-4">
            <i className="bi bi-arrow-left"></i> Tous les sujets
          </Link>
          <h1 className="text-3xl mb-1">Gérer le sujet</h1>
          <p className="mb-0">{exam.title}</p>
        </div>
      </section>

      <section className="section-sm">
        <div className="container-nexora space-y-8">
          {error && <div className="alert-error">{error}</div>}
          {success && <div className="alert-success">{success}</div>}

          <div className="card-premium static">
            <h2 className="text-xl mb-4">Informations du sujet</h2>
            <form onSubmit={saveExam} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="form-label">Titre</label>
                <input className="form-control" value={exam.title || ''} onChange={setExamField('title')} required minLength={3} />
              </div>
              <div>
                <label className="form-label">Matière</label>
                <input className="form-control" value={exam.subject || ''} onChange={setExamField('subject')} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Niveau</label>
                  <select className="form-control" value={exam.level || 'BEPC'} onChange={setExamField('level')}>
                    <option value="BEPC">BEPC</option>
                    <option value="BAC">BAC</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Année</label>
                  <input type="number" className="form-control" value={exam.year || ''} onChange={setExamField('year')} required min={1990} max={2100} />
                </div>
              </div>
              <div>
                <label className="form-label">Lien du sujet (PDF)</label>
                <input type="url" className="form-control" value={exam.file_url || ''} onChange={setExamField('file_url')} placeholder="https://..." />
              </div>
              <div>
                <label className="form-label">Lien du corrigé (PDF)</label>
                <input type="url" className="form-control" value={exam.correction_url || ''} onChange={setExamField('correction_url')} placeholder="https://..." />
              </div>
              <div className="md:col-span-2">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={3} value={exam.description || ''} onChange={setExamField('description')} />
              </div>
              <div className="md:col-span-2 flex flex-wrap gap-3">
                <button type="submit" className="btn btn-primary" disabled={savingExam}>
                  {savingExam ? 'Enregistrement...' : 'Enregistrer les modifications'}
                </button>
                <Link href={`/annales/${exam.id}`} className="btn btn-light">
                  <i className="bi bi-eye"></i> Voir la page élève
                </Link>
              </div>
            </form>
          </div>

          <div className="card-premium static">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl mb-0">Questions du quiz ({quizzes.length})</h2>
            </div>
            {quizzes.length === 0 ? (
              <p className="mb-0">Aucune question pour ce sujet. Ajoutez-en ci-dessous.</p>
            ) : (
              <div className="space-y-3">
                {quizzes.map((q, idx) => (
                  <div key={q.id} className="p-4 rounded-xl border border-line bg-soft">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-navy mb-1">
                          {idx + 1}. {q.question}
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {(q.options || []).map((o) => (
                            <span key={o} className={`badge-soft ${o === q.correct_answer ? 'badge-success' : ''}`}>
                              {o === q.correct_answer && <i className="bi bi-check-lg"></i>}
                              {o}
                            </span>
                          ))}
                        </div>
                        <div className="text-xs text-slate">
                          {q.chapter ? <>Chapitre : <strong className="text-navy">{q.chapter}</strong></> : 'Sans chapitre'}
                          {q.explanation && <> · Explication : {q.explanation}</>}
                        </div>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button onClick={() => editQuiz(q)} className="btn btn-light btn-sm">
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button onClick={() => deleteQuiz(q)} className="btn btn-danger btn-sm">
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-premium static">
            <h2 className="text-xl mb-4">
              {quizForm.id ? 'Modifier la question' : 'Ajouter une question'}
            </h2>
            <form onSubmit={saveQuiz} className="space-y-4">
              <div>
                <label className="form-label">Question</label>
                <textarea className="form-control" rows={2} value={quizForm.question} onChange={setQuizField('question')} required minLength={3} placeholder="Énoncé de la question" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="form-label !mb-0">Propositions (2 à 6)</label>
                  <button type="button" onClick={addOption} className="btn btn-light btn-sm" disabled={quizForm.options.length >= 6}>
                    <i className="bi bi-plus-lg"></i> Propositions
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {quizForm.options.map((opt, i) => (
                    <div key={i} className="flex gap-2">
                      <input
                        className="form-control"
                        value={opt}
                        onChange={setOption(i)}
                        placeholder={`Proposition ${i + 1}`}
                        required={i < 2}
                      />
                      {quizForm.options.length > 2 && (
                        <button type="button" onClick={() => removeOption(i)} className="btn btn-light btn-sm !px-3" title="Retirer">
                          <i className="bi bi-x-lg"></i>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Bonne réponse</label>
                  <select className="form-control" value={quizForm.correct_answer} onChange={setQuizField('correct_answer')} required>
                    <option value="">Sélectionner...</option>
                    {quizForm.options.filter((o) => o.trim()).map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">Chapitre associé</label>
                  <select className="form-control" value={quizForm.chapter_id} onChange={setQuizField('chapter_id')}>
                    <option value="">Aucun chapitre</option>
                    {chapters.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="form-label">Explication (affichée après correction)</label>
                <textarea className="form-control" rows={2} value={quizForm.explanation} onChange={setQuizField('explanation')} placeholder="Pourquoi cette réponse est correcte..." />
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="submit" className="btn btn-primary" disabled={savingQuiz}>
                  {savingQuiz ? 'Enregistrement...' : quizForm.id ? 'Mettre à jour la question' : 'Ajouter la question'}
                </button>
                {quizForm.id && (
                  <button type="button" onClick={() => setQuizForm(EMPTY_QUIZ)} className="btn btn-light">
                    Annuler
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>
    </Protected>
  )
}
