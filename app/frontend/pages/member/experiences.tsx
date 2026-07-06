import { useState } from 'react'
import { router } from '@inertiajs/react'
import { MemberLayout } from '@/components/layouts'
import { SectionLabel, EmptyState } from '@/components/ui'
import { TIME_SLOT_LABELS, formatExperienceDate, formatShortDate, offerSummary } from '@/lib/labels'
import type { ExperienceInvitation } from '@/types'

type Holder = { full_name: string | null; instagram_handle: string }

type Props = {
  holder: Holder
  experience_invitations: ExperienceInvitation[]
  attended_experiences: ExperienceInvitation[]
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

function MemberCard({ inv, holder }: { inv: ExperienceInvitation; holder: Holder }) {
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
          <div className="text-[14px]">{holder.full_name || `@${holder.instagram_handle}`}</div>
          <div className="text-[11px] tracking-[0.08em] text-white/45">@{holder.instagram_handle}</div>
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

export default function MemberExperiences({ holder, experience_invitations, attended_experiences }: Props) {
  const invitations = experience_invitations
  const attended = attended_experiences

  return (
    <MemberLayout title="Experiences">
      <div className="text-center">
        <SectionLabel>Experiences</SectionLabel>
        <p className="mt-2 text-body-sm italic text-muted">Where you are expected.</p>
      </div>

      {invitations.length === 0 && attended.length === 0 ? (
        <div className="mt-8">
          <EmptyState>No invitations at the moment. The circle will call.</EmptyState>
        </div>
      ) : (
        <>
          {invitations.length > 0 && (
            <section className="mt-8">
              <p className="text-label uppercase tracking-[0.18em] text-muted">Invitations</p>
              <div className="mt-3.5 flex flex-col gap-3.5">
                {invitations.map((inv) => {
                  if (inv.status === 'pending') return <PendingCard key={inv.id} inv={inv} />
                  if (inv.status === 'accepted') return <MemberCard key={inv.id} inv={inv} holder={holder} />
                  if (inv.status === 'declined') return <DeclinedLine key={inv.id} inv={inv} />
                  if (inv.status === 'expired') return <MissedCard key={inv.id} inv={inv} />
                  return null
                })}
              </div>
            </section>
          )}

          {attended.length > 0 && (
            <section className="mt-9">
              <p className="text-label uppercase tracking-[0.18em] text-muted">Attended</p>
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
            </section>
          )}
        </>
      )}
    </MemberLayout>
  )
}
