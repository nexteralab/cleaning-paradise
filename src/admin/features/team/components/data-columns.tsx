import type { ColumnDef } from '@tanstack/react-table'
import { KeyRound, MoreHorizontal, ShieldCheck, UserCheck, UserX } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/admin/components/ui/avatar'
import { Badge } from '@/admin/components/ui/badge'
import { Button } from '@/admin/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/admin/components/ui/dropdown-menu'
import { ROLE_INFO, assignableRoles, type StaffRole } from '@/admin/lib/permissions'
import { cn } from '@/admin/lib/utils'
import type { Member, MemberStatus } from '../interfaces/team'

export interface MemberActions {
  onRole: (m: Member, role: StaffRole) => void
  /** Rol de quien mira: un owner no ve acciones sobre admins ni puede dar ese rol. */
  actorRole: StaffRole
  onResetLink: (m: Member) => void
  onDeactivate: (m: Member) => void
  onReactivate: (m: Member) => void
}

const STATUS: Record<MemberStatus, { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-emerald-50 text-emerald-800' },
  invited: { label: 'Invite pending', className: 'bg-sky-50 text-sky-800' },
  invite_expired: { label: 'Invite expired', className: 'bg-amber-50 text-amber-800' },
  deactivated: { label: 'Deactivated', className: 'bg-muted text-muted-foreground' },
}

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

export function getMemberColumns(actions: MemberActions): ColumnDef<Member>[] {
  return [
    {
      accessorKey: 'name',
      header: 'Member',
      cell: ({ row: { original: m } }) => (
        <div className={cn('flex items-center gap-3', m.banned && 'opacity-60')}>
          <Avatar className="size-8 rounded-lg">
            <AvatarFallback className="rounded-lg bg-primary/10 text-xs font-semibold text-primary">{initials(m.name)}</AvatarFallback>
          </Avatar>
          <div className="grid leading-tight">
            <span className="font-medium text-foreground">
              {m.name} {m.isYou && <span className="text-xs font-normal text-muted-foreground">(you)</span>}
            </span>
            <span className="text-xs text-muted-foreground">{m.email}</span>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'role',
      header: 'Role',
      cell: ({ row }) => (
        <Badge variant="outline" className="gap-1 font-normal">
          {row.original.role === 'admin' && <ShieldCheck className="size-3" />}
          {ROLE_INFO[row.original.role]?.label ?? row.original.role}
        </Badge>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const s = STATUS[row.original.status]
        return <Badge className={cn('border-0 font-medium', s.className)}>{s.label}</Badge>
      },
    },
    {
      accessorKey: 'lastSignInAt',
      header: 'Last sign-in',
      cell: ({ row }) =>
        row.original.lastSignInAt ? (
          <span className="whitespace-nowrap text-muted-foreground">
            {new Date(row.original.lastSignInAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
          </span>
        ) : (
          <span className="text-muted-foreground">Never</span>
        ),
    },
    {
      id: 'actions',
      cell: ({ row: { original: m } }) =>
        m.isYou || (m.role === 'admin' && actions.actorRole !== 'admin') ? null : (
          <div className="text-right">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8" aria-label={`Actions for ${m.name}`}>
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                {!m.banned && (
                  <>
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger>
                        <ShieldCheck /> Change role
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent>
                        <DropdownMenuRadioGroup value={m.role} onValueChange={(r) => actions.onRole(m, r as StaffRole)}>
                          {assignableRoles(actions.actorRole).map((r) => (
                            <DropdownMenuRadioItem key={r} value={r}>
                              {ROLE_INFO[r].label}
                            </DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                    <DropdownMenuItem onClick={() => actions.onResetLink(m)}>
                      <KeyRound /> {m.status === 'active' ? 'Reset password' : 'Resend invite'}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={() => actions.onDeactivate(m)}>
                      <UserX /> Deactivate
                    </DropdownMenuItem>
                  </>
                )}
                {m.banned && (
                  <DropdownMenuItem onClick={() => actions.onReactivate(m)}>
                    <UserCheck /> Reactivate
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
    },
  ]
}
