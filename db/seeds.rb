# Idempotent demo seeds. Safe to run on every deploy.
#
# Demo credentials (override with ENV in production if desired):
#   Admin   — handle: thiase.admin   password: ENV["SEED_ADMIN_PASSWORD"]  (default "thiase-demo-admin")
#   Member  — handle: marin.olympe   password: ENV["SEED_MEMBER_PASSWORD"] (default "thiase-demo-member")

RANKS = [
  { name: "Ménades",   position: 1, weekly_invitation_quota: 1,
    description: "You just arrived. The cortège begins." },
  { name: "Thyades",   position: 2, weekly_invitation_quota: 2,
    description: "Initiated. Validated. Active." },
  { name: "Renegades", position: 3, weekly_invitation_quota: 3,
    description: "At the heart of the circle." },
  { name: "Olympe",    position: 4, weekly_invitation_quota: 100,
    description: "Untouchable. The visible summit." }
].freeze

RANKS.each do |attrs|
  rank = Rank.find_or_initialize_by(name: attrs[:name])
  rank.update!(attrs)
end

admin_password = ENV.fetch("SEED_ADMIN_PASSWORD", "password")
admin = User.find_or_initialize_by(instagram_handle: "marin")
admin.update!(role: "admin", password: admin_password, password_confirmation: admin_password)

# A claimed, active member to log in with directly.
member_password = ENV.fetch("SEED_MEMBER_PASSWORD", "password")
member_user = User.find_or_initialize_by(instagram_handle: "thib")
member_user.update!(role: "profile", password: member_password, password_confirmation: member_password)

member_profile = Profile.find_or_initialize_by(instagram_handle: "thib")
member_profile.update!(
  user: member_user,
  full_name: "Thibaud",
  ville_principale: "paris",
  status: "active",
  rank: Rank.find_by!(name: "Olympe"),
  experience_preferences: %w[club private dj_booth],
)

# A partner (venue owner) — logs in at the shared door (/).
partner_password = ENV.fetch("SEED_PARTNER_PASSWORD", "password")
partner = User.find_or_initialize_by(instagram_handle: "aurige.group")
partner.update!(role: "partner", password: partner_password, password_confirmation: partner_password)

PARTNER_VENUES = [
  { name: "Maison Aurige", city: "paris", kind: "restaurant", experiences: [
    { time_slot: "dinner", offers: { "food" => true, "drink" => true },
      desired_profiles: %w[international premium], people_per_day: { "tue" => 2, "wed" => 2, "thu" => 4 } },
    { time_slot: "lunch", offers: { "food" => true },
      desired_profiles: %w[regularity], people_per_day: { "wed" => 2, "fri" => 2 } }
  ] },
  { name: "Le Vantage", city: "paris", kind: "rooftop", experiences: [
    { time_slot: "golden_hour", offers: { "drink" => true, "entry" => true },
      desired_profiles: %w[international social_proof], people_per_day: { "thu" => 4, "fri" => 6, "sat" => 6 } },
    { time_slot: "night", offers: { "entry" => true, "transport" => true },
      desired_profiles: %w[premium discretion], people_per_day: { "fri" => 6, "sat" => 8 } }
  ] },
  { name: "Villa Ondine", city: "st_tropez", kind: "beach_club", experiences: [
    { time_slot: "afternoon", offers: { "food" => true, "drink" => true, "entry" => true },
      desired_profiles: %w[international social_proof], people_per_day: { "sat" => 6, "sun" => 6 } }
  ] }
].freeze

PARTNER_VENUES.each do |attrs|
  venue = Venue.find_or_initialize_by(partner_user: partner, name: attrs[:name])
  venue.update!(city: attrs[:city], kind: attrs[:kind])

  attrs[:experiences].each do |exp_attrs|
    experience = venue.granted_experiences.find_or_initialize_by(time_slot: exp_attrs[:time_slot])
    next if experience.persisted? # don't overwrite a partner's edits on redeploy

    experience.update!(exp_attrs)
  end
end

# An invited partner waiting to claim their access (try it at /).
unless User.exists?(instagram_handle: "riva.collective") || Invitation.open_for("riva.collective").exists?
  Invitation.create!(
    instagram_handle: "riva.collective",
    invitee_role: "partner",
    source: "admin",
    status: "approved",
    approved_at: Time.current,
    approved_by: admin,
    created_by: admin,
  )
end

# Invited profiles waiting to be claimed (try the claim flow with these handles).
%w[lou.menade noe.thyade].each do |handle|
  profile = Profile.find_or_initialize_by(instagram_handle: handle)

  # If this handle was already claimed in this environment, leave the real
  # profile untouched — never reset it back to "invited" (and never trip the
  # stricter profile validations against legacy data).
  next if profile.user_id

  profile.update!(status: "invited", rank: profile.rank || Rank.entry_rank)

  next if profile.invitations.exists?

  profile.invitations.create!(
    instagram_handle: handle,
    source: "admin",
    status: "approved",
    approved_at: Time.current,
    approved_by: admin,
    created_by: admin,
  )
end

# Demo experience invitations for the seeded member, across every status, so all
# the new screens (member card, week grid, partner guest list, door pass) have
# live data. These are pure demo records — recreated on each run and dated
# relative to today so the credential and its QR stay inside a valid window.
if member_profile
  member_profile.experience_invitations.destroy_all

  aurige = Venue.find_by(partner_user: partner, name: "Maison Aurige")
  vantage = Venue.find_by(partner_user: partner, name: "Le Vantage")
  next_dow = ->(wday) { Date.current + ((wday - Date.current.wday) % 7) }

  demo_experience_invitations = [
    { experience: aurige&.granted_experiences&.find_by(time_slot: "dinner"),
      date: next_dow.call(4), status: "accepted" },
    { experience: vantage&.granted_experiences&.find_by(time_slot: "golden_hour"),
      date: next_dow.call(5), status: "pending" },
    { experience: vantage&.granted_experiences&.find_by(time_slot: "night"),
      date: next_dow.call(6), status: "declined" },
    { experience: aurige&.granted_experiences&.find_by(time_slot: "dinner"),
      date: next_dow.call(4) - 7, status: "attended",
      checked_in_at: (next_dow.call(4) - 7).in_time_zone.change(hour: 20, min: 30) },
    { experience: aurige&.granted_experiences&.find_by(time_slot: "lunch"),
      date: next_dow.call(3) - 7, status: "expired" }
  ]

  demo_experience_invitations.each do |attrs|
    experience = attrs[:experience]
    next unless experience

    ExperienceInvitation.create!(
      profile: member_profile,
      granted_experience: experience,
      date: attrs[:date],
      status: attrs[:status],
      checked_in_at: attrs[:checked_in_at],
      invited_by: admin
    )
  end
end

puts "Seeded #{Rank.count} ranks, #{User.count} users, #{Profile.count} profiles, #{Invitation.count} invitations, #{Venue.count} venues."
puts "Admin login:  marin / #{admin_password == 'password' ? 'password' : '(from SEED_ADMIN_PASSWORD)'}"
puts "Member login: thib / #{member_password == 'password' ? 'password' : '(from SEED_MEMBER_PASSWORD)'}"
puts "Partner login (/): aurige.group / #{partner_password == 'password' ? 'password' : '(from SEED_PARTNER_PASSWORD)'}"
puts "Claimable invited handles: lou.menade, noe.thyade (members) · riva.collective (partner)"
