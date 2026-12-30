const isProd = process.env.NODE_ENV === 'production'

function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (secret && secret.length >= 16) return secret
  if (isProd) {
    throw new Error('JWT_SECRET manquant ou trop court (16 caractères minimum)')
  }
  return 'dev-only-secret-change-me-please'
}

const config = {
  isProd,
  port: parseInt(process.env.PORT || '5000', 10),
  jwtSecret: getJwtSecret(),
  teacherCode: process.env.TEACHER_CODE || 'NEXORA-TEACHER',
  frontendOrigins: (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || '')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean),
}

module.exports = config
