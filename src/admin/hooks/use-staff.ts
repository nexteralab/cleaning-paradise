import { getRouteApi } from '@tanstack/react-router'
import { can, type Permission } from '@/admin/lib/permissions'

const authenticated = getRouteApi('/admin/_authenticated')

/** Signed-in staff member + permission check. UI hint only — the API enforces the same rules. */
export function useStaff() {
  const { user } = authenticated.useRouteContext()
  return { user, can: (p: Permission) => can(user.role, p) }
}
