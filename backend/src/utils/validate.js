const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function cleanString(value, maxLength = 1000) {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLength)
}

function isEmail(value) {
  return typeof value === 'string' && value.length <= 150 && EMAIL_RE.test(value.trim())
}

function parseId(value) {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

function isHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return true // champ optionnel vide
  try {
    const url = new URL(value.trim())
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function normalizeUrl(value) {
  const s = cleanString(value, 500)
  if (!s) return null
  return s
}

const LEVELS = ['BEPC', 'BAC']

module.exports = { cleanString, isEmail, parseId, isHttpUrl, normalizeUrl, LEVELS }
