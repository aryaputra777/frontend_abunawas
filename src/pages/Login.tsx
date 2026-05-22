import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useAuthStore } from '@/store/authStore'

function isValidEmail(value: string) {
  return /^\S+@\S+\.\S+$/.test(value.trim())
}

export default function Login() {
  const navigate = useNavigate()
  const isAuthed = useAuthStore((s) => s.isAuthed)
  const login = useAuthStore((s) => s.login)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState(false)

  const demo = useMemo(() => {
    return { email: 'demo@mockapi.dev', password: 'demo' }
  }, [])

  const emailError = useMemo(() => {
    if (!touched) return null
    if (!email.trim()) return 'Email is required.'
    if (!isValidEmail(email)) return 'Enter a valid email.'
    return null
  }, [email, touched])

  useEffect(() => {
    if (isAuthed) navigate('/app/dashboard', { replace: true })
  }, [isAuthed, navigate])

  return (
    <div className="min-h-dvh bg-zinc-50 px-4 py-10 text-zinc-900">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="text-lg font-semibold">Mock API Tool</div>
          <div className="text-sm text-zinc-600">Sign in to continue (stub)</div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault()
                setTouched(true)
                if (!isValidEmail(email)) return
                login(email)
                navigate('/app/dashboard', { replace: true })
              }}
            >
              <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700">
                This is a stub login. Any email + any password works. Demo: {demo.email} / {demo.password}
              </div>

              <div className="space-y-1">
                <div className="text-xs font-medium text-zinc-700">Email</div>
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  inputMode="email"
                  autoComplete="email"
                />
                {emailError ? <div className="text-xs text-red-600">{emailError}</div> : null}
              </div>

              <div className="space-y-1">
                <div className="text-xs font-medium text-zinc-700">Password</div>
                <Input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  type="password"
                  autoComplete="current-password"
                />
                <div className="text-xs text-zinc-500">Any value works for the prototype.</div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Button type="submit" className="w-full">
                  Sign in
                </Button>
                <Button
                  type="button"
                  className="w-full"
                  variant="secondary"
                  onClick={() => {
                    setEmail(demo.email)
                    setPassword(demo.password)
                    setTouched(true)
                    login(demo.email)
                    navigate('/app/dashboard', { replace: true })
                  }}
                >
                  Use demo
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
