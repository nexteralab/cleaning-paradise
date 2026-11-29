import { z } from 'zod'
import { STAFF_ROLES, type StaffRole } from '@/admin/lib/permissions'

export const inviteSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  email: z.email('Enter a valid email'),
  role: z.enum(STAFF_ROLES as [StaffRole, ...StaffRole[]]),
})
export type InviteSchema = z.infer<typeof inviteSchema>
