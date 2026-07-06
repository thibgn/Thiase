export const EXPERIENCE_LABELS: Record<string, { label: string; hint: string }> = {
  restaurant: { label: 'Restaurant', hint: 'Tables worth dressing for' },
  brunch: { label: 'Brunch', hint: 'Late mornings, long conversations' },
  club: { label: 'Club', hint: 'After midnight' },
  festival: { label: 'Festival', hint: 'A weekend away from the city' },
  private: { label: 'Private', hint: 'Addresses that are whispered' },
  dj_booth: { label: 'DJ booth', hint: 'Behind the decks' },
}

export const CITY_LABELS: Record<string, string> = {
  paris: 'Paris',
  st_tropez: 'St Tropez',
  cannes: 'Cannes',
  monaco: 'Monaco',
  london: 'London',
  los_angeles: 'Los Angeles',
}

export const LANGUAGE_LABELS: Record<string, string> = {
  french: 'French',
  english: 'English',
  spanish: 'Spanish',
  italian: 'Italian',
  arabic: 'Arabic',
  russian: 'Russian',
  portuguese: 'Portuguese',
  german: 'German',
  mandarin: 'Mandarin',
}

export const FOLLOWERS_RANGE_LABELS: Record<string, string> = {
  under_1k: 'Under 1K',
  from_1k_to_10k: '1K – 10K',
  from_10k_to_50k: '10K – 50K',
  from_50k_to_100k: '50K – 100K',
  over_100k: '100K+',
}

export const PROFILE_STATUS_LABELS: Record<string, string> = {
  invited: 'Invited',
  active: 'Active',
  pending: 'Pending',
  archived: 'Archived',
}

export const INVITATION_STATUS_LABELS: Record<string, string> = {
  pending: 'Awaiting review',
  approved: 'Approved',
  rejected: 'Declined',
  claimed: 'Claimed',
  expired: 'Expired',
  revoked: 'Revoked',
}

// The two meanings of "invitation" must never share copy — this belongs to the
// experience flow (a seat at a venue), not onboarding (a handle joining Thiase).
export const EXPERIENCE_INVITATION_STATUS_LABELS: Record<string, string> = {
  pending: 'Awaiting your reply',
  accepted: 'Confirmed',
  attended: 'Attended',
  declined: 'Declined',
  cancelled: 'Withdrawn',
  expired: 'This evening has filled',
}

export const VENUE_KIND_LABELS: Record<string, string> = {
  restaurant: 'Restaurant',
  rooftop: 'Rooftop',
  club: 'Club',
  beach_club: 'Beach club',
  hotel: 'Hotel',
  private_address: 'Private address',
}

export const VENUE_STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  paused: 'Paused',
}

export const TIME_SLOT_LABELS: Record<string, string> = {
  morning: 'Morning',
  lunch: 'Lunch',
  afternoon: 'Afternoon',
  golden_hour: 'Golden hour',
  dinner: 'Dinner',
  night: 'Night',
}

export const OFFER_LABELS: Record<string, { label: string; hint: string }> = {
  food: { label: 'Food', hint: 'Table & menu' },
  drink: { label: 'Drink', hint: 'Bar & bottles' },
  entry: { label: 'Entry', hint: 'Door & guest list' },
  transport: { label: 'Transport', hint: 'Car & driver' },
}

export const DESIRED_PROFILE_LABELS: Record<string, { label: string; hint: string }> = {
  international: { label: 'International', hint: 'Multilingual, from elsewhere' },
  social_proof: { label: 'Social proof', hint: 'A following that carries' },
  regularity: { label: 'Regularity', hint: 'Returns often, familiar' },
  discretion: { label: 'Discretion', hint: 'Present, never performing' },
  premium: { label: 'Premium', hint: 'The inner circle only' },
}

export const DAY_LABELS: Record<string, string> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
}

export function formatDate(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// "Thursday 9 July" — the experience-flow date voice (no year, weekday named).
export function formatExperienceDate(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

// "9 July" — attended history and compact meta.
export function formatShortDate(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
}

// A quiet prose line from the active offers, e.g. "Drink · Entry".
export function offerSummary(offers: Partial<Record<string, boolean>>): string {
  const active = Object.keys(OFFER_LABELS).filter((key) => offers[key])
  if (active.length === 0) return 'An evening on us'
  return active.map((key) => OFFER_LABELS[key].label).join(' · ')
}
