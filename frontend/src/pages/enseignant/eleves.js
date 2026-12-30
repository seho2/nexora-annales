import { useEffect, useState } from 'react'
import Protected from '../../components/Protected'
import { userAPI } from '../../lib/api'

export default function StudentsPage() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    userAPI
      .getAll()
      .then((res) => setStudents(res.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Impossible de charger les élèves'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <Protected role="teacher">
      <section className="bg-soft py-10 border-b border-line">
        <div className="container-nexora">
          <span className="eyebrow">Espace enseignant</span>
          <h1 className="text-3xl mb-1">Élèves</h1>
          <p className="mb-0">Suivez l'activité et les résultats de chaque élève inscrit.</p>
        </div>
      </section>

      <section className="section-sm">
        <div className="container-nexora">
          {error && <div className="alert-error">{error}</div>}
          {loading ? (
            <div className="text-center py-10">
              <i className="bi bi-arrow-repeat text-3xl text-primary-custom animate-spin inline-block"></i>
            </div>
          ) : students.length === 0 ? (
            <div className="card-premium static text-center py-12">
              <i className="bi bi-people text-4xl text-slate-light"></i>
              <h3 className="mt-3 mb-1">Aucun élève inscrit</h3>
              <p className="mb-0">Les élèves apparaîtront ici dès leur inscription.</p>
            </div>
          ) : (
            <div className="card-premium static !p-0 overflow-hidden">
              <div className="table-wrap">
                <table className="table-nexora">
                  <thead>
                    <tr>
                      <th>Élève</th>
                      <th>Email</th>
                      <th>Quiz réalisés</th>
                      <th>Questions</th>
                      <th>Réussite</th>
                      <th>Dernière activité</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <div className="font-semibold">{s.name}</div>
                          <div className="text-xs text-slate">
                            Inscrit le {new Date(s.created_at).toLocaleDateString('fr-FR')}
                          </div>
                        </td>
                        <td className="text-slate text-sm">{s.email}</td>
                        <td>{s.attempts}</td>
                        <td>{s.answered}</td>
                        <td>
                          {s.answered ? (
                            <span className={`badge-soft ${s.successRate >= 80 ? 'badge-success' : s.successRate < 60 ? 'badge-danger' : 'badge-warning'}`}>
                              {s.successRate}%
                            </span>
                          ) : (
                            <span className="text-slate-light text-xs">—</span>
                          )}
                        </td>
                        <td className="text-slate text-xs">
                          {s.last_activity
                            ? new Date(s.last_activity).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })
                            : 'Jamais'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>
    </Protected>
  )
}
