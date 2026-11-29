import { Check, Copy, Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/admin/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/admin/components/ui/dialog'
import { Input } from '@/admin/components/ui/input'
import { useDeactivateMutation, useResetLinkMutation } from '../hooks/use-team'
import type { InviteLink, Member } from '../interfaces/team'
import { InviteLinkView } from './link-dialog'

interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  member: Member
}

const ErrorBanner = ({ error }: { error: string | null }) =>
  error ? <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null

/** New single-use sign-in link (pending invite or forgotten password). Signs them out everywhere. */
export function ResetLinkDialog({ open, onOpenChange, member }: Props) {
  const reset = useResetLinkMutation()
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<InviteLink | null>(null)
  useEffect(() => {
    if (open) (setError(null), setResult(null))
  }, [open])
  const pending = member.status === 'invited' || member.status === 'invite_expired'

  return (
    <Dialog open={open} onOpenChange={(o) => !reset.isPending && onOpenChange(o)}>
      <DialogContent className="sm:max-w-lg" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{pending ? 'Resend invite' : 'Reset password'}</DialogTitle>
          <DialogDescription>
            {pending
              ? `Create a fresh invite link for ${member.name}. Older links stop working.`
              : `${member.name} is signed out on every device and sets a new password with the link.`}
          </DialogDescription>
        </DialogHeader>
        {result ? <InviteLinkView invite={result} name={member.name} /> : <ErrorBanner error={error} />}
        <DialogFooter>
          {result ? (
            <Button onClick={() => onOpenChange(false)}>Done</Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={reset.isPending}>
                Cancel
              </Button>
              <Button
                disabled={reset.isPending}
                onClick={() => (setError(null), reset.mutate(member.id, { onSuccess: setResult, onError: (e) => setError(e.message) }))}
              >
                {reset.isPending && <Loader2 className="animate-spin" />}
                Create link
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const normalize = (s: string) => s.trim().toLowerCase()

/** Destructive: type the member's name (same pattern as Pharmarket's delete modal). */
export function DeactivateDialog({ open, onOpenChange, member }: Props) {
  const deactivate = useDeactivateMutation()
  const [error, setError] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const isMatch = normalize(text) === normalize(member.name) && member.name.length > 0
  useEffect(() => {
    if (!open) (setText(''), setCopied(false), setError(null))
  }, [open, member.id])

  const submit = () => {
    if (!isMatch || deactivate.isPending) return
    setError(null)
    deactivate.mutate(member.id, {
      onSuccess: () => {
        toast.success(`${member.name} can no longer sign in`)
        onOpenChange(false)
      },
      onError: (e) => setError(e.message),
    })
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !deactivate.isPending && onOpenChange(o)}>
      <DialogContent
        className="sm:max-w-lg"
        onInteractOutside={(e) => e.preventDefault()}
        onKeyDown={(e) => e.key === 'Enter' && (e.metaKey || e.ctrlKey) && submit()}
      >
        <DialogHeader>
          <DialogTitle>Deactivate member</DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-1">
              <p>
                <span className="font-medium text-foreground">{member.name}</span> is signed out right away and can't sign in again. Their history stays.
              </p>
              <p className="text-xs">You can reactivate them later.</p>
            </div>
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Type{' '}
            <button
              type="button"
              onClick={async () => (await navigator.clipboard.writeText(member.name), setCopied(true), setTimeout(() => setCopied(false), 1500))}
              className="inline-flex items-center gap-1 rounded border bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground"
            >
              {member.name}
              {copied ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
            </button>{' '}
            to confirm.
          </p>
          <Input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Member name" disabled={deactivate.isPending} />
        </div>
        <ErrorBanner error={error} />
        <DialogFooter>
          <Button variant="destructive" onClick={submit} disabled={!isMatch || deactivate.isPending}>
            {deactivate.isPending && <Loader2 className="animate-spin" />}
            {deactivate.isPending ? 'Deactivating...' : 'Deactivate member'}
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={deactivate.isPending}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
