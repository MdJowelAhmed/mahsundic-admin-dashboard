import { UserRole } from '@/types/roles'

/** Map Motly backend roles → dashboard route roles. */
export function mapBackendRole(
  role: string | undefined | null
): UserRole | null {
  switch ((role || '').toUpperCase()) {
    case 'SUPER_ADMIN':
      return UserRole.SUPER_ADMIN
    case 'AGENCY':
      return UserRole.ADMIN
    case 'USER':
      // End-users are not allowed into the admin dashboard.
      return null
    default:
      return null
  }
}

export function splitDisplayName(name?: string | null): {
  firstName: string
  lastName: string
} {
  const trimmed = (name || '').trim()
  if (!trimmed) return { firstName: 'User', lastName: '' }
  const parts = trimmed.split(/\s+/)
  if (parts.length === 1) return { firstName: parts[0], lastName: '' }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  }
}

export function joinDisplayName(firstName: string, lastName?: string): string {
  return [firstName, lastName].filter(Boolean).join(' ').trim()
}
