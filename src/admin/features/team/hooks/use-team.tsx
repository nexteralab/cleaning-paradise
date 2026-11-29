import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { StaffRole } from '@/admin/lib/permissions'
import { teamService } from '../services/team.service'

export const useMembersQuery = () => useQuery({ queryKey: ['team', 'members'], queryFn: teamService.getMembers })
export const useAccessLogQuery = () => useQuery({ queryKey: ['team', 'access-log'], queryFn: teamService.getAccessLog })

function useTeamMutation<V, R>(fn: (v: V) => Promise<R>, inlineError = true) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: fn, meta: { inlineError }, onSuccess: () => qc.invalidateQueries({ queryKey: ['team'] }) })
}

export const useInviteMutation = () => useTeamMutation(teamService.invite)
export const useResetLinkMutation = () => useTeamMutation(teamService.resetLink)
export const useDeactivateMutation = () => useTeamMutation(teamService.deactivate)
// Fired from the row menu (no modal) → global toast on error.
export const useSetRoleMutation = () => useTeamMutation((v: { id: string; role: StaffRole }) => teamService.setRole(v.id, v.role), false)
export const useReactivateMutation = () => useTeamMutation(teamService.reactivate, false)
