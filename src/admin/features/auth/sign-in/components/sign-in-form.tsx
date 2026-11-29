import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, useRouter } from '@tanstack/react-router'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/admin/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/admin/components/ui/form'
import { Input } from '@/admin/components/ui/input'
import { authClient } from '@/lib/auth-client'
import { signInSchema, type SignInSchema } from '../schemas/sign-in'

export function SignInForm() {
  const navigate = useNavigate()
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const form = useForm<SignInSchema>({ resolver: zodResolver(signInSchema), defaultValues: { email: '', password: '' }, mode: 'onTouched' })
  const pending = form.formState.isSubmitting

  const submit = async (values: SignInSchema) => {
    setError(null)
    const { error } = await authClient.signIn.email(values)
    if (error) return setError(error.status === 429 ? 'Too many attempts. Try again in a minute.' : 'Wrong email or password.')
    // Sin router.refresh() ni recargas: invalidate hace que beforeLoad de
    // /admin/_authenticated vuelva a leer la sesión recién creada.
    await router.invalidate()
    navigate({ to: '/admin', replace: true })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="grid gap-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="username" placeholder="you@cleaningparadisellc.com" disabled={pending} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <div className="relative">
                <FormControl>
                  <Input type={showPassword ? 'text' : 'password'} autoComplete="current-password" className="pr-10" disabled={pending} {...field} />
                </FormControl>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute top-1/2 right-1 size-8 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <Button type="submit" className="mt-1 w-full" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          {pending ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
    </Form>
  )
}
