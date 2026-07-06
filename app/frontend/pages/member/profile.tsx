import { useState } from 'react'
import { Link, router } from '@inertiajs/react'
import { MemberLayout } from '@/components/layouts'
import { ButtonLink, SectionLabel, Divider, StatusChip, EmptyState } from '@/components/ui'
import {
  EXPERIENCE_LABELS,
  CITY_LABELS,
  LANGUAGE_LABELS,
  FOLLOWERS_RANGE_LABELS,
  INVITATION_STATUS_LABELS,
  TIME_SLOT_LABELS,
  formatDate,
  formatExperienceDate,
  formatShortDate,
  offerSummary,
} from '@/lib/labels'
import { RANK_GUIDES, type RankGuide } from '@/lib/ranks'
import type { Profile, Quota, Invitation, ExperienceInvitation } from '@/types'

type Props = {
  profile: Profile
  quota: Quota
  sent_invitations: Invitation[]
  experience_invitations: ExperienceInvitation[]
  attended_experiences: ExperienceInvitation[]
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

function accept(id: number) {
  router.patch(`/member/experience_invitations/${id}/accept`, {}, { preserveScroll: true })
}

function decline(id: number) {
  router.patch(`/member/experience_invitations/${id}/decline`, {}, { preserveScroll: true })
}

function PendingCard({ inv }: { inv: ExperienceInvitation }) {
  return (
    <div className="rounded-lg border border-line bg-paper px-[22px] py-5">
      <div className="text-[11px] uppercase tracking-[0.14em] text-muted">
        {TIME_SLOT_LABELS[inv.time_slot]} · {formatExperienceDate(inv.date)}
      </div>
      <div className="mt-1.5 font-display text-[21px] italic text-ink">{inv.venue.name}</div>
      <div className="mt-1 text-body-sm italic text-muted">{offerSummary(inv.offers)}</div>
      <div className="mt-4 flex gap-7 border-t border-line-faint pt-3">
        <button
          type="button"
          onClick={() => accept(inv.id)}
          className="cursor-pointer border-b border-ink pb-0.5 text-[11px] uppercase tracking-[0.14em] text-ink"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => decline(inv.id)}
          className="cursor-pointer pb-0.5 text-[11px] uppercase tracking-[0.14em] text-whisper hover:text-muted"
        >
          Decline
        </button>
      </div>
    </div>
  )
}

function MemberCard({ inv, profile }: { inv: ExperienceInvitation; profile: Profile }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-lg bg-ink px-6 pb-[18px] pt-[22px] text-paper">
      <div className="flex items-baseline justify-between">
        <span className="font-display text-[15px] italic tracking-[0.06em]">Thiase</span>
        <span className="text-[10px] uppercase tracking-[0.16em] text-gold-soft">Member</span>
      </div>
      <div className="my-4 h-px bg-white/15" />
      <div className="font-display text-[22px] italic">{inv.venue.name}</div>
      <div className="mt-1.5 text-[11px] uppercase tracking-[0.14em] text-white/55">
        {TIME_SLOT_LABELS[inv.time_slot]} · {formatExperienceDate(inv.date)}
      </div>
      <div className="mt-2 text-[13px] italic text-white/70">{offerSummary(inv.offers)}</div>

      {open && inv.qr_svg && (
        <div className="mt-[18px] flex flex-col items-center gap-2 border-t border-white/15 pb-1 pt-4">
          <div className="rounded-md bg-paper p-2 [&>svg]:block [&>svg]:h-[116px] [&>svg]:w-[116px]">
            <div dangerouslySetInnerHTML={{ __html: inv.qr_svg }} />
          </div>
          <div className="text-[10px] uppercase tracking-[0.14em] text-white/45">Shown once at the door</div>
        </div>
      )}

      <div className="mt-4 flex items-baseline justify-between border-t border-white/15 pt-3">
        <div>
          <div className="text-[14px]">{profile.full_name || `@${profile.instagram_handle}`}</div>
          <div className="text-[11px] tracking-[0.08em] text-white/45">@{profile.instagram_handle}</div>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="cursor-pointer border-b border-gold-soft pb-0.5 text-[10px] uppercase tracking-[0.14em] text-gold-soft"
        >
          {open ? 'Put away' : 'Present at the door'}
        </button>
      </div>
    </div>
  )
}

function DeclinedLine({ inv }: { inv: ExperienceInvitation }) {
  return (
    <div className="border-y border-line-faint px-0.5 py-3 text-[13px] italic text-whisper">
      {inv.venue.name} — declined. Another evening perhaps.
    </div>
  )
}

function MissedCard({ inv }: { inv: ExperienceInvitation }) {
  return (
    <div className="rounded-lg border border-line-faint bg-wash px-[22px] py-4">
      <div className="text-[11px] uppercase tracking-[0.14em] text-whisper">
        {TIME_SLOT_LABELS[inv.time_slot]} · {formatExperienceDate(inv.date)}
      </div>
      <div className="mt-1.5 text-[13.5px] italic text-muted">
        {inv.venue.name} filled before you answered. Another evening will come.
      </div>
    </div>
  )
}

function MemberExperiences({
  profile,
  invitations,
  attended,
}: {
  profile: Profile
  invitations: ExperienceInvitation[]
  attended: ExperienceInvitation[]
}) {
  if (invitations.length === 0 && attended.length === 0) return null

  return (
    <section className="mt-10">
      <SectionLabel>Experiences</SectionLabel>
      <p className="mt-2 text-body-sm italic text-muted">Where you are expected.</p>

      {invitations.length > 0 && (
        <>
          <p className="mt-6 text-label uppercase tracking-[0.18em] text-muted">Invitations</p>
          <div className="mt-3.5 flex flex-col gap-3.5">
            {invitations.map((inv) => {
              if (inv.status === 'pending') return <PendingCard key={inv.id} inv={inv} />
              if (inv.status === 'accepted') return <MemberCard key={inv.id} inv={inv} profile={profile} />
              if (inv.status === 'declined') return <DeclinedLine key={inv.id} inv={inv} />
              if (inv.status === 'expired') return <MissedCard key={inv.id} inv={inv} />
              return null
            })}
          </div>
        </>
      )}

      {attended.length > 0 && (
        <>
          <p className="mt-7 text-label uppercase tracking-[0.18em] text-muted">Attended</p>
          <div className="mt-0.5">
            {attended.map((inv) => (
              <div
                key={inv.id}
                className="flex items-baseline justify-between gap-3 border-b border-line-faint py-2.5"
              >
                <div>
                  <span className="text-[15px] text-ink">{inv.venue.name}</span>{' '}
                  <span className="text-[11px] uppercase tracking-[0.1em] text-whisper">
                    {TIME_SLOT_LABELS[inv.time_slot]}
                  </span>
                </div>
                <span className="text-[12px] text-whisper">{formatShortDate(inv.date)}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-body-sm italic text-muted">
            {attended.length} evening{attended.length > 1 ? 's' : ''} this season. The circle remembers.
          </p>
        </>
      )}
    </section>
  )
}

export default function MemberProfile({
  profile,
  quota,
  sent_invitations,
  experience_invitations,
  attended_experiences,
}: Props) {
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

      <MemberExperiences
        profile={profile}
        invitations={experience_invitations}
        attended={attended_experiences}
      />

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
