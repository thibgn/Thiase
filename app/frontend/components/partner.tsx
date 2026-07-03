import { Link } from '@inertiajs/react'
import type { Venue } from '@/types'
import { StatusChip } from '@/components/ui'
import { CITY_LABELS, VENUE_KIND_LABELS, VENUE_STATUS_LABELS } from '@/lib/labels'

export function venueMeta(venue: Venue): string {
  return `${CITY_LABELS[venue.city] ?? venue.city} · ${VENUE_KIND_LABELS[venue.kind] ?? venue.kind}`
}

export function VenueRow({ venue }: { venue: Venue }) {
  return (
    <Link
      href={`/partner/venues/${venue.id}`}
      className="flex w-full items-center justify-between gap-6 border-b border-line py-5 transition-colors duration-200 hover:border-line-strong"
    >
      <span className="min-w-0">
        <span className="flex items-center gap-3">
          <span className="truncate font-display text-[21px] italic tracking-[0.02em] text-ink">{venue.name}</span>
          <StatusChip status={venue.status} label={VENUE_STATUS_LABELS[venue.status] ?? venue.status} />
        </span>
        <span className="mt-1 block text-micro uppercase tracking-[0.14em] text-muted">{venueMeta(venue)}</span>
      </span>
      <span className="flex flex-none items-center gap-5">
        <span className="text-right">
          <span className="block text-body-sm text-ink">{venue.weekly_granted} granted / wk</span>
          <span className="mt-0.5 block text-micro uppercase text-whisper">
            {venue.experiences_count} {venue.experiences_count === 1 ? 'experience' : 'experiences'}
          </span>
        </span>
        <span aria-hidden className="text-body-sm text-muted">
          →
        </span>
      </span>
    </Link>
  )
}
