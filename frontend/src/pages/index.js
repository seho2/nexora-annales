import Link from 'next/link'
import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import { examAPI } from '../lib/api'

const FEATURES = [
  {
    icon: 'bi bi-journal-bookmark',
    title: 'Annales par matière et année',
    text: 'Tous les anciens sujets du BEPC et du BAC, classés par matière, niveau et année.',
    tone: 'icon-box-primary',
  },
  {
    icon: 'bi bi-check2-square',
    title: 'Corrigés détaillés',
    text: 'Chaque sujet est accompagné de son corrigé pour comprendre chaque étape de la solution.',
    tone: 'icon-box-secondary',
  },
  {
    icon: 'bi bi-lightning-charge',
    title: "Quiz d'entraînement",
    text: 'Des questions corrigées automatiquement pour s’entraîner chapitre par chapitre.',
    tone: 'icon-box-success',
  },
  {
    icon: 'bi bi-graph-up-arrow',
    title: 'Suivi de progression',
    text: 'Vos résultats sont enregistrés et les chapitres à revoir sont mis en évidence.',
    tone: 'icon-box-primary',
  },
]

const STEPS = [
  { n: '01', title: 'Choisissez une matière', text: 'Filtrez les annales par niveau, matière et année.' },
  { n: '02', title: 'Consultez le sujet', text: 'Téléchargez le sujet et son corrigé en un clic.' },
  { n: '03', title: 'Entraînez-vous', text: 'Répondez aux quiz et obtenez la correction immédiate.' },
  { n: '04', title: 'Suivez vos progrès', text: 'Repérez les chapitres faibles et retravaillez-les.' },
]

