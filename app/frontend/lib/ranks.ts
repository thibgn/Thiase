export type RankGuide = {
  description: string | null
  unlocked: string[]
  locked: string[]
  invitations: string | null
  charis: string | null
  next: string | null
  nextPreview: string | null
  rise: string[] | null
  special?: boolean
}

export const RANK_GUIDES: Record<string, RankGuide> = {
  Ménades: {
    description: 'You just arrived. The cortège begins.',
    unlocked: ['Restaurant', 'Brunch'],
    locked: ['Club', 'Festival', 'Private', 'DJ Boost'],
    invitations: '1 per week',
    charis: null,
    next: 'Thyades',
    nextPreview: 'Club and Festival access, 2 invitations per week, priority notifications, first Charis gifts',
    rise: [
      'Show up. Be present. Be yourself.',
      'Invite someone exceptional. Quality matters more than quantity.',
      'Come back. Regularity is noticed.',
      'Rate your experiences honestly. Your feedback shapes the circle.',
      'Share a venue you loved on your stories. The exchange works both ways.',
    ],
  },
  Thyades: {
    description: 'Initiated. Validated. Active.',
    unlocked: ['Restaurant', 'Brunch', 'Club', 'Festival'],
    locked: ['Private', 'DJ Boost'],
    invitations: '2 per week',
    charis: 'Recognition gifts, quarterly',
    next: 'Renegades',
    nextPreview: 'Private and DJ Boost access, 3 invitations, hotel nights, VIP access, direct line',
    rise: [
      'Be reliable. Confirm, show up, never disappear.',
      'Your invitations reflect on you. Choose wisely.',
      'Recommend a venue you think deserves to be in Thiase.',
      'Share discreetly. What happens in the circle stays in the circle.',
      'The more you give to the network, the more the network gives back.',
    ],
  },
  Renegades: {
    description: 'At the heart of the circle.',
    unlocked: ['Restaurant', 'Brunch', 'Club', 'Festival', 'Private', 'DJ Boost'],
    locked: [],
    invitations: '3 per week',
    charis: 'Hotel nights via partners, permanent VIP access',
    next: 'Olympe',
    nextPreview: 'Annual retreat, birthday in a partner venue, travel, Charis Safety Fund',
    rise: [
      'You are already exceptional. Olympe is not earned, it is recognised.',
      'Those who reach it never asked for it.',
      'Keep giving. Keep showing up. The circle remembers.',
    ],
  },
  Olympe: {
    description: 'Untouchable. The visible summit.',
    unlocked: ['Restaurant', 'Brunch', 'Club', 'Festival', 'Private', 'DJ Boost'],
    locked: [],
    invitations: 'Unlimited',
    charis: 'Annual retreat, birthday venue, travel, Charis Safety Fund access',
    next: 'Thiase',
    nextPreview: 'By invitation only.',
    rise: null,
  },
  Thiase: {
    description: 'You are Thiase.',
    unlocked: [],
    locked: [],
    invitations: null,
    charis: null,
    next: null,
    nextPreview: null,
    rise: null,
    special: true,
  },
}
