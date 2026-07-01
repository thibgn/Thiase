import { Link, useForm } from '@inertiajs/react'
import { MemberLayout } from '@/components/layouts'
import { Button, InputField, SelectField, ChoiceRow, AutocompleteMultiSelect, SectionLabel, Divider } from '@/components/ui'
import { EXPERIENCE_LABELS, CITY_LABELS, LANGUAGE_LABELS, FOLLOWERS_RANGE_LABELS } from '@/lib/labels'
import type { Profile } from '@/types'

type Props = {
  profile: Profile
  experience_options: string[]
  cities: string[]
  disabled_cities: string[]
  languages: string[]
  follower_ranges: string[]
}

export default function MemberEdit({
  profile,
  experience_options,
  cities,
  disabled_cities,
  languages,
  follower_ranges,
}: Props) {
  const form = useForm({
    full_name: profile.full_name ?? '',
    phone_number: profile.phone_number ?? '',
    email: profile.email ?? '',
    ville_principale: profile.ville_principale ?? '',
    ville_secondaire: profile.ville_secondaire ?? '',
    followers_range: profile.followers_range ?? '',
    experience_preferences: profile.experience_preferences,
    languages: profile.languages,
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
          <SelectField
            label="Ville principale"
            required
            value={form.data.ville_principale}
            onChange={(e) => form.setData('ville_principale', e.target.value)}
            error={form.errors.ville_principale}
          >
            <option value="" disabled>
              —
            </option>
            {cities.map((key) => (
              <option key={key} value={key} disabled={disabled_cities.includes(key)}>
                {CITY_LABELS[key] ?? key}
                {disabled_cities.includes(key) ? ' (coming soon)' : ''}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Ville secondaire — optional"
            value={form.data.ville_secondaire}
            onChange={(e) => form.setData('ville_secondaire', e.target.value)}
            error={form.errors.ville_secondaire}
          >
            <option value="">—</option>
            {cities.map((key) => (
              <option key={key} value={key} disabled={disabled_cities.includes(key)}>
                {CITY_LABELS[key] ?? key}
                {disabled_cities.includes(key) ? ' (coming soon)' : ''}
              </option>
            ))}
          </SelectField>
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
          <SelectField
            label="Instagram followers"
            value={form.data.followers_range}
            onChange={(e) => form.setData('followers_range', e.target.value)}
            error={form.errors.followers_range}
          >
            <option value="">—</option>
            {follower_ranges.map((key) => (
              <option key={key} value={key}>
                {FOLLOWERS_RANGE_LABELS[key] ?? key}
              </option>
            ))}
          </SelectField>
        </section>

        <Divider />

        <section>
          <SectionLabel>Languages spoken</SectionLabel>
          <div className="mt-2">
            <AutocompleteMultiSelect
              label="Languages"
              options={languages}
              labels={LANGUAGE_LABELS}
              selected={form.data.languages}
              onChange={(next) => form.setData('languages', next)}
              error={form.errors.languages}
              placeholder="Search a language…"
            />
          </div>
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
