import { Link, router, useForm } from '@inertiajs/react'
import { AuthLayout } from '@/components/layouts'
import { Button, InputField, ChoiceRow, SectionLabel, Divider } from '@/components/ui'
import { EXPERIENCE_LABELS } from '@/lib/labels'

type Props = {
  handle: string | null
  lookup_done: boolean
  claimable: boolean
  profile: { instagram_handle: string; full_name: string | null; rank_name: string | null } | null
  experience_options: string[]
}

function HandleLookup({ handle, notFound }: { handle: string | null; notFound: boolean }) {
  const form = useForm({ handle: handle ?? '' })

  function submit(e: React.FormEvent) {
    e.preventDefault()
    router.get('/claim', { handle: form.data.handle }, { preserveState: true })
  }

  return (
    <form onSubmit={submit} className="space-y-7">
      <p className="text-center text-body italic text-muted">
        If your name has been put forward, your profile is waiting.
      </p>
      <InputField
        label="Instagram handle"
        placeholder="@yourhandle"
        autoCapitalize="none"
        autoCorrect="off"
        value={form.data.handle}
        onChange={(e) => form.setData('handle', e.target.value)}
        error={notFound ? 'We could not find an open invitation for this handle.' : undefined}
      />
      <Button type="submit" full>
        Find my invitation
      </Button>
    </form>
  )
}

function ClaimForm({ profile, options }: { profile: NonNullable<Props['profile']>; options: string[] }) {
  const form = useForm({
    instagram_handle: profile.instagram_handle,
    password: '',
    password_confirmation: '',
    full_name: profile.full_name ?? '',
    phone_number: '',
    email: '',
    city: '',
    experience_preferences: [] as string[],
  })

  function togglePreference(key: string) {
    const current = form.data.experience_preferences
    form.setData(
      'experience_preferences',
      current.includes(key) ? current.filter((k) => k !== key) : [...current, key],
    )
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    form.post('/claim')
  }

  return (
    <form onSubmit={submit} className="space-y-10">
      <div className="rounded-lg bg-mist px-6 py-6 text-center">
        <SectionLabel>Invitation found</SectionLabel>
        <p className="mt-3 font-display text-h2 italic text-ink">@{profile.instagram_handle}</p>
        {profile.rank_name && (
          <p className="mt-1 text-body-sm text-gold">{profile.rank_name}</p>
        )}
      </div>

      <section className="space-y-6">
        <SectionLabel>Choose a password</SectionLabel>
        <InputField
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          value={form.data.password}
          onChange={(e) => form.setData('password', e.target.value)}
          error={form.errors.password}
        />
        <InputField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={form.data.password_confirmation}
          onChange={(e) => form.setData('password_confirmation', e.target.value)}
          error={form.errors.password_confirmation}
        />
      </section>

      <Divider />

      <section className="space-y-6">
        <SectionLabel>About you — all optional</SectionLabel>
        <InputField
          label="Full name"
          value={form.data.full_name}
          onChange={(e) => form.setData('full_name', e.target.value)}
          error={form.errors.full_name}
        />
        <InputField
          label="City"
          value={form.data.city}
          onChange={(e) => form.setData('city', e.target.value)}
          error={form.errors.city}
        />
        <InputField
          label="Email"
          type="email"
          inputMode="email"
          value={form.data.email}
          onChange={(e) => form.setData('email', e.target.value)}
          error={form.errors.email}
        />
        <InputField
          label="Phone"
          type="tel"
          inputMode="tel"
          value={form.data.phone_number}
          onChange={(e) => form.setData('phone_number', e.target.value)}
          error={form.errors.phone_number}
        />
      </section>

      <Divider />

      <section>
        <SectionLabel>Experiences that interest you</SectionLabel>
        <div className="mt-2">
          {options.map((key) => (
            <ChoiceRow
              key={key}
              label={EXPERIENCE_LABELS[key]?.label ?? key}
              hint={EXPERIENCE_LABELS[key]?.hint}
              selected={form.data.experience_preferences.includes(key)}
              onToggle={() => togglePreference(key)}
            />
          ))}
        </div>
      </section>

      <Button type="submit" full processing={form.processing}>
        Claim my profile
      </Button>
    </form>
  )
}

export default function Claim({ handle, lookup_done, claimable, profile, experience_options }: Props) {
  return (
    <AuthLayout title="Claim your profile" contextLabel="Invitation">
      {claimable && profile ? (
        <ClaimForm profile={profile} options={experience_options} />
      ) : (
        <HandleLookup handle={handle} notFound={lookup_done && !claimable} />
      )}

      <div className="mt-12 text-center">
        <Link href="/login" className="text-micro uppercase tracking-[0.1em] text-whisper hover:text-muted">
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  )
}
