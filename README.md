# Nexora — Révision du BEPC et du BAC

Plateforme de révision pour les élèves du BEPC et du BAC : annales classées par matière et par année,
corrigés, quiz d'entraînement et suivi de progression. Les enseignants publient les sujets, les corrigés
et les questions de quiz, et suivent les statistiques des élèves.

Application **web** (Next.js) + **API** (Express serverless sur Vercel) + **application mobile** (Expo / React Native),
toutes reliées à la même base **PostgreSQL (Neon)**.

## Liens en ligne

- Application web : https://nexora-annales.vercel.app
- API : https://nexora-annales-api.vercel.app/api/health
- Dépôt GitHub : https://github.com/seho2/nexora-annales

### Comptes de démonstration

| Rôle | Email | Mot de passe |
| --- | --- | --- |
| Enseignant | teacher@nexora.app | Teacher@1234 |
| Élève | student@nexora.app | Student@1234 |

Code enseignant pour créer un autre compte enseignant : `NEXORA-TEACHER` (variable `TEACHER_CODE`).

## Fonctionnalités

### Élève (web + mobile)
- Consulter les annales du BEPC et du BAC filtrées par niveau, matière, année et recherche.
- Ouvrir le sujet et son corrigé (PDF / liens).
- Répondre aux quiz d'entraînement et voir la correction détaillée avec explication.
- Suivre ses résultats : taux de réussite global et par matière, historique des quiz.
- Voir les chapitres à retravailler (taux de réussite inférieur à 60 %).
- Même compte et même progression sur le web et sur mobile.

### Enseignant (web)
- Tableau de bord : nombre d'élèves, sujets, questions, quiz passés, score moyen.
- Statistiques par matière, par sujet et dernières activités des élèves.
- Ajouter, modifier et supprimer des sujets (titre, matière, niveau, année, liens sujet/corrigé, description).
- Ajouter, modifier et supprimer des questions de quiz (2 à 6 propositions, bonne réponse, chapitre, explication).
- Liste des élèves avec leurs résultats et leur dernière activité.

## Architecture

```
SOUTENANCE/
├── backend/                 API Express (déployée en serverless sur Vercel)
│   ├── api/index.js         Point d'entrée Vercel (réécrit toutes les routes vers Express)
│   ├── src/
│   │   ├── index.js         Application Express (helmet, CORS, rate limit, erreurs)
│   │   ├── config.js        Configuration (JWT, code enseignant, CORS)
│   │   ├── middleware/auth.js  Authentification JWT + contrôle des rôles
│   │   ├── routes/          auth, exams, chapters, quizzes, users, stats
│   │   ├── services/db.js   Pool PostgreSQL
│   │   └── utils/validate.js Validation des entrées
│   ├── migrations/
│   │   ├── 001_initial_schema.sql  Schéma complet
│   │   ├── run.js           Exécuteur de migrations (suivi schema_migrations)
│   │   └── seed.js          Données de démonstration
│   ├── scripts/smoke.js     Test rapide de l'API
│   └── vercel.json
├── frontend/                Application web Next.js 14 + Tailwind (style Nexora)
│   └── src/
│       ├── pages/           index, login, register, annales, quiz, dashboard,
│       │                    progression, enseignant/*, _app, _document
│       ├── components/      Navbar, Footer, Layout, Protected, ExamCard
│       ├── context/         AuthContext
│       ├── lib/api.js       Client API axios
│       └── styles/globals.css  Design system Nexora (couleurs, cartes, boutons)
├── mobile/                  Application mobile Expo (React Native)
│   ├── App.js               Navigation (onglets + pile)
│   └── src/
│       ├── screens/         Login, Register, Home, Exam, Quiz, Progress, Account
│       ├── context/         AuthContext (jeton dans AsyncStorage)
│       ├── services/api.js  Client API axios
│       └── theme.js         Couleurs Nexora
├── nexora-v1.0.0/           Template de référence (design)
├── .github/workflows/ci.yml Intégration continue
└── docker-compose.yml       PostgreSQL + backend + frontend en local (optionnel)
```

## Base de données

Tables et relations (voir `backend/migrations/001_initial_schema.sql`) :

