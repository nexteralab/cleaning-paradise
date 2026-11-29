import type { StaffRole } from '@/admin/lib/permissions'

export type MemberStatus = 'active' | 'invited' | 'invite_expired' | 'deactivated'

export interface Member {
  id: string
  name: string
  email: string
  role: StaffRole
  status: MemberStatus
  banned: boolean
  createdAt: string
  lastSignInAt: string | null
  isYou: boolean
}

export interface InviteLink {
  link: string
  expiresAt: string
  /** true when the link was also emailed to the member */
  emailed?: boolean
}

export interface AccessLogEntry {
  id: number
  name: string
  email: string
  ipAddress: string | null
  userAgent: string | null
  createdAt: string
}
