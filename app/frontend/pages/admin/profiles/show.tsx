import { Link, useForm } from '@inertiajs/react'
import { AdminLayout } from '@/components/layouts'
import {
  Button,
  InputField,
  SelectField,
  TextAreaField,
  ChoiceRow,
  SectionLabel,
  StatusChip,
  EmptyState,
} from '@/components/ui'
import { EXPERIENCE_LABELS, PROFILE_STATUS_LABELS, INVITATION_STATUS_LABELS, formatDate } from '@/lib/labels'
import type { Profile, Rank, Invitation } from '@/types'

type Props = {
  profile: Profile
  ranks: Rank[]
  statuses: string[]
  experience_options: string[]
  invitations: Invitation[]
  sent_invitations: Invitation[]
}

function InvitationList({ items, empty }: { items: Invitation[]; empty: string }) {
  if (items.length === 0) return <EmptyState>{empty}</EmptyState>
  return (
    <div>
      {items.map((invitation) => (
        <div key={invitation.id} className="flex items-center justify-between gap-4 border-b border-line py-3">
          <div>
            <p className="text-body text-ink">@{invitation.instagram_handle}</p>
            <p className="text-micro text-whisper">
              {invitation.source === 'admin' ? 'By the house' : `Via @${invitation.invited_by?.instagram_handle ?? '?'}`}
              {' · '}
              {formatDate(invitation.created_at)}
            </p>
          </div>
          <StatusChip status={invitation.status} label={INVITATION_STATUS_LABELS[invitation.status]} />
        </div>
      ))}
    </div>
  )
}

export default function AdminProfileShow({ profile, ranks, statuses, experience_options, invitations, sent_invitations }: Props) {
  const form = useForm({
    instagram_handle: profile.instagram_handle,
    full_name: profile.full_name ?? '',
    phone_number: profile.phone_number ?? '',
    email: profile.email ?? '',
    city: profile.city ?? '',
    status: profile.status as string,
    rank_id: profile.rank ? String(profile.rank.id) : '',
    admin_notes: profile.admin_notes ?? '',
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
    form.patch(`/admin/profiles/${profile.id}`)
  }

  return (
    <AdminLayout title={`@${profile.instagram_handle}`} active="profiles">
      <Link href="/admin/profiles" className="text-micro uppercase tracking-[0.1em] text-muted hover:text-ink">
        ← All profiles
      </Link>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-h2 italic text-ink">
            {profile.full_name || `@${profile.instagram_handle}`}
          </h1>
          <p className="mt-1 text-body-sm text-muted">
            @{profile.instagram_handle} · {profile.claimed ? 'Account claimed' : 'Not yet claimed'}
          </p>
        </div>
        <StatusChip status={profile.status} label={PROFILE_STATUS_LABELS[profile.status]} />
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
        <form onSubmit={submit} className="space-y-10">
          <section className="space-y-6">
            <SectionLabel>Identity</SectionLabel>
            <InputField
              label="Instagram handle"
              autoCapitalize="none"
              value={form.data.instagram_handle}
              onChange={(e) => form.setData('instagram_handle', e.target.value)}
              error={form.errors.instagram_handle}
            />
            <div className="grid gap-6 sm:grid-cols-2">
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
            </div>
          </section>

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
                label="Circle"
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

        <aside className="space-y-10">
          <section>
            <SectionLabel>Invitations for this profile</SectionLabel>
            <div className="mt-2">
              <InvitationList items={invitations} empty="No invitations." />
            </div>
          </section>
          <section>
            <SectionLabel>Invitations they sent</SectionLabel>
            <div className="mt-2">
              <InvitationList items={sent_invitations} empty="They have not put anyone forward." />
            </div>
          </section>
        </aside>
      </div>
    </AdminLayout>
  )
}
