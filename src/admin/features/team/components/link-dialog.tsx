import { Check, Copy, Mail } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/admin/components/ui/button'
import { Input } from '@/admin/components/ui/input'
import type { InviteLink } from '../interfaces/team'

/** Body shown after an invite/reset: the single-use link to share. */
export function InviteLinkView({ invite, name }: { invite: InviteLink; name: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(invite.link)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  const expires = new Date(invite.expiresAt).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
  return (
    <div className="space-y-3">
      {invite.emailed && (
        <p className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          <Mail className="size-4" /> We emailed this link to {name}.
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        {invite.emailed ? 'You can also share it yourself:' : `Send this link to ${name}.`} It works once and expires {expires}.
      </p>
      <div className="flex gap-2">
        <Input readOnly value={invite.link} onFocus={(e) => e.target.select()} className="font-mono text-xs" aria-label="Sign-in link" />
        <Button type="button" variant="outline" onClick={copy} className="shrink-0">
          {copied ? <Check className="text-emerald-600" /> : <Copy />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
    </div>
  )
}
