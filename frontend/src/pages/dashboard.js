import { useEffect, useState } from 'react'
import Link from 'next/link'
import Protected from '../components/Protected'
import ExamCard from '../components/ExamCard'
import { useAuth } from '../context/AuthContext'
import { examAPI, statsAPI } from '../lib/api'

export default function StudentDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([statsAPI.getMine(), examAPI.getAll()])
      .then(([s, e]) => {
        setStats(s.data)
        setExams((e.data || []).slice(0, 3))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const t = stats?.totals

  return (
    <Protected role="student">
      <section className="bg-soft py-10 border-b border-line">
        <div className="container-nexora">
          <span className="eyebrow">Espace élève</span>
          <h1 className="text-3xl mb-1">Bonjour, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="mb-0">Voici l'état de votre préparation au {stats?.totals ? 'BEPC et au BAC' : 'BEPC et au BAC'}.</p>
        </div>
      </section>

      <section className="section-sm">
        <div className="container-nexora">
          {loading ? (
            <div className="text-center py-10">
              <i className="bi bi-arrow-repeat text-3xl text-primary-custom animate-spin inline-block"></i>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="card-premium static">
                  <div className="icon-box icon-box-primary mb-3"><i className="bi bi-graph-up-arrow"></i></div>
                  <div className="font-display text-3xl font-extrabold text-navy">{t?.overallProgress ?? 0}%</div>
                  <div className="text-sm text-slate">Sujets commencés</div>
                </div>
                <div className="card-premium static">
                  <div className="icon-box icon-box-success mb-3"><i className="bi bi-check2-circle"></i></div>
                  <div className="font-display text-3xl font-extrabold text-navy">{t?.successRate ?? 0}%</div>
                  <div className="text-sm text-slate">Taux de réussite</div>
                </div>
                <div className="card-premium static">
                  <div className="icon-box icon-box-secondary mb-3"><i className="bi bi-lightning-charge"></i></div>
                  <div className="font-display text-3xl font-extrabold text-navy">{t?.attempts ?? 0}</div>
                  <div className="text-sm text-slate">Quiz réalisés</div>
                </div>
                <div className="card-premium static">
                  <div className="icon-box icon-box-primary mb-3"><i className="bi bi-patch-question"></i></div>
                  <div className="font-display text-3xl font-extrabold text-navy">{t?.answered ?? 0}</div>
                  <div className="text-sm text-slate">Questions répondues</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
                <div className="lg:col-span-2 space-y-6">
                  <div className="card-premium static">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl mb-0">Chapitres à travailler</h2>
                      <Link href="/progression" className="card-link-arrow">
                        Détails <i className="bi bi-arrow-right"></i>
                      </Link>
                    </div>
                    {stats?.weakChapters?.length ? (
                      <div className="space-y-3">
                        {stats.weakChapters.slice(0, 5).map((c) => (
                          <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl bg-soft">
                            <div className="icon-box icon-box-secondary !w-10 !h-10 !text-base !rounded-lg">
                              <i className="bi bi-exclamation-triangle"></i>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-navy text-sm truncate">{c.chapter}</div>
                              <div className="text-xs text-slate">{c.subject} · {c.level}</div>
                            </div>
                            <span className="badge-soft badge-warning">{c.successRate}%</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-6">
                        <i className="bi bi-emoji-smile text-3xl text-slate-light"></i>
                        <p className="mb-0 mt-2">
                          {t?.answered ? 'Aucun chapitre faible pour le moment. Continuez ainsi !' : 'Faites un premier quiz pour identifier vos points forts et vos lacunes.'}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="card-premium static">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl mb-0">Résultats par matière</h2>
                    </div>
                    {stats?.bySubject?.length ? (
                      <div className="space-y-4">
                        {stats.bySubject.map((s) => (
                          <div key={s.subject}>
                            <div className="flex justify-between text-sm mb-1.5">
                              <span className="font-semibold text-navy">{s.subject}</span>
                              <span className="text-slate">{s.successRate}% ({s.correct}/{s.answered})</span>
                            </div>
                            <div className="progress-track">
                              <div
                                className={`progress-fill ${s.successRate >= 80 ? 'success' : s.successRate < 60 ? 'warning' : ''}`}
                                style={{ width: `${s.successRate}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mb-0">Vous n'avez pas encore de résultats. Choisissez un sujet pour commencer.</p>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="card-premium static bg-gradient-dark !border-0">
                    <h2 className="text-lg !text-white mb-2">Continuer à réviser</h2>
                    <p className="text-white/70 text-sm mb-4">
                      Parcourez les annales ou retentez un quiz pour améliorer votre score.
                    </p>
                    <Link href="/annales" className="btn btn-primary w-full">
                      Voir les annales <i className="bi bi-arrow-right"></i>
                    </Link>
                  </div>

                  <div className="card-premium static">
                    <h2 className="text-lg mb-3">Derniers quiz</h2>
                    {stats?.recentAttempts?.length ? (
                      <div className="space-y-3">
                        {stats.recentAttempts.slice(0, 5).map((a) => (
                          <Link key={a.attempt_id} href={`/annales/${a.exam_id}`} className="block p-3 rounded-xl bg-soft hover:bg-alt transition">
                            <div className="flex justify-between items-start gap-2">
                              <div className="min-w-0">
                                <div className="font-semibold text-navy text-sm truncate">{a.title}</div>
                                <div className="text-xs text-slate">{a.subject} · {a.year}</div>
                              </div>
                              <span className={`badge-soft ${a.score >= 80 ? 'badge-success' : a.score < 60 ? 'badge-danger' : 'badge-warning'}`}>
                                {a.score}%
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm mb-0">Aucun quiz réalisé pour l'instant.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl mb-0">Sujets récents</h2>
                <Link href="/annales" className="card-link-arrow">
                  Toutes les annales <i className="bi bi-arrow-right"></i>
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {exams.map((exam) => (
                  <ExamCard key={exam.id} exam={exam} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </Protected>
  )
}
