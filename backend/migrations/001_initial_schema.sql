-- Schéma complet : révision BEPC / BAC (annales, quiz, résultats, progression)

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS exams (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  subject VARCHAR(100) NOT NULL,
  level VARCHAR(10) NOT NULL CHECK (level IN ('BEPC', 'BAC')),
  year INTEGER NOT NULL CHECK (year BETWEEN 1990 AND 2100),
  file_url TEXT,
  correction_url TEXT,
  description TEXT,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chapters (
  id SERIAL PRIMARY KEY,
  subject VARCHAR(100) NOT NULL,
  level VARCHAR(10) NOT NULL CHECK (level IN ('BEPC', 'BAC')),
  name VARCHAR(150) NOT NULL,
  UNIQUE (subject, level, name)
);

CREATE TABLE IF NOT EXISTS quizzes (
  id SERIAL PRIMARY KEY,
  exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  chapter_id INTEGER REFERENCES chapters(id) ON DELETE SET NULL,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_answer VARCHAR(300) NOT NULL,
  explanation TEXT,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quiz_results (
  id SERIAL PRIMARY KEY,
  attempt_id UUID NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  selected_answer VARCHAR(300),
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_progress (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chapter_id INTEGER NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, chapter_id)
);

CREATE INDEX IF NOT EXISTS idx_exams_subject_year ON exams (subject, year);
CREATE INDEX IF NOT EXISTS idx_exams_level ON exams (level);
CREATE INDEX IF NOT EXISTS idx_quizzes_exam_id ON quizzes (exam_id);
CREATE INDEX IF NOT EXISTS idx_quizzes_chapter_id ON quizzes (chapter_id);
CREATE INDEX IF NOT EXISTS idx_quiz_results_user ON quiz_results (user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_results_attempt ON quiz_results (attempt_id);
CREATE INDEX IF NOT EXISTS idx_quiz_results_exam ON quiz_results (exam_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
