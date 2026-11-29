import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { Brand } from '@/admin/components/brand'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/admin/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/admin/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/admin/components/ui/form'
import { Input } from '@/admin/components/ui/input'
import { authClient } from '@/lib/auth-client'
import { api } from '@/admin/lib/api'

const schema = z
  .object({ password: z.string().min(12, 'Use at least 12 characters').max(128), confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: "Passwords don't match", path: ['confirm'] })

export default function AcceptInvitePage({ token }: { token: string }) {
  const navigate = useNavigate()
  const [show, setShow] = useState(false)
  const invite = useQuery({ queryKey: ['invite', token], queryFn: () => api<{ name: string; email: string }>(`/invite/${token}`), retry: false })
  const accept = useMutation({ mutationFn: (password: string) => api<{ email: string }>(`/invite/${token}`, { body: { password } }), meta: { inlineError: true } })
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { password: '', confirm: '' }, mode: 'onTouched' })

  const submit = ({ password }: z.infer<typeof schema>) =>
    accept.mutate(password, {
      // Sign them straight in with the password they just chose.
      onSuccess: async ({ email }) => {
        const { error } = await authClient.signIn.email({ email, password })
        navigate({ to: error ? '/admin/login' : '/admin' })
      },
    })

  return (
    <div className="grid min-h-svh place-items-center bg-sidebar px-4">
      <div className="w-full max-w-sm space-y-6">
        <Brand />
        <Card>
          {invite.isPending ? (
            <CardContent className="flex justify-center py-10">
              <Loader2 className="animate-spin text-muted-foreground" />
            </CardContent>
          ) : invite.isError ? (
            <CardHeader>
              <CardTitle className="text-lg">Link not valid</CardTitle>
              <CardDescription>{invite.error.message}</CardDescription>
            </CardHeader>
          ) : (
            <>
              <CardHeader>
                <CardTitle className="text-lg">Welcome, {invite.data.name.split(' ')[0]}</CardTitle>
                <CardDescription>Choose a password for {invite.data.email}.</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(submit)} className="grid gap-4">
                    {/* Lets password managers save the right username. */}
                    <input type="email" autoComplete="username" value={invite.data.email} readOnly hidden />
                    {(['password', 'confirm'] as const).map((name) => (
                      <FormField
                        key={name}
                        control={form.control}
                        name={name}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{name === 'password' ? 'New password' : 'Confirm password'}</FormLabel>
                            <div className="relative">
                              <FormControl>
                                <Input type={show ? 'text' : 'password'} autoComplete="new-password" className="pr-10" disabled={accept.isPending} {...field} />
                              </FormControl>
                              {name === 'password' && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setShow((v) => !v)}
                                  aria-label={show ? 'Hide password' : 'Show password'}
                                  aria-pressed={show}
                                  className="absolute top-1/2 right-1 size-8 -translate-y-1/2 text-muted-foreground"
                                >
                                  {show ? <EyeOff /> : <Eye />}
                                </Button>
                              )}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ))}
                    {accept.error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{accept.error.message}</p>}
                    <Button type="submit" className="w-full" disabled={accept.isPending}>
                      {accept.isPending && <Loader2 className="animate-spin" />}
                      Set password and sign in
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
