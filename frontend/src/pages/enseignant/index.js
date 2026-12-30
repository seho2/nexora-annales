import { useEffect, useState } from 'react'
import Link from 'next/link'
import Protected from '../../components/Protected'
import { useAuth } from '../../context/AuthContext'
import { statsAPI } from '../../lib/api'

export default function TeacherDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    statsAPI
      .getTeacher()
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <Protected role="teacher">
      <section className="bg-soft py-10 border-b border-line">
        <div className="container-nexora flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Espace enseignant</span>
            <h1 className="text-3xl mb-1">Tableau de bord</h1>
            <p className="mb-0">Bonjour {user?.name}, suivez l'activité de vos élèves.</p>
          </div>
          <div className="flex gap-2">
            <Link href="/enseignant/annales" className="btn btn-primary btn-sm">
              <i className="bi bi-plus-lg"></i> Gérer les sujets
            </Link>
            <Link href="/enseignant/eleves" className="btn btn-light btn-sm">
              <i className="bi bi-people"></i> Élèves
            </Link>
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container-nexora">
          {loading ? (
            <div className="text-center py-10">
              <i className="bi bi-arrow-repeat text-3xl text-primary-custom animate-spin inline-block"></i>
            </div>
          ) : !stats ? (
            <div className="alert-error">Impossible de charger les statistiques.</div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                <div className="card-premium static">
                  <div className="icon-box icon-box-primary mb-3"><i className="bi bi-people"></i></div>
                  <div className="font-display text-3xl font-extrabold text-navy">{stats.studentCount}</div>
                  <div className="text-sm text-slate">Élèves inscrits</div>
                </div>
                <div className="card-premium static">
                  <div className="icon-box icon-box-secondary mb-3"><i className="bi bi-journal-bookmark"></i></div>
                  <div className="font-display text-3xl font-extrabold text-navy">{stats.examCount}</div>
                  <div className="text-sm text-slate">Sujets publiés</div>
                </div>
                <div className="card-premium static">
                  <div className="icon-box icon-box-success mb-3"><i className="bi bi-patch-question"></i></div>
                  <div className="font-display text-3xl font-extrabold text-navy">{stats.quizCount}</div>
                  <div className="text-sm text-slate">Questions de quiz</div>
                </div>
                <div className="card-premium static">
                  <div className="icon-box icon-box-primary mb-3"><i className="bi bi-lightning-charge"></i></div>
                  <div className="font-display text-3xl font-extrabold text-navy">{stats.attemptCount}</div>
                  <div className="text-sm text-slate">Quiz passés</div>
                </div>
                <div className="card-premium static">
                  <div className="icon-box icon-box-success mb-3"><i className="bi bi-graph-up-arrow"></i></div>
                  <div className="font-display text-3xl font-extrabold text-navy">{stats.averageScore}%</div>
                  <div className="text-sm text-slate">Score moyen</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="card-premium static">
                  <h2 className="text-xl mb-4">Résultats par matière</h2>
                  {stats.bySubject.length === 0 ? (
                    <p className="mb-0">Aucune donnée pour le moment.</p>
                  ) : (
                    <div className="table-wrap">
                      <table className="table-nexora">
                        <thead>
                          <tr>
                            <th>Matière</th>
                            <th>Cours</th>
                            <th>Quiz</th>
                            <th>Réussite</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.bySubject.map((s) => (
                            <tr key={s.subject}>
                              <td className="font-semibold">{s.subject}</td>
                              <td>{s.exams}</td>
                              <td>{s.quizzes}</td>
                              <td>
                                {s.answered ? (
                                  <span className={`badge-soft ${s.successRate >= 80 ? 'badge-success' : s.successRate < 60 ? 'badge-danger' : 'badge-warning'}`}>
                                    {s.successRate}% ({s.correct}/{s.answered})
                                  </span>
                                ) : (
                                  <span className="text-slate-light text-xs">—</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="card-premium static">
                  <h2 className="text-xl mb-4">Sujets les plus travaillés</h2>
                  {stats.exams.length === 0 ? (
                    <p className="mb-0">Aucun sujet publié.</p>
                  ) : (
                    <div className="table-wrap">
                      <table className="table-nexora">
                        <thead>
                          <tr>
                            <th>Sujet</th>
                            <th>Quiz</th>
                            <th>Tentatives</th>
                            <th>Moyenne</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.exams.map((e) => (
                            <tr key={e.id}>
                              <td>
                                <div className="font-semibold">{e.title}</div>
                                <div className="text-xs text-slate">{e.level} · {e.subject} · {e.year}</div>
                              </td>
                              <td>{e.quiz_count}</td>
                              <td>{e.attempts}</td>
                              <td>{e.attempts ? `${e.average_score}%` : '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              <div className="card-premium static">
                <h2 className="text-xl mb-4">Derniers quiz passés par les élèves</h2>
                {stats.recentAttempts.length === 0 ? (
                  <p className="mb-0">Aucune activité récente.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="table-nexora">
                      <thead>
                        <tr>
                          <th>Élève</th>
                          <th>Sujet</th>
                          <th>Score</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentAttempts.map((a) => (
                          <tr key={a.attempt_id}>
                            <td className="font-semibold">{a.student_name}</td>
                            <td>{a.title}</td>
                            <td>
                              <span className={`badge-soft ${a.score >= 80 ? 'badge-success' : a.score < 60 ? 'badge-danger' : 'badge-warning'}`}>
                                {a.correct}/{a.total} · {a.score}%
                              </span>
                            </td>
                            <td className="text-slate text-xs">
                              {new Date(a.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </Protected>
  )
}
