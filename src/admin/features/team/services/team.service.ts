import type { StaffRole } from '@/admin/lib/permissions'
import { api } from '@/admin/lib/api'
import type { AccessLogEntry, InviteLink, Member } from '../interfaces/team'

export const teamService = {
  getMembers: () => api<Member[]>('/admin/team'),
  invite: (body: { name: string; email: string; role: StaffRole }) => api<InviteLink>('/admin/team/invite', { body }),
  setRole: (id: string, role: StaffRole) => api(`/admin/team/${id}/role`, { body: { role } }),
  resetLink: (id: string) => api<InviteLink>(`/admin/team/${id}/reset-link`, { body: {} }),
  deactivate: (id: string) => api(`/admin/team/${id}/deactivate`, { body: {} }),
  reactivate: (id: string) => api(`/admin/team/${id}/reactivate`, { body: {} }),
  getAccessLog: () => api<AccessLogEntry[]>('/admin/access-log'),
}