- `users` (id, name, email unique, password haché, role `student` | `teacher`)
- `exams` (id, title, subject, level `BEPC` | `BAC`, year, file_url, correction_url, description, created_by → users)
- `chapters` (id, subject, level, name) — un chapitre par matière et niveau
- `quizzes` (id, exam_id → exams, chapter_id → chapters, question, options JSONB, correct_answer, explanation, created_by → users)
- `quiz_results` (id, attempt_id, user_id → users, exam_id → exams, quiz_id → quizzes, selected_answer, is_correct, created_at)
  — une ligne par question répondue ; `attempt_id` regroupe les réponses d'un même quiz
- `user_progress` (user_id → users, chapter_id → chapters, completed, updated_at)

Contraintes : clés étrangères avec suppression en cascade, `CHECK` sur les rôles et niveaux, index sur les
colonnes filtrées (matière/année, examen, utilisateur, tentative).

## Sécurité

- Mots de passe hachés avec bcrypt (coût 12) ; jamais renvoyés par l'API.
- Jeton JWT signé avec `JWT_SECRET` (charge utile : id + rôle uniquement), expiration 7 jours.
- Le rôle de l'utilisateur est relu en base à chaque requête authentifiée.
- Contrôle des rôles : seuls les enseignants créent/modifient/suppriment sujets et quiz, voient les statistiques
  de la classe et la liste des élèves. Un élève ne peut envoyer que ses propres réponses.
- Correction des quiz côté serveur : l'API publique n'expose jamais `correct_answer` ni `explanation`.
- Toutes les requêtes SQL sont paramétrées ; validation stricte des entrées (email, longueurs, URL http/https, ids).
- Inscription enseignant protégée par un code (`TEACHER_CODE`).
- `helmet`, CORS restreint aux origines autorisées, limitation du débit (rate limit) sur l'API et sur l'authentification,
  limite de taille du JSON, gestion d'erreurs sans fuite de détail interne.

## API (résumé)

| Méthode | Route | Accès |
| --- | --- | --- |
| GET | `/api/health` | public |
| POST | `/api/auth/register` | public (rôle enseignant : code requis) |
| POST | `/api/auth/login` | public |
| GET | `/api/auth/me` | connecté |
| GET | `/api/exams`, `/api/exams/meta`, `/api/exams/:id` | public |
| POST / PUT / DELETE | `/api/exams`, `/api/exams/:id` | enseignant |
| GET | `/api/chapters` | public |
| POST | `/api/chapters` | enseignant |
| GET | `/api/quizzes?examId=`, `/api/quizzes/:id` (via submit) | public (sans réponses) |
| GET | `/api/quizzes/full?examId=` | enseignant (avec réponses) |
| POST / PUT / DELETE | `/api/quizzes`, `/api/quizzes/:id` | enseignant |
| POST | `/api/quizzes/submit` | connecté |
| GET | `/api/stats/me` | connecté |
| GET | `/api/stats/teacher`, `/api/stats/user/:userId` | enseignant |
| GET | `/api/users`, `/api/users/me` | enseignant / connecté |
| PATCH | `/api/users/progress` | connecté |

## Installation locale

Prérequis : Node.js 18+ et une base PostgreSQL (Neon, locale ou Docker).

### Backend

```bash
cd backend
npm install
cp .env.example .env   # renseigner DATABASE_URL et JWT_SECRET
npm run migrate
npm run seed
npm run dev            # http://localhost:5000
```

### Frontend web

```bash
cd frontend
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local
npm run dev            # http://localhost:3000
```

### Mobile

```bash
cd mobile
npm install
echo "EXPO_PUBLIC_API_URL=http://localhost:5000/api" > .env   # ou l'URL de l'API Vercel
npm start              # scanner le QR code avec Expo Go
```

Sans variable, le mobile utilise l'API déployée `https://nexora-annales-api.vercel.app/api`.

## Déploiement

- **Base** : ressource Neon gratuite créée depuis l'intégration Vercel, variable `DATABASE_URL` fournie au projet API.
- **API** : projet Vercel `nexora-annales-api` (dossier `backend`), variables `DATABASE_URL`, `JWT_SECRET`,
  `TEACHER_CODE`, `FRONTEND_URL`, `CORS_ORIGINS`.
- **Web** : projet Vercel `nexora-annales` (dossier `frontend`), variable `NEXT_PUBLIC_API_URL`.
- **GitHub** : dépôt `seho2/nexora-annales`, connecté aux projets Vercel pour les déploiements automatiques.
- **Mobile** : lancé avec Expo (`npx expo start`) ou compilé avec EAS Build.
