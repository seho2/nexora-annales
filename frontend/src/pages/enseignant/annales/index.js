import { useEffect, useState } from 'react'
import Link from 'next/link'
import Protected from '../../../components/Protected'
import { examAPI } from '../../../lib/api'

const EMPTY = {
  title: '',
  subject: '',
  level: 'BEPC',
  year: new Date().getFullYear(),
  file_url: '',
  correction_url: '',
  description: '',
}

const SUBJECTS = [
  'Mathématiques',
  'Français',
  'SVT',
  'Physique-Chimie',
  'Histoire-Géographie',
  'Anglais',
  'Philosophie',
  'Espagnol',
]

export default function ManageExamsPage() {
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    examAPI
      .getAll()
      .then((res) => setExams(res.data || []))
      .catch(() => setError('Impossible de charger les sujets'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await examAPI.create({ ...form, year: Number(form.year) })
      setForm(EMPTY)
      setShowForm(false)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (exam) => {
    if (!window.confirm(`Supprimer définitivement « ${exam.title} » et ses quiz ?`)) return
    try {
      await examAPI.delete(exam.id)
      setExams((list) => list.filter((e) => e.id !== exam.id))
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la suppression')
    }
  }

  return (
    <Protected role="teacher">
      <section className="bg-soft py-10 border-b border-line">
        <div className="container-nexora flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Espace enseignant</span>
            <h1 className="text-3xl mb-1">Sujets & quiz</h1>
            <p className="mb-0">Ajoutez les annales, les corrigés et les questions de quiz.</p>
          </div>
          <button onClick={() => setShowForm((v) => !v)} className="btn btn-primary btn-sm">
            <i className={`bi ${showForm ? 'bi-x-lg' : 'bi-plus-lg'}`}></i> {showForm ? 'Fermer' : 'Nouveau sujet'}
          </button>
        </div>
      </section>

      <section className="section-sm">
        <div className="container-nexora">
          {error && <div className="alert-error">{error}</div>}

          {showForm && (
            <div className="card-premium static mb-8 fade-in">
              <h2 className="text-xl mb-4">Ajouter un sujet</h2>
              <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="form-label">Titre</label>
                  <input className="form-control" value={form.title} onChange={setField('title')} required minLength={3} maxLength={200} placeholder="Ex : BEPC Mathématiques 2025 - Sujet complet" />
                </div>
                <div>
                  <label className="form-label">Matière</label>
                  <input className="form-control" list="subjects-list" value={form.subject} onChange={setField('subject')} required placeholder="Ex : Mathématiques" />
                  <datalist id="subjects-list">
                    {SUBJECTS.map((s) => <option key={s} value={s} />)}
                  </datalist>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Niveau</label>
                    <select className="form-control" value={form.level} onChange={setField('level')}>
                      <option value="BEPC">BEPC</option>
                      <option value="BAC">BAC</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Année</label>
                    <input type="number" className="form-control" value={form.year} onChange={setField('year')} required min={1990} max={2100} />
                  </div>
                </div>
                <div>
                  <label className="form-label">Lien du sujet (PDF)</label>
                  <input type="url" className="form-control" value={form.file_url} onChange={setField('file_url')} placeholder="https://..." />
                </div>
                <div>
                  <label className="form-label">Lien du corrigé (PDF)</label>
                  <input type="url" className="form-control" value={form.correction_url} onChange={setField('correction_url')} placeholder="https://..." />
                </div>
                <div className="md:col-span-2">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows={3} value={form.description} onChange={setField('description')} maxLength={2000} placeholder="Contenu du sujet, consignes..." />
                </div>
                <div className="md:col-span-2 flex gap-3">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Enregistrement...' : 'Publier le sujet'}
                  </button>
                  <button type="button" className="btn btn-light" onClick={() => { setForm(EMPTY); setShowForm(false) }}>
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <div className="text-center py-10">
              <i className="bi bi-arrow-repeat text-3xl text-primary-custom animate-spin inline-block"></i>
            </div>
          ) : exams.length === 0 ? (
            <div className="card-premium static text-center py-12">
              <i className="bi bi-journal-plus text-4xl text-slate-light"></i>
              <h3 className="mt-3 mb-1">Aucun sujet pour l'instant</h3>
              <p className="mb-4">Publiez votre premier sujet pour que les élèves puissent commencer.</p>
              <button onClick={() => setShowForm(true)} className="btn btn-primary btn-sm">
                <i className="bi bi-plus-lg"></i> Nouveau sujet
              </button>
            </div>
          ) : (
            <div className="card-premium static !p-0 overflow-hidden">
              <div className="table-wrap">
                <table className="table-nexora">
                  <thead>
                    <tr>
                      <th>Sujet</th>
                      <th>Niveau</th>
                      <th>Matière</th>
                      <th>Année</th>
                      <th>Quiz</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exams.map((exam) => (
                      <tr key={exam.id}>
                        <td className="font-semibold max-w-xs">{exam.title}</td>
                        <td>
                          <span className={`badge-soft ${exam.level === 'BAC' ? 'badge-secondary' : ''}`}>{exam.level}</span>
                        </td>
                        <td>{exam.subject}</td>
                        <td>{exam.year}</td>
                        <td>{exam.quiz_count ?? 0}</td>
                        <td>
                          <div className="flex justify-end gap-2">
                            <Link href={`/annales/${exam.id}`} className="btn btn-light btn-sm" title="Voir">
                              <i className="bi bi-eye"></i>
                            </Link>
                            <Link href={`/enseignant/annales/${exam.id}`} className="btn btn-outline btn-sm">
                              <i className="bi bi-pencil"></i> Gérer
                            </Link>
                            <button onClick={() => handleDelete(exam)} className="btn btn-danger btn-sm">
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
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