export default function Home() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ exams: 0, subjects: 0 })

  useEffect(() => {
    examAPI
      .getAll()
      .then((res) => {
        const list = res.data || []
        setStats({ exams: list.length, subjects: new Set(list.map((e) => e.subject)).size })
      })
      .catch(() => {})
  }, [])

  return (
    <Layout>
      <header className="hero">
        <div className="container-nexora">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="hero-content text-center lg:text-left">
              <span className="eyebrow">Révision BEPC & BAC</span>
              <h1 className="mb-4">
                Réussissez le <span className="text-primary-custom">BEPC</span> et le{' '}
                <span className="text-primary-custom">BAC</span> avec les vraies annales.
              </h1>
              <p className="text-lg mb-6 max-w-lg mx-auto lg:mx-0">
                Les anciens sujets d'examen et leurs corrigés, des quiz d'entraînement et un suivi
                clair des chapitres à travailler. Web et mobile, au même endroit.
              </p>
              <div className="flex flex-wrap gap-3 justify-center lg:justify-start mb-6">
                {user ? (
                  <Link href={user.role === 'teacher' ? '/enseignant' : '/dashboard'} className="btn btn-primary btn-lg">
                    Ouvrir mon espace <i className="bi bi-arrow-right"></i>
                  </Link>
                ) : (
                  <>
                    <Link href="/register" className="btn btn-primary btn-lg">
                      Commencer gratuitement <i className="bi bi-arrow-right"></i>
                    </Link>
                    <Link href="/annales" className="btn btn-light btn-lg">
                      Voir les annales
                    </Link>
                  </>
                )}
              </div>
              <div className="flex items-center gap-3 justify-center lg:justify-start text-sm text-slate">
                <div className="flex text-[#FFB400]">
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                </div>
                <span>Conçu pour les élèves du BEPC et du BAC</span>
              </div>
            </div>

            <div className="relative max-w-md mx-auto w-full">
              <div className="hero-mock-card">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]"></span>
                  </div>
                  <span className="badge-soft">Quiz en cours</span>
                </div>
                <div className="mock-bar" style={{ width: '85%' }}></div>
                <div className="mock-bar" style={{ width: '55%' }}></div>
                <div className="grid grid-cols-2 gap-2 my-4">
                  <div className="p-3 rounded-xl bg-alt">
                    <i className="bi bi-journal-check text-primary-custom text-2xl"></i>
                    <div className="font-display font-bold text-navy mt-2 text-lg">Annales</div>
                    <div className="text-xs text-slate">Par matière & année</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F0FF]">
                    <i className="bi bi-trophy text-secondary text-2xl"></i>
                    <div className="font-display font-bold text-navy mt-2 text-lg">Progression</div>
                    <div className="text-xs text-slate">Chapitres faibles</div>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-soft">
                  <div className="flex justify-between text-xs text-slate mb-2">
                    <span>Mathématiques · Probabilités</span>
                    <span className="font-semibold text-navy">75%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: '75%' }}></div>
                  </div>
                </div>
              </div>
              <div className="hero-float-badge -top-5 -left-5 hidden sm:flex">
                <div className="icon-box icon-box-success !w-9 !h-9 !text-base !rounded-lg">
                  <i className="bi bi-check-lg"></i>
                </div>
                <div>
                  Corrigé inclus
                  <div className="text-slate font-normal text-xs">Chaque sujet expliqué</div>
                </div>
              </div>
              <div className="hero-float-badge -bottom-5 -right-5 hidden sm:flex">
                <div className="icon-box icon-box-primary !w-9 !h-9 !text-base !rounded-lg">
                  <i className="bi bi-phone"></i>
                </div>
                <div>
                  Web & Mobile
                  <div className="text-slate font-normal text-xs">Même compte, même suivi</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="py-8 bg-white border-b border-line">
        <div className="container-nexora">
          <p className="text-center text-slate-light text-xs font-semibold uppercase tracking-widest mb-4">
            Matières disponibles
          </p>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 font-display font-bold text-slate-light">
            {['Mathématiques', 'Français', 'SVT', 'Physique-Chimie', 'Histoire-Géographie', 'Anglais', 'Philosophie'].map((s) => (
              <span key={s} className="flex items-center gap-1.5">
                <i className="bi bi-bookmark-fill text-primary-custom/50"></i> {s}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-soft" id="fonctionnalites">
        <div className="container-nexora">
          <div className="max-w-2xl mb-12">
            <span className="eyebrow">Ce que fait Nexora</span>
            <h2 className="section-title text-3xl">Tout ce qu'il faut pour réviser efficacement</h2>
            <p className="section-subtitle">
              Fini les annales éparpillées. Retrouvez les sujets, les corrigés et les quiz dans un seul espace.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="card-premium">
                <div className={`icon-box ${f.tone} mb-5`}>
                  <i className={f.icon}></i>
                </div>
                <h3 className="text-lg mb-2">{f.title}</h3>
                <p className="text-sm mb-0">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-nexora">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="eyebrow">Pour les élèves</span>
              <h2 className="section-title text-3xl">Un accompagnement jusqu'au jour J</h2>
              <p className="section-subtitle mb-6">
                Chaque quiz corrigé alimente votre tableau de bord. Vous voyez tout de suite ce que vous maîtrisez
                et ce qu'il faut retravailler.
              </p>
              <ul className="list-check mb-6">
                <li>
                  <i className="bi bi-check"></i>
                  <div>
                    <strong className="text-navy">Toutes les matières du BEPC et du BAC</strong> — des sujets classés par année.
                  </div>
                </li>
                <li>
                  <i className="bi bi-check"></i>
                  <div>
                    <strong className="text-navy">Correction immédiate</strong> avec explication de chaque réponse.
                  </div>
                </li>
                <li>
                  <i className="bi bi-check"></i>
                  <div>
                    <strong className="text-navy">Chapitres faibles identifiés</strong> pour cibler vos révisions.
                  </div>
                </li>
              </ul>
              <Link href="/register" className="btn btn-primary">
                Créer mon compte élève <i className="bi bi-arrow-right"></i>
              </Link>
            </div>
            <div>
              <span className="eyebrow">Pour les enseignants</span>
              <h2 className="section-title text-3xl">Publiez les sujets et suivez la classe</h2>
              <p className="section-subtitle mb-6">
                Ajoutez les sujets, les corrigés et les questions de quiz. Consultez les statistiques
                des élèves : taux de réussite, sujets les plus travaillés et élèves à accompagner.
              </p>
              <ul className="list-check mb-6">
                <li>
                  <i className="bi bi-check"></i>
                  <div>
                    <strong className="text-navy">Gestion simple</strong> des annales et des quiz par chapitre.
                  </div>
                </li>
                <li>
                  <i className="bi bi-check"></i>
                  <div>
                    <strong className="text-navy">Statistiques en temps réel</strong> sur les résultats de la classe.
                  </div>
                </li>
                <li>
                  <i className="bi bi-check"></i>
                  <div>
                    <strong className="text-navy">Suivi individuel</strong> de chaque élève.
                  </div>
                </li>
              </ul>
              <Link href="/register?role=teacher" className="btn btn-light">
                Créer un compte enseignant
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white border-y border-line">
        <div className="container-nexora">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="font-display text-4xl font-extrabold text-navy">{stats.exams || '—'}</div>
              <div className="text-sm text-slate">Sujets disponibles</div>
            </div>
            <div>
              <div className="font-display text-4xl font-extrabold text-navy">{stats.subjects || '—'}</div>
              <div className="text-sm text-slate">Matières couvertes</div>
            </div>
            <div>
              <div className="font-display text-4xl font-extrabold text-navy">2</div>
              <div className="text-sm text-slate">Niveaux : BEPC & BAC</div>
            </div>
            <div>
              <div className="font-display text-4xl font-extrabold text-navy">100%</div>
              <div className="text-sm text-slate">Corrigés inclus</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-soft">
        <div className="container-nexora">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="eyebrow">Comment ça marche</span>
            <h2 className="section-title text-3xl">Quatre étapes simples pour progresser</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((s) => (
              <div key={s.n} className="card-premium static">
                <span className="process-number">{s.n}</span>
                <h3 className="text-lg mb-2">{s.title}</h3>
                <p className="text-sm mb-0">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-nexora">
          <div className="cta-section">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
              <div className="lg:col-span-2">
                <h2 className="text-3xl mb-2">Prêt à réviser dès maintenant ?</h2>
                <p className="mb-0 text-lg">
                  Créez votre compte, choisissez votre niveau et commencez avec les annales du BEPC et du BAC.
                </p>
              </div>
              <div className="lg:text-right">
                <Link href={user ? (user.role === 'teacher' ? '/enseignant' : '/dashboard') : '/register'} className="btn btn-primary btn-lg">
                  {user ? 'Mon espace' : 'Je commence'} <i className="bi bi-arrow-right"></i>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  )
}
