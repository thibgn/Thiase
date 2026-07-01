import { Link } from '@inertiajs/react'
import { MemberLayout } from '@/components/layouts'
import { ButtonLink, SectionLabel, Divider, StatusChip, EmptyState } from '@/components/ui'
import {
  EXPERIENCE_LABELS,
  CITY_LABELS,
  LANGUAGE_LABELS,
  FOLLOWERS_RANGE_LABELS,
  INVITATION_STATUS_LABELS,
  formatDate,
} from '@/lib/labels'
import { RANK_GUIDES, type RankGuide } from '@/lib/ranks'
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
      <span className={`text-right text-body ${value ? 'text-ink' : 'italic text-muted'}`}>
        {value || 'Optional — not shared'}
      </span>
    </div>
  )
}

function InvitationQuota({ quota }: { quota: Quota }) {
  if (quota.weekly >= 100) return <>Unlimited invitations.</>
  if (quota.weekly <= 0) return <>Invitations open at the next rank.</>

  return (
    <>
      {quota.remaining} of {quota.weekly} invitation{quota.weekly > 1 ? 's' : ''} remaining this week.
    </>
  )
}

function RankPill({ children, muted = false }: { children: string; muted?: boolean }) {
  return (
    <span
      className={`inline-flex border px-2.5 py-1 text-micro uppercase tracking-[0.1em] ${
        muted ? 'border-line text-whisper' : 'border-gold text-gold bg-gold/10'
      }`}
    >
      {children}
    </span>
  )
}

function RankGuideCard({ guide }: { guide: RankGuide }) {
  if (guide.special) {
    return <p className="mt-6 text-body-sm italic text-muted">{guide.description}</p>
  }

  return (
    <div className="mt-7 space-y-6 text-left">
      <div>
        <SectionLabel>Perks now</SectionLabel>
        <div className="mt-3 flex flex-wrap gap-2">
          {guide.unlocked.map((perk) => (
            <RankPill key={perk}>{perk}</RankPill>
          ))}
          {guide.locked.map((perk) => (
            <RankPill key={perk} muted>
              {perk}
            </RankPill>
          ))}
        </div>
        <div className="mt-4 space-y-2 border-y border-line py-3 text-body-sm text-muted">
          {guide.invitations && (
            <p>
              <span className="text-ink">Invitations</span> {guide.invitations}
            </p>
          )}
          {guide.charis && (
            <p>
              <span className="text-ink">Charis</span> {guide.charis}
            </p>
          )}
        </div>
      </div>

      {guide.next && (
        <div className="border-t border-line pt-5">
          <SectionLabel>Next — {guide.next}</SectionLabel>
          {guide.nextPreview && <p className="mt-2 text-body-sm italic text-muted">{guide.nextPreview}</p>}
        </div>
      )}

      {guide.rise && (
        <div className="border-t border-line pt-5">
          <SectionLabel>How to rise</SectionLabel>
          <div className="mt-3 space-y-3">
            {guide.rise.map((item) => (
              <div key={item} className="flex gap-3 border-b border-line/70 pb-3 text-body-sm text-muted">
                <span className="text-whisper">—</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function MemberProfile({ profile, quota, sent_invitations }: Props) {
  const preferences = profile.experience_preferences
    .map((key) => EXPERIENCE_LABELS[key]?.label ?? key)
    .join(' · ')
  const spokenLanguages = profile.languages.map((key) => LANGUAGE_LABELS[key] ?? key).join(' · ')
  const rankGuide = profile.rank ? RANK_GUIDES[profile.rank.name] : null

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
        <div className="mt-8 rounded-lg bg-mist px-6 py-7 text-center">
          <SectionLabel>Your rank</SectionLabel>
          <p className="mt-3 font-display text-h2 italic text-gold">{profile.rank.name}</p>
          {(rankGuide?.description || profile.rank.description) && (
            <p className="mx-auto mt-2 max-w-[280px] text-body-sm italic text-muted">
              {rankGuide?.description || profile.rank.description}
            </p>
          )}
          {rankGuide && <RankGuideCard guide={rankGuide} />}
        </div>
      )}

      <section className="mt-10">
        <div className="flex items-center justify-between gap-4">
          <SectionLabel>Details</SectionLabel>
          <Link
            href="/member/profile/edit"
            className="inline-flex min-h-[36px] items-center border border-line-strong px-3 py-1.5 text-micro uppercase tracking-[0.1em] text-muted transition-colors hover:border-ink hover:text-ink"
          >
            Edit
          </Link>
        </div>
        <div className="mt-3">
          <DetailRow label="Ville principale" value={profile.ville_principale ? CITY_LABELS[profile.ville_principale] ?? profile.ville_principale : null} />
          <DetailRow label="Ville secondaire" value={profile.ville_secondaire ? CITY_LABELS[profile.ville_secondaire] ?? profile.ville_secondaire : null} />
          <DetailRow label="Email" value={profile.email} />
          <DetailRow label="Phone" value={profile.phone_number} />
          <DetailRow
            label="Followers"
            value={profile.followers_range ? FOLLOWERS_RANGE_LABELS[profile.followers_range] ?? profile.followers_range : null}
          />
          <DetailRow label="Languages" value={spokenLanguages || null} />
          <DetailRow label="Experiences" value={preferences || null} />
        </div>
      </section>

      <section className="mt-10">
        <SectionLabel>Inner circle</SectionLabel>
        <p className="mt-2 text-body-sm italic text-muted">
          <InvitationQuota quota={quota} />
        </p>
        <div className="mt-3">
          {sent_invitations.length === 0 ? (
            <EmptyState>You have not put anyone forward yet.</EmptyState>
          ) : (
            sent_invitations.map((invitation) => (
              <div key={invitation.id} className="flex items-center justify-between gap-4 border-b border-line py-3">
                <div>
                  <p className="text-body text-ink">@{invitation.instagram_handle}</p>
                  <p className="text-micro text-muted">Requested {formatDate(invitation.created_at)}</p>
                </div>
                <StatusChip status={invitation.status} label={INVITATION_STATUS_LABELS[invitation.status]} />
              </div>
            ))
          )}
        </div>
        {quota.remaining > 0 && (
          <div className="mt-7">
            <p className="mb-3 text-center text-body-sm italic text-muted">
              Invite someone into your circle for review.
            </p>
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
