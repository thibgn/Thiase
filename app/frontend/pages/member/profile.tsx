import { Link } from '@inertiajs/react'
import { MemberLayout } from '@/components/layouts'
import { ButtonLink, SectionLabel, Divider, StatusChip, EmptyState } from '@/components/ui'
import { EXPERIENCE_LABELS, INVITATION_STATUS_LABELS, formatDate } from '@/lib/labels'
import type { Profile, Quota, Invitation } from '@/types'

type Props = {
  profile: Profile
  quota: Quota
  sent_invitations: Invitation[]
}

function DetailRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
      <span className="text-label uppercase tracking-[0.18em] text-muted">{label}</span>
      <span className={`text-right text-body ${value ? 'text-ink' : 'italic text-whisper'}`}>
        {value || 'Not shared'}
      </span>
    </div>
  )
}

export default function MemberProfile({ profile, quota, sent_invitations }: Props) {
  const preferences = profile.experience_preferences
    .map((key) => EXPERIENCE_LABELS[key]?.label ?? key)
    .join(' · ')

  return (
    <MemberLayout title="Your profile">
      <div className="text-center">
        <SectionLabel>Member</SectionLabel>
        <h1 className="mt-3 font-display text-h1 italic text-ink">
          {profile.full_name || `@${profile.instagram_handle}`}
        </h1>
        {profile.full_name && <p className="mt-1 text-body-sm text-muted">@{profile.instagram_handle}</p>}
      </div>

      {profile.rank && (
        <div className="mt-10 rounded-lg bg-mist px-6 py-7 text-center">
          <SectionLabel>Your circle</SectionLabel>
          <p className="mt-3 font-display text-h2 italic text-gold">{profile.rank.name}</p>
          {profile.rank.description && (
            <p className="mx-auto mt-2 max-w-[280px] text-body-sm italic text-muted">{profile.rank.description}</p>
          )}
          <div className="mx-auto mt-5 h-px w-10 bg-gold-soft" />
          <p className="mt-4 text-body-sm text-muted">
            {quota.weekly > 0 ? (
              <>
                {quota.remaining} of {quota.weekly} invitation{quota.weekly > 1 ? 's' : ''} remaining this week
              </>
            ) : (
              <>Invitations open at the next circle</>
            )}
          </p>
        </div>
      )}

      <section className="mt-12">
        <div className="flex items-baseline justify-between">
          <SectionLabel>Details</SectionLabel>
          <Link href="/member/profile/edit" className="text-micro uppercase tracking-[0.1em] text-muted underline decoration-line-strong underline-offset-4 hover:text-ink">
            Edit
          </Link>
        </div>
        <div className="mt-2">
          <DetailRow label="City" value={profile.city} />
          <DetailRow label="Email" value={profile.email} />
          <DetailRow label="Phone" value={profile.phone_number} />
          <DetailRow label="Experiences" value={preferences || null} />
        </div>
      </section>

      <section className="mt-12">
        <SectionLabel>Your invitations</SectionLabel>
        <div className="mt-2">
          {sent_invitations.length === 0 ? (
            <EmptyState>You have not put anyone forward yet.</EmptyState>
          ) : (
            sent_invitations.map((invitation) => (
              <div key={invitation.id} className="flex items-center justify-between gap-4 border-b border-line py-3">
                <div>
                  <p className="text-body text-ink">@{invitation.instagram_handle}</p>
                  <p className="text-micro text-whisper">{formatDate(invitation.created_at)}</p>
                </div>
                <StatusChip status={invitation.status} label={INVITATION_STATUS_LABELS[invitation.status]} />
              </div>
            ))
          )}
        </div>
        {quota.remaining > 0 && (
          <div className="mt-8">
            <ButtonLink href="/member/invitations/new" full>
              Put someone forward
            </ButtonLink>
          </div>
        )}
      </section>

      <Divider className="mt-12" />
    </MemberLayout>
  )
}
