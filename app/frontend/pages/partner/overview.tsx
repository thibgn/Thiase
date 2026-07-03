import { PartnerLayout } from '@/components/layouts'
import { SectionLabel, Divider } from '@/components/ui'
import { VenueRow } from '@/components/partner'
import type { Venue } from '@/types'

const COUNT_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven']

type Props = {
  venues: Venue[]
  total_granted: number
}

export default function Overview({ venues, total_granted }: Props) {
  const countWord = COUNT_WORDS[venues.length] ?? String(venues.length)
  const addressWord = venues.length === 1 ? 'address' : 'addresses'

  return (
    <PartnerLayout title="Overview" active="overview">
      <SectionLabel>This week</SectionLabel>
      <h1 className="mt-4 font-display text-[clamp(28px,4vw,36px)] italic leading-[1.15] tracking-[0.02em] text-ink">
        {total_granted} profiles granted
      </h1>
      <p className="mt-2.5 max-w-prose text-body-sm text-muted">
        Across {countWord} {addressWord}. Adjust each venue&rsquo;s experiences and your concierge follows.
      </p>
      <Divider className="mt-9 mb-2" />
      {venues.map((venue) => (
        <VenueRow key={venue.id} venue={venue} />
      ))}
      <p className="mt-6 text-micro uppercase tracking-[0.1em] text-whisper">
        Numbers reflect the profiles Thiase will grant this week
      </p>
    </PartnerLayout>
  )
}
