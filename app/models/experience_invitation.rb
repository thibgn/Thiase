class ExperienceInvitation < ApplicationRecord
  STATUSES = %w[pending accepted attended declined cancelled expired].freeze

  # Statuses that occupy a seat and count against the capacity invariant.
  SEATED_STATUSES = %w[accepted attended].freeze

  # Per-slot door validity window, in hours from the venue's midnight (Paris).
  # A guest may check in from `open − 3h` until `close + 2h`; `night` runs to
  # 06:00 the following day (hour 30), with no extra grace tail.
  SLOT_HOURS = {
    "morning" => [ 8, 12 ],
    "lunch" => [ 12, 15 ],
    "afternoon" => [ 15, 18 ],
    "golden_hour" => [ 18, 21 ],
    "dinner" => [ 19, 23 ],
    "night" => [ 22, 30 ]
  }.freeze

  has_secure_token :verification_token, length: 36

  belongs_to :profile
  belongs_to :granted_experience
  belongs_to :invited_by, class_name: "User", optional: true
  has_one :venue, through: :granted_experience

  validates :date, presence: true
  validates :status, inclusion: { in: STATUSES }
  validates :granted_experience_id, uniqueness: { scope: %i[profile_id date] }

  scope :seated, -> { where(status: SEATED_STATUSES) }
  scope :pending, -> { where(status: "pending") }
  scope :accepted, -> { where(status: "accepted") }
  scope :attended, -> { where(status: "attended") }
  scope :for_week, ->(range) { where(date: range) }

  STATUSES.each do |value|
    define_method("#{value}?") { status == value }
  end

  # Admin invites a member to a slot on a day. First to accept wins the seat.
  def self.expire_stale!
    pending.where(date: ...Date.current).update_all(status: "expired", updated_at: Time.current)
  end

  # The member confirms. Capacity is the hard invariant, enforced here under a
  # row-level lock on the granted experience: two members tapping accept at once
  # is exactly the race this guards. Returns true on success, false if the seat
  # filled first (the invitation is expired — the member lost the race).
  def accept!
    return false unless pending?

    granted_experience.with_lock do
      seated = granted_experience.experience_invitations
        .seated.where(date:).where.not(id:).count

      if seated >= granted_experience.capacity_on(date)
        update!(status: "expired")
        return false
      end

      update!(status: "accepted")
    end

    true
  end

  def decline!
    update!(status: "declined") if pending?
  end

  def cancel!
    update!(status: "cancelled") if pending? || accepted?
  end

  # Door check-in. Single use falls out of the state machine — only fires once,
  # from `accepted`.
  def check_in!
    return false unless accepted?

    update!(status: "attended", checked_in_at: Time.current)
    true
  end

  def expire!
    update!(status: "expired") if pending?
  end

  def seat_counts_toward_capacity? = SEATED_STATUSES.include?(status)

  def verification_opens_at
    open_hour, = SLOT_HOURS.fetch(granted_experience.time_slot, [ 18, 23 ])
    midnight + open_hour.hours - 3.hours
  end

  def verification_closes_at
    _, close_hour = SLOT_HOURS.fetch(granted_experience.time_slot, [ 18, 23 ])
    grace = granted_experience.time_slot == "night" ? 0 : 2
    midnight + (close_hour + grace).hours
  end

  def within_verification_window?(now = Time.current)
    now.between?(verification_opens_at, verification_closes_at)
  end

  private

  def midnight
    date.in_time_zone.beginning_of_day
  end
end
