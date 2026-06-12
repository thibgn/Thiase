import { Link, useForm } from '@inertiajs/react'
import { AuthLayout } from '@/components/layouts'
import { Button, InputField, Divider } from '@/components/ui'

export default function Login() {
  const form = useForm({ instagram_handle: '', password: '' })

  function submit(e: React.FormEvent) {
    e.preventDefault()
    form.post('/login')
  }

  return (
    <AuthLayout title="Sign in" contextLabel="Members">
      <form onSubmit={submit} className="space-y-7">
        <InputField
          label="Instagram handle"
          placeholder="@yourhandle"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          value={form.data.instagram_handle}
          onChange={(e) => form.setData('instagram_handle', e.target.value)}
          error={form.errors.instagram_handle}
        />
        <InputField
          label="Password"
          type="password"
          placeholder="Your password"
          autoComplete="current-password"
          value={form.data.password}
          onChange={(e) => form.setData('password', e.target.value)}
          error={form.errors.password}
        />
        <Button type="submit" full processing={form.processing}>
          Enter
        </Button>
      </form>

      <Divider className="my-10" />

      <div className="text-center">
        <p className="text-body-sm text-muted">Received an invitation?</p>
        <Link
          href="/claim"
          className="mt-2 inline-block text-body italic text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
        >
          Claim your profile
        </Link>
      </div>
    </AuthLayout>
  )
}
