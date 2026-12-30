import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="footer-nexora">
      <div className="container-nexora">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="navbar-brand !text-white mb-3 text-2xl">Nexora<span>.</span></div>
            <p className="text-white/50 max-w-xs text-sm">
              La plateforme de révision du BEPC et du BAC : annales, corrigés et quiz pour progresser matière par matière.
            </p>
          </div>
          <div>
            <h6>Élèves</h6>
            <Link href="/annales">Annales</Link>
            <Link href="/dashboard">Tableau de bord</Link>
            <Link href="/progression">Ma progression</Link>
          </div>
          <div>
            <h6>Enseignants</h6>
            <Link href="/enseignant">Statistiques</Link>
            <Link href="/enseignant/annales">Gestion des sujets</Link>
            <Link href="/enseignant/eleves">Suivi des élèves</Link>
          </div>
          <div>
            <h6>Compte</h6>
            <Link href="/login">Connexion</Link>
            <Link href="/register">Créer un compte</Link>
          </div>
        </div>
        <div className="footer-bottom flex flex-col md:flex-row justify-between items-center gap-2">
          <p className="mb-0">© {new Date().getFullYear()} Nexora — Révision BEPC & BAC.</p>
          <p className="mb-0">Application web & mobile</p>
        </div>
      </div>
    </footer>
  )
}
