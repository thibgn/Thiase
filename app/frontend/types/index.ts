export type FlashData = {
  notice?: string
  alert?: string
}

export type Rank = {
  id: number
  name: string
  description: string | null
  weekly_invitation_quota: number
}

export type ProfileStatus = 'invited' | 'active' | 'pending' | 'archived'

export type Profile = {
  id: number
  instagram_handle: string
  full_name: string | null
  phone_number: string | null
  email: string | null
  ville_principale: string | null
  ville_secondaire: string | null
  status: ProfileStatus
  admin_notes: string | null
  experience_preferences: string[]
  languages: string[]
  followers_range: string | null
  rank: Rank | null
  claimed: boolean
  created_at: string
}

export type InvitationStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'claimed'
  | 'expired'
  | 'revoked'

export type Invitation = {
  id: number
  instagram_handle: string
  status: InvitationStatus
  source: 'admin' | 'user'
  invitee_role: 'profile' | 'partner'
  requires_admin_approval: boolean
  invited_by: { id: number; instagram_handle: string; full_name: string | null } | null
  created_at: string
  approved_at: string | null
  accepted_at: string | null
}

export type Quota = {
  weekly: number
  used: number
  remaining: number
}

export type VenueKind = 'restaurant' | 'rooftop' | 'club' | 'beach_club' | 'hotel' | 'private_address'

export type VenueStatus = 'active' | 'paused'

export type TimeSlot = 'morning' | 'lunch' | 'afternoon' | 'golden_hour' | 'dinner' | 'night'

export type OfferKey = 'food' | 'drink' | 'entry' | 'transport'

export type DesiredProfileKey = 'international' | 'social_proof' | 'regularity' | 'discretion' | 'premium'

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export type GrantedExperience = {
  id: number
  time_slot: TimeSlot
  offers: Partial<Record<OfferKey, boolean>>
  desired_profiles: DesiredProfileKey[]
  people_per_day: Partial<Record<DayKey, number>>
  weekly_granted: number
}

export type Venue = {
  id: number
  name: string
  city: string
  kind: VenueKind
  status: VenueStatus
  weekly_granted: number
  experiences_count: number
  experiences?: GrantedExperience[]
}

export type ExperienceInvitationStatus =
  | 'pending'
  | 'accepted'
  | 'attended'
  | 'declined'
  | 'cancelled'
  | 'expired'

export type ExperienceInvitation = {
  id: number
  status: ExperienceInvitationStatus
  date: string
  time_slot: TimeSlot
  offers: Partial<Record<OfferKey, boolean>>
  venue: { id: number; name: string; city: string; kind: VenueKind }
  checked_in_at: string | null
  // Attached only for the owning member on an accepted invitation.
  verify_url?: string
  qr_svg?: string
}

export type Auth = {
  user: { id: number; instagram_handle: string; role: 'admin' | 'profile' | 'partner' }
  profile: { id: number; full_name: string | null; instagram_handle: string } | null
} | null

export type PartnerAccount = {
  id: number
  instagram_handle: string
  venues_count: number
  weekly_granted: number
  created_at: string
}

export type SharedProps = {
  auth: Auth
  flash: FlashData
  godmode?: { instagram_handle: string } | null
}
