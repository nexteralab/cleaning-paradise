import { Link } from '@tanstack/react-router'
import type { ColumnDef } from '@tanstack/react-table'
import { ArrowUpRight, Eye } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DataTable } from '@/admin/components/data-table/data-table'
import { Heading } from '@/admin/components/layout/heading'
import { Badge } from '@/admin/components/ui/badge'
import { Button } from '@/admin/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/admin/components/ui/select'
import useDialogState from '@/admin/hooks/use-dialog-state'
import { ErrorBanner } from '../components/error-banner'
import { RevisionDiffDialog } from '../components/revision-history'
import { useRevisionsQuery } from '../hooks/use-content'
import type { Revision, RevisionEntity } from '../interfaces/content'
import { ACTION_LABELS, editorHref, ENTITY_LABELS, formatWhen, revisionLabel } from '../utils/revisions'

const ACTION_STYLE: Record<Revision['action'], string> = {
  create: 'bg-emerald-50 text-emerald-800',
  update: 'bg-sky-50 text-sky-800',
  delete: 'bg-red-50 text-red-700',
  restore: 'bg-amber-50 text-amber-800',
}
const LIMIT = 500

/** CMS › Website › Activity: every content change (who, when, what), newest first. */
export default function ContentActivityPage() {
  const [entity, setEntity] = useState<RevisionEntity | 'all'>('all')
  const revisions = useRevisionsQuery(entity === 'all' ? undefined : entity, undefined, LIMIT)
  const dialog = useDialogState(false)
  const [selected, setSelected] = useState<{ rev: Revision; prev: Revision | null } | null>(null)
  const rows = revisions.data ?? []

  const columns = useMemo<ColumnDef<Revision>[]>(
    () => [
      { accessorKey: 'createdAt', header: 'When', cell: ({ row }) => <span className="whitespace-nowrap">{formatWhen(row.original.createdAt)}</span> },
      { accessorKey: 'actor', header: 'Who', cell: ({ row }) => <span className="text-muted-foreground">{row.original.actor}</span> },
      {
        accessorKey: 'action',
        header: 'Action',
        cell: ({ row }) => <Badge className={`border-0 ${ACTION_STYLE[row.original.action]}`}>{ACTION_LABELS[row.original.action]}</Badge>,
      },
      {
        accessorKey: 'entity',
        header: 'What',
        cell: ({ row: { original: r } }) => {
          const href = editorHref(r)
          const label = revisionLabel(r)
          return (
            <div className="grid min-w-0 leading-tight">
              <span className="text-xs text-muted-foreground">{ENTITY_LABELS[r.entity]}</span>
              {href ? (
                <Link to={href as never} className="inline-flex items-center gap-1 font-medium hover:text-primary hover:underline">
                  <span className="line-clamp-1">{label}</span> <ArrowUpRight className="size-3 shrink-0" />
                </Link>
              ) : (
                <span className="line-clamp-1 font-medium">{label}</span>
              )}
            </div>
          )
        },
      },
      {
        id: 'actions',
        cell: ({ row: { original: r } }) => (
          <div className="text-right">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                // Previous version of the same item, if it's within the loaded rows (list is newest first).
                const i = rows.indexOf(r)
                const prev = rows.slice(i + 1).find((x) => x.entity === r.entity && x.entityId === r.entityId) ?? null
                setSelected({ rev: r, prev })
                dialog.handleOpen()
              }}
            >
              <Eye /> View
            </Button>
          </div>
        ),
      },
    ],
    [rows], // eslint-disable-line react-hooks/exhaustive-deps
  )

  return (
    <div className="space-y-6">
      <Heading title="Activity" description="Every change to the website content: who made it, when, and what changed." />
      <div className="flex flex-wrap items-center gap-3">
        <Select value={entity} onValueChange={(v) => v && setEntity(v as RevisionEntity | 'all')}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Everything</SelectItem>
            {(Object.keys(ENTITY_LABELS) as RevisionEntity[]).map((e) => (
              <SelectItem key={e} value={e}>
                {ENTITY_LABELS[e]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {rows.length >= LIMIT && <span className="text-xs text-muted-foreground">Showing the latest {LIMIT} changes.</span>}
      </div>
      {revisions.isError ? (
        <ErrorBanner error={revisions.error.message} />
      ) : (
        <DataTable columns={columns} data={rows} searchValue="" isLoading={revisions.isPending} getRowId={(r) => String(r.id)} />
      )}
      {selected && <RevisionDiffDialog open={dialog.isOpen} onOpenChange={dialog.onOpenChange} revision={selected.rev} previous={selected.prev} />}
    </div>
  )
}
