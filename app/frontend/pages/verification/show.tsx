import { Head, router } from '@inertiajs/react'
import { TIME_SLOT_LABELS, formatExperienceDate, offerSummary } from '@/lib/labels'
import type { OfferKey, TimeSlot } from '@/types'

type Verdict = 'expected' | 'inside' | 'already_inside' | 'not_tonight'

type Props = {
  token: string
  verdict: Verdict
  detail: string
  header: { venue: string; city: string; time_slot: TimeSlot; date: string } | null
  guest: { full_name: string | null; instagram_handle: string; rank: string | null } | null
  offers: Partial<Record<OfferKey, boolean>> | null
  checked_in_at: string | null
}

function timeOf(iso: string | null): string {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

function Guest({ guest }: { guest: NonNullable<Props['guest']> }) {
  return (
    <>
      <p className="mt-7 font-display text-[24px] italic text-ink">
        {guest.full_name || `@${guest.instagram_handle}`}
      </p>
      {guest.full_name && <p className="mt-1 text-body-sm text-whisper">@{guest.instagram_handle}</p>}
    </>
  )
}

export default function DoorPass({ token, verdict, detail, header, guest, offers, checked_in_at }: Props) {
  const markArrived = () => router.post(`/verify/${token}`, {}, { preserveScroll: true })

  return (
    <>
      <Head title="Door · Thiase" />
      <main className="mx-auto flex min-h-screen w-full max-w-[390px] flex-col px-7">
        <header className="pt-10 text-center">
          <p className="font-display text-[22px] italic tracking-[0.06em] text-ink">Thiase</p>
          {header && (
            <>
              <p className="mt-3 text-micro uppercase tracking-[0.18em] text-muted">
                {header.venue} · {TIME_SLOT_LABELS[header.time_slot] ?? header.time_slot}
              </p>
              <p className="mt-[3px] text-micro uppercase tracking-[0.14em] text-whisper">
                {formatExperienceDate(header.date)}
              </p>
            </>
          )}
          <div className="mx-auto mt-[22px] h-px w-12 bg-line" />
        </header>

        <div className="flex-1 pt-12 text-center">
          {verdict === 'expected' && guest && (
            <>
              <p className="font-display text-[42px] italic leading-[1.05] text-ink">Expected.</p>
              <div className="mx-auto mt-[22px] h-px w-8 bg-gold" />
              <Guest guest={guest} />
              {guest.rank && (
                <p className="mt-[9px] text-micro uppercase tracking-[0.18em] text-gold">{guest.rank}</p>
              )}
              <p className="mt-[26px] border-y border-line-faint px-2 py-3 text-body-sm italic text-muted">
                {offers ? offerSummary(offers) : 'An evening on us'}
              </p>
              <button
                type="button"
                onClick={markArrived}
                className="mt-[30px] min-h-[48px] w-full cursor-pointer rounded-sm bg-ink text-body-sm uppercase tracking-[0.14em] text-paper transition-colors duration-200 hover:bg-ink/85"
              >
                Mark arrived
              </button>
            </>
          )}

          {verdict === 'inside' && guest && (
            <>
              <p className="font-display text-[42px] italic leading-[1.05] text-ink">Inside.</p>
              <div className="mx-auto mt-[22px] h-px w-8 bg-gold" />
              <Guest guest={guest} />
              <p className="mt-[26px] text-body-sm italic text-muted">
                Marked at {timeOf(checked_in_at)}. Good evening.
              </p>
            </>
          )}

          {verdict === 'already_inside' && guest && (
            <>
              <p className="font-display text-[42px] italic leading-[1.05] text-muted">Already inside.</p>
              <div className="mx-auto mt-[22px] h-px w-8 bg-line-strong" />
              <Guest guest={guest} />
              <p className="mt-[26px] text-body-sm italic text-muted">
                This card was first shown at {timeOf(checked_in_at)}.
              </p>
            </>
          )}

          {verdict === 'not_tonight' && (
            <>
              <p className="font-display text-[42px] italic leading-[1.05] text-muted">Not tonight.</p>
              <div className="mx-auto mt-[22px] h-px w-8 bg-line-strong" />
              <p className="mx-auto mt-[26px] max-w-[240px] text-body-sm italic text-muted">{detail}</p>
            </>
          )}
        </div>

        <footer className="mt-14 border-t border-line py-5 text-center">
          <p className="text-micro uppercase tracking-[0.1em] text-whisper">By invitation only</p>
        </footer>
      </main>
    </>
  )
}
