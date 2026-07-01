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

export function formatDate(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
