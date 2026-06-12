import { Link, useForm } from '@inertiajs/react'
import { MemberLayout } from '@/components/layouts'
import { Button, InputField, ChoiceRow, SectionLabel, Divider } from '@/components/ui'
import { EXPERIENCE_LABELS } from '@/lib/labels'
import type { Profile } from '@/types'

type Props = {
  profile: Profile
  experience_options: string[]
}

export default function MemberEdit({ profile, experience_options }: Props) {
  const form = useForm({
    full_name: profile.full_name ?? '',
    phone_number: profile.phone_number ?? '',
    email: profile.email ?? '',
    city: profile.city ?? '',
    experience_preferences: profile.experience_preferences,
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
    form.patch('/member/profile')
  }

  return (
    <MemberLayout title="Edit profile">
      <div className="text-center">
        <SectionLabel>Your details</SectionLabel>
        <p className="mt-3 font-display text-h2 italic text-ink">@{profile.instagram_handle}</p>
      </div>

      <form onSubmit={submit} className="mt-10 space-y-10">
        <section className="space-y-6">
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
            {experience_options.map((key) => (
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

        <div className="space-y-4">
          <Button type="submit" full processing={form.processing}>
            Save
          </Button>
          <div className="text-center">
            <Link href="/member/profile" className="text-micro uppercase tracking-[0.1em] text-whisper hover:text-muted">
              Cancel
            </Link>
          </div>
        </div>
      </form>
    </MemberLayout>
  )
}
