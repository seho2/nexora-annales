import { useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { useAuth } from '../context/AuthContext'
import Layout from './Layout'

export default function Protected({ children, role }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
    if (!loading && user && role && user.role !== role) {
      router.replace(user.role === 'teacher' ? '/enseignant' : '/dashboard')
    }
  }, [loading, user, role, router])

  if (loading) {
    return (
      <Layout>
        <div className="section text-center">
          <i className="bi bi-arrow-repeat text-3xl text-primary-custom inline-block animate-spin"></i>
          <p className="mt-3">Chargement...</p>
        </div>
      </Layout>
    )
  }

  if (!user) return null

  if (role && user.role !== role) {
    return (
      <Layout>
        <div className="section text-center">
          <h1 className="text-2xl mb-2">Accès refusé</h1>
          <p className="mb-4">Cette page n'est pas disponible pour votre compte.</p>
          <Link
            href={user.role === 'teacher' ? '/enseignant' : '/dashboard'}
            className="btn btn-primary"
          >
            Retour au tableau de bord
          </Link>
        </div>
      </Layout>
    )
  }

  return <Layout>{children}</Layout>
}
