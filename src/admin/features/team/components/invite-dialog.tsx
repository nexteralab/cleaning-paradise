import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/admin/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/admin/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormRequired } from '@/admin/components/ui/form'
import { Input } from '@/admin/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/admin/components/ui/select'
import { ROLE_INFO, assignableRoles } from '@/admin/lib/permissions'
import { useStaff } from '@/admin/hooks/use-staff'
import { useInviteMutation } from '../hooks/use-team'
import type { InviteLink } from '../interfaces/team'
import { inviteSchema, type InviteSchema } from '../schemas/team'
import { InviteLinkView } from './link-dialog'

export function InviteDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { user } = useStaff()
  const invite = useInviteMutation()
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<InviteLink | null>(null)
  const form = useForm<InviteSchema>({ resolver: zodResolver(inviteSchema), defaultValues: { name: '', email: '', role: 'editor' }, mode: 'onTouched' })

  useEffect(() => {
    if (open) {
      form.reset({ name: '', email: '', role: 'editor' })
      setError(null)
      setResult(null)
    }
  }, [open, form])

  const close = (o: boolean) => !invite.isPending && onOpenChange(o)
  const submit = (v: InviteSchema) => {
    setError(null)
    invite.mutate(v, {
      onSuccess: (r) => {
        setResult(r)
        toast.success(`${v.name} added to the team`)
      },
      onError: (e) => setError(e.message),
    })
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-lg" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{result ? 'Invite ready' : 'Invite a team member'}</DialogTitle>
          <DialogDescription>{result ? 'They set their own password with this link.' : 'They get a link to set their password and sign in.'}</DialogDescription>
        </DialogHeader>
        {result ? (
          <>
            <InviteLinkView invite={result} name={form.getValues('name')} />
            <DialogFooter>
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </DialogFooter>
          </>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Full name
                      <FormRequired />
                    </FormLabel>
                    <FormControl>
                      <Input autoFocus disabled={invite.isPending} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Email
                      <FormRequired />
                    </FormLabel>
                    <FormControl>
                      <Input type="email" disabled={invite.isPending} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange} disabled={invite.isPending}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {assignableRoles(user.role).map((r) => (
                          <SelectItem key={r} value={r}>
                            <div className="grid">
                              <span className="font-medium">{ROLE_INFO[r].label}</span>
                              <span className="text-xs text-muted-foreground">{ROLE_INFO[r].description}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => close(false)} disabled={invite.isPending}>
                  Cancel
                </Button>
                <Button type="submit" disabled={invite.isPending}>
                  {invite.isPending && <Loader2 className="animate-spin" />}
                  {invite.isPending ? 'Inviting...' : 'Create invite'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}
