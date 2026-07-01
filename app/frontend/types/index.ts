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

export type Auth = {
  user: { id: number; instagram_handle: string; role: 'admin' | 'profile' }
  profile: { id: number; full_name: string | null; instagram_handle: string } | null
} | null

export type SharedProps = {
  auth: Auth
  flash: FlashData
}
