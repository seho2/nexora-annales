import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  const links = user
    ? user.role === 'teacher'
      ? [
          { href: '/enseignant', label: 'Tableau de bord' },
          { href: '/enseignant/annales', label: 'Sujets & quiz' },
          { href: '/enseignant/eleves', label: 'Élèves' },
          { href: '/annales', label: 'Annales' },
        ]
      : [
          { href: '/dashboard', label: 'Tableau de bord' },
          { href: '/annales', label: 'Annales' },
          { href: '/progression', label: 'Progression' },
        ]
    : [
        { href: '/', label: 'Accueil' },
        { href: '/annales', label: 'Annales' },
        { href: '/#fonctionnalites', label: 'Fonctionnalités' },
      ]

  const isActive = (href) => {
    if (href.includes('#')) return false
    if (href === '/') return router.pathname === '/'
    return router.pathname === href || router.pathname.startsWith(href + '/')
  }

  const handleLogout = () => {
    logout()
    setOpen(false)
    router.push('/')
  }

  return (
    <nav className="navbar-nexora">
      <div className="container-nexora flex items-center justify-between">
        <Link href={user ? (user.role === 'teacher' ? '/enseignant' : '/dashboard') : '/'} className="navbar-brand">
          Nexora<span>.</span>
        </Link>

        <button
          className="md:hidden w-10 h-10 rounded-lg bg-alt flex items-center justify-center text-navy"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'} text-xl`}></i>
        </button>

        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={`nav-link ${isActive(l.href) ? 'active' : ''}`}>
              {l.label}
            </Link>
          ))}
          {user ? (
            <>
              <span className="mx-2 text-sm text-slate hidden lg:inline">
                <i className="bi bi-person-circle me-1"></i>
                {user.name}
              </span>
              <button onClick={handleLogout} className="btn btn-light btn-sm ml-1">
                <i className="bi bi-box-arrow-right"></i> Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">
                Connexion
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm ml-1">
                Commencer <i className="bi bi-arrow-right"></i>
              </Link>
            </>
          )}
        </div>
      </div>

      {open && (
        <div className="md:hidden mt-3 border-t border-line pt-3">
          <div className="container-nexora flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`nav-link ${isActive(l.href) ? 'active' : ''}`}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            ))}
            {user ? (
              <button onClick={handleLogout} className="nav-link text-left">
                Déconnexion ({user.name})
              </button>
            ) : (
              <>
                <Link href="/login" className="nav-link" onClick={() => setOpen(false)}>
                  Connexion
                </Link>
                <Link href="/register" className="btn btn-primary btn-sm my-2" onClick={() => setOpen(false)}>
                  Commencer
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
