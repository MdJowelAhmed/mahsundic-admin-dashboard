const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'
).replace(/\/$/, '')

/** Strip `/api/v1` to get origin for static uploads. */
const ORIGIN = API_BASE.replace(/\/api\/v1$/i, '')

export function resolveMediaUrl(path?: string | null): string {
  if (!path) return ''
  if (/^https?:\/\//i.test(path) || path.startsWith('data:')) return path
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${ORIGIN}${normalized}`
}
