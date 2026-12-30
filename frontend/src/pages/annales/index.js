import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import ExamCard from '../../components/ExamCard'
import { examAPI } from '../../lib/api'

export default function AnnalesPage() {
  const [exams, setExams] = useState([])
  const [meta, setMeta] = useState({ subjects: [], years: [] })
  const [filters, setFilters] = useState({ level: '', subject: '', year: '', search: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    examAPI
      .getMeta()
      .then((res) => setMeta(res.data))
      .catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = {}
    if (filters.level) params.level = filters.level
    if (filters.subject) params.subject = filters.subject
    if (filters.year) params.year = filters.year
    if (filters.search.trim()) params.search = filters.search.trim()
    const timer = setTimeout(() => {
      examAPI
        .getAll(params)
        .then((res) => setExams(res.data || []))
        .catch(() => setExams([]))
        .finally(() => setLoading(false))
    }, 250)
    return () => clearTimeout(timer)
  }, [filters])

  const update = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }))
  const reset = () => setFilters({ level: '', subject: '', year: '', search: '' })

  return (
    <Layout>
      <section className="bg-gradient-dark py-16 text-center relative overflow-hidden">
        <div className="container-nexora relative z-10">
          <span className="eyebrow bg-white/10 !text-white">Annales BEPC & BAC</span>
          <h1 className="text-white text-3xl md:text-4xl mb-3">Trouvez votre sujet d'examen</h1>
          <p className="text-white/70 max-w-xl mx-auto">
            Filtrez par niveau, matière et année, puis consultez le sujet, le corrigé et les quiz associés.
          </p>
        </div>
      </section>

      <section className="section bg-soft">
        <div className="container-nexora">
          <div className="card-premium static mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
              <div className="lg:col-span-2">
                <label className="form-label">Recherche</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Titre du sujet..."
                  value={filters.search}
                  onChange={update('search')}
                />
              </div>
              <div>
                <label className="form-label">Niveau</label>
                <select className="form-control" value={filters.level} onChange={update('level')}>
                  <option value="">Tous</option>
                  <option value="BEPC">BEPC</option>
                  <option value="BAC">BAC</option>
                </select>
              </div>
              <div>
                <label className="form-label">Matière</label>
                <select className="form-control" value={filters.subject} onChange={update('subject')}>
                  <option value="">Toutes</option>
                  {meta.subjects.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Année</label>
                <select className="form-control" value={filters.year} onChange={update('year')}>
                  <option value="">Toutes</option>
                  {meta.years.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
            {(filters.level || filters.subject || filters.year || filters.search) && (
              <button onClick={reset} className="btn btn-light btn-sm mt-4">
                <i className="bi bi-x-circle"></i> Réinitialiser les filtres
              </button>
            )}
          </div>

          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl mb-0">
              {loading ? 'Chargement...' : `${exams.length} sujet${exams.length > 1 ? 's' : ''} trouvé${exams.length > 1 ? 's' : ''}`}
            </h2>
          </div>

          {!loading && exams.length === 0 ? (
            <div className="card-premium static text-center py-12">
              <i className="bi bi-search text-4xl text-slate-light"></i>
              <h3 className="mt-3 mb-1">Aucun sujet trouvé</h3>
              <p className="mb-0">Essayez d'autres filtres ou revenez plus tard.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {exams.map((exam) => (
                <ExamCard key={exam.id} exam={exam} />
              ))}
            </div>
          )}
        </div>
      </section>
    </Layout>
  )
}
