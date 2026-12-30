import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Layout from '../../components/Layout'
import { useAuth } from '../../context/AuthContext'
import { examAPI } from '../../lib/api'

export default function ExamDetailPage() {
  const router = useRouter()
  const { id } = router.query
  const { user } = useAuth()
  const [exam, setExam] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    setLoading(true)
    examAPI
      .getById(id)
      .then((res) => setExam(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Sujet introuvable'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <Layout>
        <div className="section text-center">
          <i className="bi bi-arrow-repeat text-3xl text-primary-custom animate-spin inline-block"></i>
        </div>
      </Layout>
    )
  }

  if (error || !exam) {
    return (
      <Layout>
        <div className="section container-nexora text-center">
          <h1 className="text-2xl mb-2">{error || 'Sujet introuvable'}</h1>
          <Link href="/annales" className="btn btn-primary mt-3">
            Retour aux annales
          </Link>
        </div>
      </Layout>
    )
  }

  const chapters = [...new Set((exam.quizzes || []).map((q) => q.chapter).filter(Boolean))]

  return (
    <Layout>
      <section className="bg-soft py-12 border-b border-line">
        <div className="container-nexora">
          <Link href="/annales" className="text-primary-custom font-semibold text-sm inline-flex items-center gap-1 mb-4">
            <i className="bi bi-arrow-left"></i> Toutes les annales
          </Link>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className={`badge-soft ${exam.level === 'BAC' ? 'badge-secondary' : ''}`}>
              <i className="bi bi-mortarboard"></i> {exam.level}
            </span>
            <span className="badge-soft badge-navy">{exam.subject}</span>
            <span className="badge-soft badge-success">{exam.year}</span>
          </div>
          <h1 className="text-3xl mb-2">{exam.title}</h1>
          {exam.description && <p className="section-subtitle mb-0">{exam.description}</p>}
        </div>
      </section>

      <section className="section">
        <div className="container-nexora">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="card-premium static">
                <h2 className="text-xl mb-4">Documents du sujet</h2>
                <div className="flex flex-wrap gap-3">
                  {exam.file_url ? (
                    <a href={exam.file_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                      <i className="bi bi-file-earmark-pdf"></i> Télécharger le sujet
                    </a>
                  ) : (
                    <span className="badge-soft">Sujet PDF non disponible</span>
                  )}
                  {exam.correction_url ? (
                    <a href={exam.correction_url} target="_blank" rel="noopener noreferrer" className="btn btn-light">
                      <i className="bi bi-check2-square"></i> Télécharger le corrigé
                    </a>
                  ) : (
                    <span className="badge-soft">Corrigé non disponible</span>
                  )}
                </div>
              </div>

              <div className="card-premium static">
                <h2 className="text-xl mb-1">Quiz d'entraînement</h2>
                <p className="text-sm mb-4">
                  {(exam.quizzes || []).length} question{(exam.quizzes || []).length > 1 ? 's' : ''} sur ce sujet.
                  Les corrections sont données à la fin.
                </p>
                {chapters.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-5">
                    {chapters.map((c) => (
                      <span key={c} className="badge-soft">
                        <i className="bi bi-bookmark"></i> {c}
                      </span>
                    ))}
                  </div>
                )}
                {(exam.quizzes || []).length > 0 ? (
                  user ? (
                    <Link href={`/quiz/${exam.id}`} className="btn btn-primary">
                      <i className="bi bi-lightning-charge"></i> Commencer le quiz
                    </Link>
                  ) : (
                    <div className="alert-error !mb-0">
                      <Link href="/login" className="font-semibold underline">Connectez-vous</Link> pour répondre au
                      quiz et enregistrer votre progression.
                    </div>
                  )
                ) : (
                  <p className="text-slate mb-0">Aucun quiz n'est encore disponible pour ce sujet.</p>
                )}
              </div>
            </div>

            <aside className="space-y-6">
              <div className="card-premium static">
                <h3 className="text-lg mb-3">Informations</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex justify-between">
                    <span className="text-slate">Niveau</span>
                    <strong className="text-navy">{exam.level}</strong>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-slate">Matière</span>
                    <strong className="text-navy">{exam.subject}</strong>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-slate">Année</span>
                    <strong className="text-navy">{exam.year}</strong>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-slate">Questions</span>
                    <strong className="text-navy">{(exam.quizzes || []).length}</strong>
                  </li>
                  {exam.author_name && (
                    <li className="flex justify-between">
                      <span className="text-slate">Publié par</span>
                      <strong className="text-navy">{exam.author_name}</strong>
                    </li>
                  )}
                </ul>
                {user?.role === 'teacher' && (
                  <Link href={`/enseignant/annales/${exam.id}`} className="btn btn-light btn-sm w-full mt-4">
                    <i className="bi bi-pencil"></i> Modifier ce sujet
                  </Link>
                )}
              </div>
              {user?.role !== 'teacher' && (
                <div className="card-premium static bg-soft-alt">
                  <i className="bi bi-lightbulb text-primary-custom text-2xl"></i>
                  <h3 className="text-lg mt-2 mb-1">Astuce</h3>
                  <p className="text-sm mb-0">
                    Après le quiz, consultez votre <Link href="/progression" className="text-primary-custom font-semibold">progression</Link> pour
                    voir les chapitres à retravailler.
                  </p>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </Layout>
  )
}
