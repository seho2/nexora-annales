import { useEffect, useState } from 'react'
import Link from 'next/link'
import Protected from '../components/Protected'
import { statsAPI } from '../lib/api'

const STATUS = {
  weak: { label: 'À revoir', cls: 'badge-danger', icon: 'bi-exclamation-circle' },
  ok: { label: 'En progrès', cls: 'badge-warning', icon: 'bi-arrow-up-circle' },
  mastered: { label: 'Maîtrisé', cls: 'badge-success', icon: 'bi-check-circle' },
  todo: { label: 'Non testé', cls: '', icon: 'bi-dash-circle' },
}

export default function ProgressionPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [subject, setSubject] = useState('')

  useEffect(() => {
    statsAPI
      .getMine()
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const subjects = stats ? [...new Set(stats.chapters.map((c) => c.subject))].sort() : []
  const chapters = stats
    ? stats.chapters.filter((c) => !subject || c.subject === subject)
    : []
  const t = stats?.totals

  return (
    <Protected role="student">
      <section className="bg-soft py-10 border-b border-line">
        <div className="container-nexora">
          <span className="eyebrow">Suivi</span>
          <h1 className="text-3xl mb-1">Ma progression</h1>
          <p className="mb-0">Vos résultats et les chapitres sur lesquels concentrer vos révisions.</p>
        </div>
      </section>

      <section className="section-sm">
        <div className="container-nexora">
          {loading ? (
            <div className="text-center py-10">
              <i className="bi bi-arrow-repeat text-3xl text-primary-custom animate-spin inline-block"></i>
            </div>
          ) : !stats ? (
            <div className="alert-error">Impossible de charger vos statistiques.</div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="card-premium static">
                  <div className="text-sm text-slate mb-1">Taux de réussite global</div>
                  <div className="font-display text-3xl font-extrabold text-navy">{t.successRate}%</div>
                  <div className="progress-track mt-3">
                    <div className={`progress-fill ${t.successRate >= 80 ? 'success' : t.successRate < 60 ? 'warning' : ''}`} style={{ width: `${t.successRate}%` }}></div>
                  </div>
                </div>
                <div className="card-premium static">
                  <div className="text-sm text-slate mb-1">Questions répondues</div>
                  <div className="font-display text-3xl font-extrabold text-navy">{t.answered}</div>
                  <div className="text-xs text-slate-light mt-2">{t.correct} bonnes réponses</div>
                </div>
                <div className="card-premium static">
                  <div className="text-sm text-slate mb-1">Quiz réalisés</div>
                  <div className="font-display text-3xl font-extrabold text-navy">{t.attempts}</div>
                  <div className="text-xs text-slate-light mt-2">{t.examsAttempted} / {t.totalExams} sujets commencés</div>
                </div>
                <div className="card-premium static">
                  <div className="text-sm text-slate mb-1">Chapitres à revoir</div>
                  <div className="font-display text-3xl font-extrabold text-[#B42318]">{stats.weakChapters.length}</div>
                  <Link href="/annales" className="text-xs text-primary-custom font-semibold mt-2 inline-block">
                    S'entraîner <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
              </div>

              {stats.weakChapters.length > 0 && (
                <div className="card-premium static mb-8 border-l-4 !border-l-[#DC3545]">
                  <h2 className="text-xl mb-3">
                    <i className="bi bi-exclamation-triangle text-[#DC3545] me-1"></i> À travailler en priorité
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {stats.weakChapters.map((c) => (
                      <span key={c.id} className="badge-soft badge-danger">
                        {c.chapter} ({c.subject}) · {c.successRate}%
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <div className="card-premium static">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <h2 className="text-xl mb-0">Chapitres</h2>
                      <select className="form-control !w-auto !py-2" value={subject} onChange={(e) => setSubject(e.target.value)}>
                        <option value="">Toutes les matières</option>
                        {subjects.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    {chapters.length === 0 ? (
                      <p className="mb-0">Aucun chapitre d'entraînement n'est disponible pour le moment.</p>
                    ) : (
                      <div className="space-y-3">
                        {chapters.map((c) => {
                          const st = STATUS[c.status] || STATUS.todo
                          return (
                            <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl bg-soft">
                              <div className="flex-1 min-w-0">
                                <div className="font-semibold text-navy text-sm">{c.chapter}</div>
                                <div className="text-xs text-slate mb-2">{c.subject} · {c.level} · {c.total_questions} question{c.total_questions > 1 ? 's' : ''}</div>
                                <div className="progress-track !h-2">
                                  <div
                                    className={`progress-fill ${c.successRate >= 80 ? 'success' : c.answered > 0 && c.successRate < 60 ? 'warning' : ''}`}
                                    style={{ width: `${c.answered ? c.successRate : 0}%` }}
                                  ></div>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className={`badge-soft ${st.cls}`}>
                                  <i className={`bi ${st.icon}`}></i> {st.label}
                                </span>
                                <div className="text-xs text-slate mt-1">
                                  {c.answered ? `${c.correct}/${c.answered}` : '—'}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="card-premium static">
                    <h2 className="text-xl mb-4">Historique des quiz</h2>
                    {stats.recentAttempts.length === 0 ? (
                      <p className="text-sm mb-0">Aucun quiz réalisé pour l'instant.</p>
                    ) : (
                      <div className="space-y-3">
                        {stats.recentAttempts.map((a) => (
                          <Link key={a.attempt_id} href={`/annales/${a.exam_id}`} className="block p-3 rounded-xl bg-soft hover:bg-alt transition">
                            <div className="flex justify-between items-start gap-2">
                              <div className="min-w-0">
                                <div className="font-semibold text-navy text-sm">{a.title}</div>
                                <div className="text-xs text-slate">
                                  {a.correct}/{a.total} · {new Date(a.created_at).toLocaleDateString('fr-FR')}
                                </div>
                              </div>
                              <span className={`badge-soft ${a.score >= 80 ? 'badge-success' : a.score < 60 ? 'badge-danger' : 'badge-warning'}`}>
                                {a.score}%
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </Protected>
  )
}
