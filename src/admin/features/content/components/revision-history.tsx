import { Eye, History, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/admin/components/confirm-dialog'
import { Badge } from '@/admin/components/ui/badge'
import { Button } from '@/admin/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/admin/components/ui/dialog'
import { Skeleton } from '@/admin/components/ui/skeleton'
import useDialogState from '@/admin/hooks/use-dialog-state'
import { useStaff } from '@/admin/hooks/use-staff'
import { useRestoreRevisionMutation, useRevisionsQuery } from '../hooks/use-content'
import type { Revision, RevisionEntity } from '../interfaces/content'
import { ACTION_LABELS, diffSnapshots, ENTITY_LABELS, formatWhen, RESTORABLE, showValue } from '../utils/revisions'
import { ErrorBanner } from './error-banner'

interface RevisionHistoryProps {
  entity: RevisionEntity
  entityId: string | number
  /** Called after a successful restore (e.g. to reset the editor's form with fresh data). */
  onRestored?: () => void
}

/**
 * Version history of one entity: who changed it and when, a field-by-field diff ("View") and,
 * for posts / cities / page SEO with content.edit, "Restore" (posts and cities come back as drafts).
 */
export function RevisionHistory({ entity, entityId, onRestored }: RevisionHistoryProps) {
  const revisions = useRevisionsQuery(entity, entityId)
  const canRestore = useStaff().can({ content: ['edit'] }) && RESTORABLE.includes(entity)
  const viewDialog = useDialogState(false)
  const restoreDialog = useDialogState(false)
  const [selected, setSelected] = useState<{ rev: Revision; prev: Revision | null } | null>(null)
  const restore = useRestoreRevisionMutation()
  const [error, setError] = useState<string | null>(null)

  if (revisions.isError) return <ErrorBanner error={revisions.error.message} />
  if (revisions.isPending)
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-12" />
        ))}
      </div>
    )
  const list = revisions.data
  if (list.length === 0)
    return (
      <div className="flex flex-col items-center gap-2 rounded-md border border-dashed py-8 text-sm text-muted-foreground">
        <History className="size-5" /> No changes saved yet.
      </div>
    )

  const select = (i: number) => setSelected({ rev: list[i]!, prev: list[i + 1] ?? null })
  const doRestore = () => {
    if (!selected) return
    setError(null)
    restore.mutate(selected.rev.id, {
      onSuccess: () => {
        toast.success(entity === 'page' ? 'Version restored' : 'Version restored as a draft')
        restoreDialog.handleClose()
        onRestored?.()
      },
      onError: (e) => setError(e.message),
    })
  }

  return (
    <>
      <ol className="divide-y rounded-md border">
        {list.map((r, i) => (
          <li key={r.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
            <Badge variant="outline" className="w-[72px] justify-center font-normal">
              {ACTION_LABELS[r.action]}
            </Badge>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate font-medium">{r.actor}</p>
              <p className="text-xs text-muted-foreground">
                {formatWhen(r.createdAt)}
                {i === 0 && ' · current'}
              </p>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={() => (select(i), viewDialog.handleOpen())}>
              <Eye /> View
            </Button>
            {canRestore && i > 0 && r.data != null && (
              <Button type="button" variant="ghost" size="sm" onClick={() => (select(i), setError(null), restoreDialog.handleOpen())}>
                <RotateCcw /> Restore
              </Button>
            )}
          </li>
        ))}
      </ol>
      {selected && <RevisionDiffDialog open={viewDialog.isOpen} onOpenChange={viewDialog.onOpenChange} revision={selected.rev} previous={selected.prev} />}
      <ConfirmDialog
        open={restoreDialog.isOpen}
        onOpenChange={(o) => !restore.isPending && restoreDialog.onOpenChange(o)}
        title="Restore this version?"
        desc={
          <>
            {entity === 'page' ? 'The SEO' : `The ${ENTITY_LABELS[entity].toLowerCase()}`} goes back to how it was on {formatWhen(selected?.rev.createdAt)}.
            {entity === 'page' ? ' It goes live right away.' : ' It comes back as a draft, so publish it again when it looks right.'} The current version stays in the history.
          </>
        }
        confirmText={restore.isPending ? 'Restoring...' : 'Restore'}
        isLoading={restore.isPending}
        handleConfirm={doRestore}
      >
        <ErrorBanner error={error} />
      </ConfirmDialog>
    </>
  )
}

/** What changed in `revision` compared with `previous` (null = first version / unknown: every field is shown). */
export function RevisionDiffDialog({ open, onOpenChange, revision, previous }: { open: boolean; onOpenChange: (o: boolean) => void; revision: Revision; previous: Revision | null }) {
  const deleted = revision.action === 'delete'
  // A delete stores the row as it was; show it as "before" with nothing after.
  const changes = deleted ? diffSnapshots(revision.data, null) : diffSnapshots(previous?.data ?? null, revision.data)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {ENTITY_LABELS[revision.entity]} · {ACTION_LABELS[revision.action]}
          </DialogTitle>
          <DialogDescription>
            {revision.actor} · {formatWhen(revision.createdAt)}
            {!previous && !deleted && revision.action !== 'create' && ' · no earlier version to compare, showing every field'}
          </DialogDescription>
        </DialogHeader>
        {changes.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Saved without changes.</p>
        ) : (
          <div className="max-h-[60vh] overflow-y-auto rounded-md border">
            <table className="w-full table-fixed text-sm">
              <thead className="sticky top-0 bg-muted text-left text-xs text-muted-foreground">
                <tr>
                  <th className="w-1/4 px-3 py-2 font-medium">Field</th>
                  <th className="px-3 py-2 font-medium">Before</th>
                  <th className="px-3 py-2 font-medium">After</th>
                </tr>
              </thead>
              <tbody className="divide-y align-top">
                {changes.map((c) => (
                  <tr key={c.field}>
                    <td className="px-3 py-2 font-mono text-xs break-all">{c.field}</td>
                    <td className="px-3 py-2 break-words whitespace-pre-wrap text-red-700/90">{showValue(c.before)}</td>
                    <td className="px-3 py-2 break-words whitespace-pre-wrap text-emerald-800">{showValue(c.after)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
