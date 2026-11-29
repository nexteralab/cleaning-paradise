import { useStaff } from '@/admin/hooks/use-staff'
import type { Permission } from '@/admin/lib/permissions'
import { NoPermission } from './no-permission'

export function PermissionGuard({ permission, fallback = <NoPermission />, children }: { permission: Permission; fallback?: React.ReactNode; children: React.ReactNode }) {
  return useStaff().can(permission) ? children : fallback
}
