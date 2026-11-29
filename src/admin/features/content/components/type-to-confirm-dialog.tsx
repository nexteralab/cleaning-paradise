import { Check, Copy, Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/admin/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/admin/components/ui/dialog'
import { Input } from '@/admin/components/ui/input'
import { ErrorBanner } from './error-banner'

interface TypeToConfirmDialogProps {
  open: boolean
  onOpenChange: (o: boolean) => void
  title: string
  /** What happens, shown above the input. */
  description: React.ReactNode
  /** Text the user must type (e.g. the post title or the old path). */
  confirmValue: string
  confirmText?: string
  pending: boolean
  error?: string | null
  onConfirm: () => void
}

const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase()

/** Destructive action confirmation: type the name to enable the button (CMS convention, same as CancelJobModal). */
export function TypeToConfirmDialog({ open, onOpenChange, title, description, confirmValue, confirmText = 'Delete', pending, error, onConfirm }: TypeToConfirmDialogProps) {
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const match = confirmValue.length > 0 && norm(text) === norm(confirmValue)
  useEffect(() => {
    if (open) (setText(''), setCopied(false))
  }, [open])

  const submit = () => match && !pending && onConfirm()
  return (
    <Dialog open={open} onOpenChange={(o) => !pending && onOpenChange(o)}>
      <DialogContent className="sm:max-w-lg" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-1">
              <div>{description}</div>
              <p className="font-semibold text-destructive">This can't be undone.</p>
            </div>
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Type{' '}
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded border bg-muted px-1.5 py-0.5 font-mono text-xs break-all text-foreground"
              title="Copy"
              onClick={async () => {
                await navigator.clipboard.writeText(confirmValue)
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              }}
            >
              {confirmValue}
              {copied ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
            </button>{' '}
            to confirm.
          </p>
          <Input autoFocus value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} disabled={pending} />
        </div>
        <ErrorBanner error={error} />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button variant="destructive" disabled={!match || pending} onClick={submit}>
            {pending && <Loader2 className="animate-spin" />}
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
