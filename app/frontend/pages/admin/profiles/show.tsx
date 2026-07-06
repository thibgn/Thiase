import { useState } from 'react'
import { Link, router, useForm } from '@inertiajs/react'
import { AdminLayout } from '@/components/layouts'
import {
  Button,
  InputField,
  SelectField,
  TextAreaField,
  ChoiceRow,
  AutocompleteMultiSelect,
  SectionLabel,
  StatusChip,
  EmptyState,
} from '@/components/ui'
import {
  EXPERIENCE_LABELS,
  CITY_LABELS,
  LANGUAGE_LABELS,
  FOLLOWERS_RANGE_LABELS,
  PROFILE_STATUS_LABELS,
  INVITATION_STATUS_LABELS,
  EXPERIENCE_INVITATION_STATUS_LABELS,
  TIME_SLOT_LABELS,
  formatDate,
  formatShortDate,
} from '@/lib/labels'
import type { Profile, Rank, Invitation, ExperienceInvitation } from '@/types'

type AssignableExperience = { id: number; venue: string; city: string; time_slot: string }

type Props = {
  profile: Profile
  ranks: Rank[]
  statuses: string[]
  experience_options: string[]
  cities: string[]
  disabled_cities: string[]
  languages: string[]
  follower_ranges: string[]
  invitations: Invitation[]
  sent_invitations: Invitation[]
  experience_invitations: ExperienceInvitation[]
  assignable_experiences: AssignableExperience[]
}

function ExperienceHistory({
  profileId,
  invitations,
  assignable,
}: {
  profileId: number
  invitations: ExperienceInvitation[]
  assignable: AssignableExperience[]
}) {
  const [experienceId, setExperienceId] = useState('')
  const [date, setDate] = useState('')

  function invite(e: React.FormEvent) {
    e.preventDefault()
    if (!experienceId || !date) return
    router.post(
      '/admin/experience_invitations',
      { granted_experience_id: experienceId, profile_id: profileId, date, from: 'profile' },
      { preserveScroll: true, onSuccess: () => setDate('') },
    )
  }

  return (
    <section className="mt-10">
      <SectionLabel>Experiences</SectionLabel>
      <div className="mt-3">
        {invitations.length === 0 ? (
          <EmptyState>No experiences yet.</EmptyState>
        ) : (
          invitations.map((inv) => (
            <div key={inv.id} className="flex items-baseline justify-between gap-3 border-b border-line py-2.5">
              <div className="min-w-0">
                <span className="text-body text-ink">{inv.venue.name}</span>{' '}
                <span className="text-micro uppercase tracking-[0.1em] text-whisper">
                  {TIME_SLOT_LABELS[inv.time_slot]}
                </span>
                <p className="text-micro text-muted">{formatShortDate(inv.date)}</p>
              </div>
              <span className="flex-none text-micro uppercase tracking-[0.1em] text-muted">
                {EXPERIENCE_INVITATION_STATUS_LABELS[inv.status]}
              </span>
            </div>
          ))
        )}
      </div>

      {assignable.length > 0 && (
        <form onSubmit={invite} className="mt-5 space-y-3 rounded-lg bg-mist p-5">
          <p className="text-label uppercase tracking-[0.18em] text-muted">Invite to an experience</p>
          <select
            value={experienceId}
            onChange={(e) => setExperienceId(e.target.value)}
            className="block w-full cursor-pointer border-0 border-b border-line bg-transparent py-2 font-serif text-body-sm text-ink focus:border-ink focus:outline-none focus:ring-0"
          >
            <option value="">Choose a slot…</option>
            {assignable.map((exp) => (
              <option key={exp.id} value={String(exp.id)}>
                {exp.venue} — {TIME_SLOT_LABELS[exp.time_slot]} ({CITY_LABELS[exp.city] ?? exp.city})
              </option>
            ))}
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="block w-full border-0 border-b border-line bg-transparent py-2 font-serif text-body-sm text-ink focus:border-ink focus:outline-none focus:ring-0"
          />
          <Button type="submit" variant="quiet" full disabled={!experienceId || !date}>
            Send invitation
          </Button>
        </form>
      )}
    </section>
  )
}

function InvitationList({ items, empty }: { items: Invitation[]; empty: string }) {
  if (items.length === 0) return <EmptyState>{empty}</EmptyState>
  return (
    <div>
      {items.map((invitation) => (
        <div key={invitation.id} className="flex items-center justify-between gap-4 border-b border-line py-3">
          <div>
            <p className="text-body text-ink">@{invitation.instagram_handle}</p>
            <p className="text-micro text-muted">Requested {formatDate(invitation.created_at)}</p>
          </div>
          <StatusChip status={invitation.status} label={INVITATION_STATUS_LABELS[invitation.status]} />
        </div>
      ))}
    </div>
  )
}

