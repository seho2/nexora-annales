const fs = require('fs')
const path = require('path')
require('dotenv').config()
const pool = require('../src/services/db')

async function runMigrations() {
  const migrationsDir = __dirname
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort()

  await pool.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
      name VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMPTZ DEFAULT NOW()
    )`
  )

  for (const file of files) {
    const applied = await pool.query('SELECT 1 FROM schema_migrations WHERE name = $1', [file])
    if (applied.rows.length) {
      console.log(`Déjà appliquée : ${file}`)
      continue
    }
    console.log(`Application de la migration : ${file}`)
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8')
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      await client.query(sql)
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file])
      await client.query('COMMIT')
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
    console.log(`Terminée : ${file}`)
  }
  console.log('Toutes les migrations sont appliquées')
}

runMigrations()
  .then(() => pool.end())
  .catch((err) => {
    console.error('Erreur de migration :', err.message)
    pool.end().finally(() => process.exit(1))
  })
