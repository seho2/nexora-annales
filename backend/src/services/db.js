const { Pool } = require('pg')

const connectionString = process.env.DATABASE_URL

function sslConfig() {
  if (!connectionString) return false
  if (/sslmode=(disable|prefer)/.test(connectionString)) return false
  if (/sslmode=require/.test(connectionString)) return { rejectUnauthorized: false }
  if (/localhost|127\.0\.0\.1/.test(connectionString)) return false
  return { rejectUnauthorized: false }
}

const pool = new Pool({
  connectionString,
  ssl: sslConfig(),
  max: 3,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
})

pool.on('error', (err) => {
  console.error('Erreur inattendue du pool PostgreSQL:', err.message)
})

module.exports = pool
