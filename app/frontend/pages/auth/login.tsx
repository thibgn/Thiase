import { useState } from 'react'
import { Link, useForm } from '@inertiajs/react'
import { AuthLayout } from '@/components/layouts'
import { Button, InputField, Divider } from '@/components/ui'

type Props = {
  pending_handle?: string | null
}

export default function Login({ pending_handle }: Props) {
  const [passwordStep, setPasswordStep] = useState(Boolean(pending_handle))
  const form = useForm({ instagram_handle: pending_handle ?? '', password: '' })

  function submit(e: React.FormEvent) {
    e.preventDefault()
    form.post('/login', {
      preserveScroll: true,
      onSuccess: () => {
        if (!passwordStep && form.data.instagram_handle.trim()) setPasswordStep(true)
      },
    })
  }

  function changeHandle() {
    form.clearErrors()
    form.setData('password', '')
    setPasswordStep(false)
  }

  return (
    <AuthLayout title="Sign in" contextLabel="We find you">
      <form onSubmit={submit} className="space-y-7">
        {!passwordStep ? (
          <InputField
            label="Instagram"
            placeholder="@"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            value={form.data.instagram_handle}
            onChange={(e) => form.setData('instagram_handle', e.target.value)}
            error={form.errors.instagram_handle}
          />
        ) : (
          <div className="space-y-7">
            <div className="border-b border-line pb-4 text-center">
              <p className="text-label uppercase tracking-[0.18em] text-muted">Instagram</p>
              <p className="mt-2 font-display text-h2 italic text-ink">@{form.data.instagram_handle.replace(/^@/, '')}</p>
              <button
                type="button"
                onClick={changeHandle}
                className="mt-2 text-micro uppercase tracking-[0.1em] text-muted underline decoration-line-strong underline-offset-4 hover:text-ink"
              >
                Not you?
              </button>
            </div>
            <InputField
              label="Password"
              type="password"
              placeholder="Your password"
              autoComplete="current-password"
              value={form.data.password}
              onChange={(e) => form.setData('password', e.target.value)}
              error={form.errors.password}
              autoFocus
            />
          </div>
        )}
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
