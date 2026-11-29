import { UserPlus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { DataTable } from '@/admin/components/data-table/data-table'
import { Heading } from '@/admin/components/layout/heading'
import { Button } from '@/admin/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/admin/components/ui/tabs'
import useDialogState from '@/admin/hooks/use-dialog-state'
import { ROLE_INFO } from '@/admin/lib/permissions'
import { useStaff } from '@/admin/hooks/use-staff'
import { AccessLog } from './components/access-log'
import { getMemberColumns } from './components/data-columns'
import { InviteDialog } from './components/invite-dialog'
import { DeactivateDialog, ResetLinkDialog } from './components/member-dialogs'
import { useMembersQuery, useReactivateMutation, useSetRoleMutation } from './hooks/use-team'
import type { Member } from './interfaces/team'

export default function TeamPage() {
  const { user } = useStaff()
  const members = useMembersQuery()
  const setRole = useSetRoleMutation()
  const reactivate = useReactivateMutation()
  const inviteDialog = useDialogState(false)
  const resetDialog = useDialogState(false)
  const deactivateDialog = useDialogState(false)
  const [selected, setSelected] = useState<Member | null>(null)

  const columns = useMemo(
    () =>
      getMemberColumns({
        actorRole: user.role,
        onRole: (m, role) =>
          role !== m.role && setRole.mutate({ id: m.id, role }, { onSuccess: () => toast.success(`${m.name} is now ${ROLE_INFO[role].label}`) }),
        onResetLink: (m) => (setSelected(m), resetDialog.handleOpen()),
        onDeactivate: (m) => (setSelected(m), deactivateDialog.handleOpen()),
        onReactivate: (m) => reactivate.mutate(m.id, { onSuccess: () => toast.success(`${m.name} can sign in again`) }),
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <Heading title="Team" description="Who can sign in to the CMS and what they can do." />
        <Button onClick={inviteDialog.handleOpen}>
          <UserPlus /> Invite member
        </Button>
      </div>

      <Tabs defaultValue="members">
        <TabsList>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="access">Access log</TabsTrigger>
        </TabsList>
        <TabsContent value="members" className="mt-4 space-y-4">
          {members.isError ? (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{members.error.message}</p>
          ) : (
            <DataTable columns={columns} data={members.data ?? []} searchValue="" isLoading={members.isPending} getRowId={(m) => m.id} />
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            {Object.values(ROLE_INFO).map((r) => (
              <div key={r.label} className="rounded-lg border bg-muted/30 p-3 text-sm">
                <p className="font-medium">{r.label}</p>
                <p className="text-muted-foreground">{r.description}</p>
              </div>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="access" className="mt-4">
          <AccessLog />
        </TabsContent>
      </Tabs>

      <InviteDialog open={inviteDialog.isOpen} onOpenChange={inviteDialog.onOpenChange} />
      {selected && <ResetLinkDialog open={resetDialog.isOpen} onOpenChange={resetDialog.onOpenChange} member={selected} />}
      {selected && <DeactivateDialog open={deactivateDialog.isOpen} onOpenChange={deactivateDialog.onOpenChange} member={selected} />}
    </div>
  )
}
