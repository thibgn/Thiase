export const EXPERIENCE_LABELS: Record<string, { label: string; hint: string }> = {
  restaurant: { label: 'Restaurant', hint: 'Tables worth dressing for' },
  brunch: { label: 'Brunch', hint: 'Late mornings, long conversations' },
  club: { label: 'Club', hint: 'After midnight' },
  festival: { label: 'Festival', hint: 'A weekend away from the city' },
  private: { label: 'Private', hint: 'Addresses that are whispered' },
  dj_booth: { label: 'DJ booth', hint: 'Behind the decks' },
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
