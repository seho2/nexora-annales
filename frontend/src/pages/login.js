import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../lib/api'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const router = useRouter()
  const { login, user } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const res = await authAPI.login({ email, password })
      login(res.data.token, res.data.user)
      router.push(res.data.user.role === 'teacher' ? '/enseignant' : '/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de connexion')
    } finally {
      setBusy(false)
    }
  }

  const fillDemo = (role) => {
    if (role === 'teacher') {
      setEmail('teacher@nexora.app')
      setPassword('Teacher@1234')
    } else {
      setEmail('student@nexora.app')
      setPassword('Student@1234')
    }
    setError('')
  }

  useEffect(() => {
    if (user) router.replace(user.role === 'teacher' ? '/enseignant' : '/dashboard')
  }, [user, router])

  return (
    <Layout>
      <section className="section bg-soft min-h-[70vh] flex items-center">
        <div className="container-nexora">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center max-w-5xl mx-auto">
            <div className="hidden lg:block">
              <span className="eyebrow">Bon retour</span>
              <h1 className="text-4xl mb-4">Reprenez votre révision là où vous l'avez laissée.</h1>
              <p className="section-subtitle mb-6">
                Vos annales, vos quiz et votre progression sont synchronisés entre le web et le mobile.
              </p>
              <ul className="list-check">
                <li>
                  <i className="bi bi-check"></i>
                  <div>Annales corrigées du BEPC et du BAC</div>
                </li>
                <li>
                  <i className="bi bi-check"></i>
                  <div>Quiz avec correction immédiate</div>
                </li>
                <li>
                  <i className="bi bi-check"></i>
                  <div>Chapitres faibles repérés automatiquement</div>
                </li>
              </ul>
            </div>

            <div className="card-premium static w-full max-w-md mx-auto">
              <h2 className="text-2xl mb-1">Connexion</h2>
              <p className="text-sm mb-5">Accédez à votre espace Nexora.</p>

              {error && <div className="alert-error">{error}</div>}

              <form onSubmit={handleSubmit}>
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
                    autoComplete="email"
                  />
                </div>
                <div className="mb-5">
                  <label className="form-label" htmlFor="password">Mot de passe</label>
                  <input
                    id="password"
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoComplete="current-password"
                  />
                </div>
                <button type="submit" className="btn btn-primary w-full" disabled={busy}>
                  {busy ? 'Connexion...' : 'Se connecter'}
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-line">
                <p className="text-xs font-semibold text-slate uppercase tracking-wide mb-2">
                  Comptes de démonstration
                </p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => fillDemo('student')} className="btn btn-light btn-sm flex-1">
                    <i className="bi bi-person"></i> Élève
                  </button>
                  <button type="button" onClick={() => fillDemo('teacher')} className="btn btn-light btn-sm flex-1">
                    <i className="bi bi-easel"></i> Enseignant
                  </button>
                </div>
              </div>

              <p className="text-center text-sm mt-5 mb-0">
                Pas encore de compte ?{' '}
                <Link href="/register" className="text-primary-custom font-semibold">
                  Inscrivez-vous
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  )
}
