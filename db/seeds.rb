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
    description: "Untouchable. The visible summit." },
  { name: "Thiase",    position: 5, weekly_invitation_quota: 100,
    description: "You are Thiase." }
].freeze

RANKS.each do |attrs|
  rank = Rank.find_or_initialize_by(name: attrs[:name])
  rank.update!(attrs)
end

admin_password = ENV.fetch("SEED_ADMIN_PASSWORD", "thiase-demo-admin")
admin = User.find_or_initialize_by(instagram_handle: "thiase.admin")
admin.update!(role: "admin", password: admin_password, password_confirmation: admin_password)

# A claimed, active member to log in with directly.
member_password = ENV.fetch("SEED_MEMBER_PASSWORD", "thiase-demo-member")
member_user = User.find_or_initialize_by(instagram_handle: "marin.olympe")
member_user.update!(role: "profile", password: member_password, password_confirmation: member_password)

member_profile = Profile.find_or_initialize_by(instagram_handle: "marin.olympe")
member_profile.update!(
  user: member_user,
  full_name: "Marin",
  city: "Paris",
  status: "active",
  rank: Rank.find_by!(name: "Olympe"),
  experience_preferences: %w[club private dj_booth],
)

# Invited profiles waiting to be claimed (try the claim flow with these handles).
%w[lou.menade noe.thyade].each do |handle|
  profile = Profile.find_or_initialize_by(instagram_handle: handle)
  profile.update!(status: profile.user_id ? profile.status : "invited",
    rank: profile.rank || Rank.entry_rank)

  next if profile.invitations.exists? || profile.user_id

  profile.invitations.create!(
    instagram_handle: handle,
    source: "admin",
    status: "approved",
    approved_at: Time.current,
    approved_by: admin,
    created_by: admin,
  )
end

puts "Seeded #{Rank.count} ranks, #{User.count} users, #{Profile.count} profiles, #{Invitation.count} invitations."
puts "Admin login:  thiase.admin / #{admin_password == 'thiase-demo-admin' ? 'thiase-demo-admin' : '(from SEED_ADMIN_PASSWORD)'}"
puts "Member login: marin.olympe / #{member_password == 'thiase-demo-member' ? 'thiase-demo-member' : '(from SEED_MEMBER_PASSWORD)'}"
puts "Claimable invited handles: lou.menade, noe.thyade"
