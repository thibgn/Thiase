class Venue < ApplicationRecord
  KINDS = %w[restaurant rooftop club beach_club hotel private_address].freeze
  STATUSES = %w[active paused].freeze

  belongs_to :partner_user, class_name: "User", inverse_of: :venues

  has_many :granted_experiences, -> { order(:created_at, :id) },
    dependent: :destroy, inverse_of: :venue
  has_many :experience_invitations, through: :granted_experiences

  validates :name, presence: true
  validates :city, inclusion: { in: Profile::CITIES }
  validates :kind, inclusion: { in: KINDS }
  validates :status, inclusion: { in: STATUSES }

  def active? = status == "active"

  def weekly_granted
    granted_experiences.sum(&:weekly_granted)
  end

  def free_time_slots
    GrantedExperience::TIME_SLOTS - granted_experiences.map(&:time_slot)
  end
end