function invitationOriginLabel(invitations: Invitation[]) {
  const originInvitation = [...invitations].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  )[0]

  if (!originInvitation) return 'Invited by admin'
  if (originInvitation.source === 'admin') return 'Invited by admin'

  return `Invited by @${originInvitation.invited_by?.instagram_handle ?? 'another profile'}`
}

export default function AdminProfileShow({
  profile,
  ranks,
  statuses,
  experience_options,
  cities,
  disabled_cities,
  languages,
  follower_ranges,
  invitations,
  sent_invitations,
  experience_invitations,
  assignable_experiences,
}: Props) {
  const form = useForm({
    full_name: profile.full_name ?? '',
    phone_number: profile.phone_number ?? '',
    email: profile.email ?? '',
    ville_principale: profile.ville_principale ?? '',
    ville_secondaire: profile.ville_secondaire ?? '',
    followers_range: profile.followers_range ?? '',
    status: profile.status as string,
    rank_id: profile.rank ? String(profile.rank.id) : '',
    admin_notes: profile.admin_notes ?? '',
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
    form.patch(`/admin/profiles/${profile.id}`)
  }

  const originLabel = invitationOriginLabel(invitations)

  return (
    <AdminLayout title={`@${profile.instagram_handle}`} active="profiles">
      <Link href="/admin/profiles" className="text-micro uppercase tracking-[0.1em] text-muted hover:text-ink">
        ← All profiles
      </Link>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-h2 italic text-ink">@{profile.instagram_handle}</h1>
          <p className="mt-1 text-body-sm text-muted">
            {profile.full_name ? `${profile.full_name} · ` : ''}{originLabel}
          </p>
        </div>
        <StatusChip status={profile.status} label={PROFILE_STATUS_LABELS[profile.status]} />
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
        <form onSubmit={submit} className="space-y-10">
          <section className="space-y-6 rounded-lg bg-mist p-6">
            <SectionLabel>Standing</SectionLabel>
            <div className="grid gap-6 sm:grid-cols-2">
              <SelectField
                label="Status"
                value={form.data.status}
                onChange={(e) => form.setData('status', e.target.value)}
                error={form.errors.status}
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {PROFILE_STATUS_LABELS[s] ?? s}
                  </option>
                ))}
              </SelectField>
              <SelectField
                label="Rank"
                value={form.data.rank_id}
                onChange={(e) => form.setData('rank_id', e.target.value)}
                error={form.errors.rank_id}
              >
                <option value="">None</option>
                {ranks.map((r) => (
                  <option key={r.id} value={String(r.id)}>
                    {r.name}
                  </option>
                ))}
              </SelectField>
            </div>
            <TextAreaField
              label="Notes — internal"
              value={form.data.admin_notes}
              onChange={(e) => form.setData('admin_notes', e.target.value)}
              error={form.errors.admin_notes}
            />
          </section>

          <section className="space-y-6">
            <SectionLabel>Identity</SectionLabel>
            <div className="grid gap-6 sm:grid-cols-2">
              <InputField
                label="Full name"
                value={form.data.full_name}
                onChange={(e) => form.setData('full_name', e.target.value)}
                error={form.errors.full_name}
              />
              <SelectField
                label="Ville principale"
                value={form.data.ville_principale}
                onChange={(e) => form.setData('ville_principale', e.target.value)}
                error={form.errors.ville_principale}
              >
                <option value="">—</option>
                {cities.map((key) => (
                  <option key={key} value={key} disabled={disabled_cities.includes(key)}>
                    {CITY_LABELS[key] ?? key}
                    {disabled_cities.includes(key) ? ' (coming soon)' : ''}
                  </option>
                ))}
              </SelectField>
              <SelectField
                label="Ville secondaire"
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
                value={form.data.email}
                onChange={(e) => form.setData('email', e.target.value)}
                error={form.errors.email}
              />
              <InputField
                label="Phone"
                type="tel"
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
            </div>
          </section>

          <section>
            <SectionLabel>Languages</SectionLabel>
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

          <section>
            <SectionLabel>Experiences</SectionLabel>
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

          <Button type="submit" processing={form.processing}>
            Save changes
          </Button>
        </form>

        <aside>
          <section>
            <SectionLabel>People invited by this profile</SectionLabel>
            <div className="mt-2">
              <InvitationList items={sent_invitations} empty="They have not put anyone forward." />
            </div>
          </section>
          <ExperienceHistory
            profileId={profile.id}
            invitations={experience_invitations}
            assignable={assignable_experiences}
          />
        </aside>
      </div>
    </AdminLayout>
  )
}
