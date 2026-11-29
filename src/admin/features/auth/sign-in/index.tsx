import { Brand } from '@/admin/components/brand'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/admin/components/ui/card'
import { SignInForm } from './components/sign-in-form'

export default function SignInPage() {
  return (
    <div className="grid min-h-svh place-items-center bg-sidebar px-4">
      <div className="w-full max-w-sm space-y-6">
        <Brand />
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Sign in</CardTitle>
            <CardDescription>Staff access only.</CardDescription>
          </CardHeader>
          <CardContent>
            <SignInForm />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
