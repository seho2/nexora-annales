import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../lib/api'

export default function RegisterPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState(router.query.role === 'teacher' ? 'teacher' : 'student')
  const [teacherCode, setTeacherCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères')
      return
    }
    setBusy(true)
    try {
      const payload = { name, email, password, role }
      if (role === 'teacher') payload.teacherCode = teacherCode
      const res = await authAPI.register(payload)
      login(res.data.token, res.data.user)
      router.push(res.data.user.role === 'teacher' ? '/enseignant' : '/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'inscription")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Layout>
      <section className="section bg-soft min-h-[70vh] flex items-center">
        <div className="container-nexora">
          <div className="card-premium static w-full max-w-lg mx-auto">
            <span className="eyebrow">Inscription</span>
            <h2 className="text-2xl mb-1">Créer un compte</h2>
            <p className="text-sm mb-5">Choisissez votre profil pour commencer.</p>

            {error && <div className="alert-error">{error}</div>}

            <div className="grid grid-cols-2 gap-2 mb-5">
              <button
                type="button"
                onClick={() => setRole('student')}
                className={`btn ${role === 'student' ? 'btn-primary' : 'btn-light'}`}
              >
                <i className="bi bi-person"></i> Élève
              </button>
              <button
                type="button"
                onClick={() => setRole('teacher')}
                className={`btn ${role === 'teacher' ? 'btn-primary' : 'btn-light'}`}
              >
                <i className="bi bi-easel"></i> Enseignant
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="form-label" htmlFor="name">Nom complet</label>
                <input
                  id="name"
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex : Aïcha Traoré"
                  required
                  minLength={2}
                  maxLength={100}
                />
              </div>
              <div className="mb-4">
                <label className="form-label" htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@exemple.com"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="form-label" htmlFor="password">Mot de passe</label>
                <input
                  id="password"
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="8 caractères minimum"
                  required
                  minLength={8}
                />
              </div>
              {role === 'teacher' && (
                <div className="mb-4">
                  <label className="form-label" htmlFor="teacherCode">Code enseignant</label>
                  <input
                    id="teacherCode"
                    type="text"
                    className="form-control"
                    value={teacherCode}
                    onChange={(e) => setTeacherCode(e.target.value)}
                    placeholder="Code fourni par l'établissement"
                    required
                  />
                  <p className="text-xs text-slate-light mt-1 mb-0">
                    Protège la publication des sujets et des quiz.
                  </p>
                </div>
              )}
              <button type="submit" className="btn btn-primary w-full" disabled={busy}>
                {busy ? 'Création...' : "S'inscrire"}
              </button>
            </form>

            <p className="text-center text-sm mt-5 mb-0">
              Déjà inscrit ?{' '}
              <Link href="/login" className="text-primary-custom font-semibold">
                Connectez-vous
              </Link>
            </p>
          </div>
        </div>
      </section>
    </Layout>
  )
}
