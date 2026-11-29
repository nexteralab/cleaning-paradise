import { CalendarClock, ExternalLink, Loader2, Send, Trash2, Undo2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ConfirmDialog } from '@/admin/components/confirm-dialog'
import { Button } from '@/admin/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/admin/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/admin/components/ui/dialog'
import { Input } from '@/admin/components/ui/input'
import { Label } from '@/admin/components/ui/label'
import useDialogState from '@/admin/hooks/use-dialog-state'
import { useStaff } from '@/admin/hooks/use-staff'
import { ErrorBanner } from '../../components/error-banner'
import type { Post } from '../../interfaces/content'
import { formatWhen } from '../../utils/revisions'
import { PostStatusBadge } from '../components/post-status-badge'
import { postState, toLocalInput } from '../utils/post-status'

export type PublishAction = { status: 'draft' | 'published'; publishedAt: string | null } | 'keep'

interface PublishCardProps {
  /** Saved post (null = new, not saved yet). */
  post: Post | null
  dirty: boolean
  pending: boolean
  error: string | null
  onSave: (action: PublishAction, message: string) => void
  onDelete: () => void
}

/** Status + Save draft / Publish now / Schedule / Unpublish. Publish actions need content.publish. */
export function PublishCard({ post, dirty, pending, error, onSave, onDelete }: PublishCardProps) {
  const staff = useStaff()
  const canEdit = staff.can({ content: ['edit'] })
  const canPublish = staff.can({ content: ['publish'] })
  const scheduleDialog = useDialogState(false)
  const unpublishDialog = useDialogState(false)
  const state = post ? postState(post) : 'draft'
  const [running, setRunning] = useState<string | null>(null)
  useEffect(() => {
    if (!pending) setRunning(null)
  }, [pending])

  const run = (key: string, action: PublishAction, message: string) => (setRunning(key), onSave(action, message))
  const spin = (key: string) => pending && running === key && <Loader2 className="animate-spin" />

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle>Publish</CardTitle>
        {post ? <PostStatusBadge post={post} /> : <span className="text-xs text-muted-foreground">Not saved yet</span>}
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          {state === 'draft' && 'Draft: only staff can see it.'}
          {state === 'scheduled' && <>Goes live on {formatWhen(post?.publishedAt)}.</>}
          {state === 'published' && <>Live since {formatWhen(post?.publishedAt)}.</>}
          {dirty && <span className="block font-medium text-amber-700">You have unsaved changes.</span>}
        </p>
        {state === 'published' && post && (
          <Button variant="outline" size="sm" className="w-full" asChild>
            <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer">
              <ExternalLink /> View on site
            </a>
          </Button>
        )}
        <ErrorBanner error={error} />
        {canEdit && (
          <div className="grid gap-2">
            {state === 'draft' ? (
              <Button variant="outline" disabled={pending} onClick={() => run('draft', { status: 'draft', publishedAt: null }, 'Draft saved')}>
                {spin('draft')} Save draft
              </Button>
            ) : (
              <Button disabled={pending || !dirty} onClick={() => run('keep', 'keep', state === 'published' ? 'Changes are live' : 'Changes saved')}>
                {spin('keep')} Save changes
              </Button>
            )}
            {canPublish && state !== 'published' && (
              <Button disabled={pending} variant={state === 'draft' ? 'default' : 'outline'} onClick={() => run('publish', { status: 'published', publishedAt: new Date().toISOString() }, 'Post published')}>
                {spin('publish') || <Send />} Publish now
              </Button>
            )}
            {canPublish && state !== 'published' && (
              <Button variant="outline" disabled={pending} onClick={scheduleDialog.handleOpen}>
                {spin('schedule') || <CalendarClock />} {state === 'scheduled' ? 'Reschedule' : 'Schedule'}
              </Button>
            )}
            {canPublish && state !== 'draft' && (
              <Button variant="ghost" disabled={pending} onClick={unpublishDialog.handleOpen}>
                {spin('unpublish') || <Undo2 />} Unpublish
              </Button>
            )}
            {post && (
              <Button variant="ghost" className="text-destructive hover:text-destructive" disabled={pending} onClick={onDelete}>
                <Trash2 /> Delete post
              </Button>
            )}
          </div>
        )}
      </CardContent>
      <ScheduleDialog
        open={scheduleDialog.isOpen}
        onOpenChange={scheduleDialog.onOpenChange}
        initial={state === 'scheduled' ? post?.publishedAt : null}
        onConfirm={(iso) => {
          scheduleDialog.handleClose()
          run('schedule', { status: 'published', publishedAt: iso }, `Scheduled for ${formatWhen(iso)}`)
        }}
      />
      <ConfirmDialog
        open={unpublishDialog.isOpen}
        onOpenChange={unpublishDialog.onOpenChange}
        title="Unpublish this post?"
        desc="It goes back to draft and disappears from /blog and from Google. Its URL shows “page not found” until you publish it again."
        confirmText="Unpublish"
        handleConfirm={() => {
          unpublishDialog.handleClose()
          run('unpublish', { status: 'draft', publishedAt: null }, 'Post unpublished')
        }}
      />
    </Card>
  )
}

function ScheduleDialog({ open, onOpenChange, initial, onConfirm }: { open: boolean; onOpenChange: (o: boolean) => void; initial?: string | null; onConfirm: (iso: string) => void }) {
  const [value, setValue] = useState('')
  useEffect(() => {
    if (open) setValue(toLocalInput(initial))
  }, [open, initial])
  const ms = value ? new Date(value).getTime() : NaN
  const invalid = !Number.isFinite(ms) || ms <= Date.now()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Schedule post</DialogTitle>
          <DialogDescription>It shows up on the blog automatically at this date and time (your local time).</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="schedule-at">Publish on</Label>
          <Input id="schedule-at" type="datetime-local" value={value} min={toLocalInput(new Date().toISOString())} onChange={(e) => setValue(e.target.value)} />
          {value && invalid && <p className="text-sm text-destructive">Pick a date and time in the future.</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={invalid} onClick={() => onConfirm(new Date(value).toISOString())}>
            <CalendarClock /> Schedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
