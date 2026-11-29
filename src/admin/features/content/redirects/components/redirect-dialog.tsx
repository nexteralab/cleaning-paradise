import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import type { z } from 'zod'
import { Button } from '@/admin/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/admin/components/ui/dialog'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage, FormRequired } from '@/admin/components/ui/form'
import { Input } from '@/admin/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/admin/components/ui/select'
import { redirectInput } from '@/lib/content'
import { ErrorBanner } from '../../components/error-banner'
import { useSaveRedirectMutation } from '../../hooks/use-content'
import type { Redirect } from '../../interfaces/content'

type FormIn = z.input<typeof redirectInput>
type FormOut = z.output<typeof redirectInput>
const empty: FormIn = { fromPath: '', toPath: '', status: 301, note: '' }

export function RedirectDialog({ open, onOpenChange, redirect }: { open: boolean; onOpenChange: (o: boolean) => void; redirect: Redirect | null }) {
  const save = useSaveRedirectMutation()
  const [error, setError] = useState<string | null>(null)
  const form = useForm<FormIn, unknown, FormOut>({ resolver: zodResolver(redirectInput), defaultValues: empty, mode: 'onTouched' })

  useEffect(() => {
    if (open) {
      form.reset(redirect ? { fromPath: redirect.fromPath, toPath: redirect.toPath, status: redirect.status === 302 ? 302 : 301, note: redirect.note } : empty)
      setError(null)
    }
  }, [open, redirect, form])

  const close = (o: boolean) => !save.isPending && onOpenChange(o)
  const submit = (body: FormOut) => {
    setError(null)
    save.mutate(
      { id: redirect?.id, body },
      {
        onSuccess: () => {
          toast.success(redirect ? 'Redirect saved' : 'Redirect added')
          onOpenChange(false)
        },
        onError: (e) => setError(e.message),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-lg" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{redirect ? 'Edit redirect' : 'Add redirect'}</DialogTitle>
          <DialogDescription>Send visitors (and Google) from an old address to a new one.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
            <FormField
              control={form.control}
              name="fromPath"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Old path
                    <FormRequired />
                  </FormLabel>
                  <FormControl>
                    <Input autoFocus placeholder="/old-page" disabled={save.isPending} {...field} />
                  </FormControl>
                  <FormDescription>Only the path, without the domain.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="toPath"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Redirect to
                    <FormRequired />
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="/new-page or https://…" disabled={save.isPending} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select value={String(field.value ?? 301)} onValueChange={(v) => v && field.onChange(Number(v))} disabled={save.isPending}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="301">301 · Permanent (moves the Google ranking)</SelectItem>
                      <SelectItem value="302">302 · Temporary</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note</FormLabel>
                  <FormControl>
                    <Input placeholder="Why this redirect exists (optional)" disabled={save.isPending} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <ErrorBanner error={error} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => close(false)} disabled={save.isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending && <Loader2 className="animate-spin" />}
                {save.isPending ? 'Saving...' : redirect ? 'Save' : 'Add redirect'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
