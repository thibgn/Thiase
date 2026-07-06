class Profile < ApplicationRecord
  STATUSES = %w[invited active pending archived].freeze
  EXPERIENCE_OPTIONS = %w[restaurant brunch club festival private dj_booth].freeze
  CITIES = %w[paris st_tropez cannes monaco london los_angeles].freeze
  DISABLED_CITIES = %w[london los_angeles].freeze
  ENABLED_CITIES = (CITIES - DISABLED_CITIES).freeze
  LANGUAGES = %w[french english spanish italian arabic russian portuguese german mandarin].freeze
  FOLLOWER_RANGES = %w[under_1k from_1k_to_10k from_10k_to_50k from_50k_to_100k over_100k].freeze

  belongs_to :user, optional: true
  belongs_to :rank, optional: true

  has_many :invitations, dependent: :destroy
  has_many :sent_invitations, class_name: "Invitation",
    foreign_key: :invited_by_profile_id, inverse_of: :invited_by_profile, dependent: :nullify
  has_many :experience_invitations, dependent: :destroy

  normalizes :instagram_handle, with: ->(handle) { handle.to_s.strip.delete_prefix("@").downcase }
  normalizes :email, with: ->(email) { email.to_s.strip.downcase.presence }

  validates :instagram_handle, presence: true, uniqueness: true,
    format: { with: /\A[a-z0-9._]+\z/, message: "only letters, numbers, dots and underscores" }
  validates :status, inclusion: { in: STATUSES }
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP }, allow_blank: true
  validates :ville_principale, presence: true, inclusion: { in: ENABLED_CITIES }, unless: -> { status == "invited" }
  validates :ville_principale, inclusion: { in: ENABLED_CITIES }, allow_blank: true, if: -> { status == "invited" }
  validates :ville_secondaire, inclusion: { in: ENABLED_CITIES }, allow_blank: true
  validates :followers_range, inclusion: { in: FOLLOWER_RANGES }, allow_blank: true
  validate :experience_preferences_are_known
  validate :languages_are_known

  scope :by_status, ->(status) { where(status:) if status.present? }
  scope :by_rank, ->(rank_id) { where(rank_id:) if rank_id.present? }
  scope :active_in_city, ->(city) {
    where(status: "active").where("ville_principale = :c OR ville_secondaire = :c", c: city)
  }

  def self.claimable_by_handle(handle)
    return nil if handle.blank?

    profile = includes(:rank).find_by(instagram_handle: handle)
    profile if profile&.claimable? && profile.invitations.where(status: %w[pending approved]).exists?
  end

  def claimable? = status == "invited" && user_id.nil?

  def weekly_invitation_quota = rank&.weekly_invitation_quota.to_i

  def invitations_sent_this_week
    sent_invitations.where(created_at: Time.current.all_week)
      .where.not(status: "revoked").count
  end

  def remaining_weekly_invitations
    [ weekly_invitation_quota - invitations_sent_this_week, 0 ].max
  end

  private

  def experience_preferences_are_known
    return if experience_preferences.blank?
    unless experience_preferences.is_a?(Array) && (experience_preferences - EXPERIENCE_OPTIONS).empty?
      errors.add(:experience_preferences, "contains unknown options")
    end
  end

  def languages_are_known
    return if languages.blank?
    unless languages.is_a?(Array) && (languages - LANGUAGES).empty?
      errors.add(:languages, "contains unknown options")
    end
  end
end
