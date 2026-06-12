class Rank < ApplicationRecord
  has_many :profiles, dependent: :nullify

  validates :name, presence: true, uniqueness: true
  validates :position, presence: true, numericality: { only_integer: true }
  validates :weekly_invitation_quota, presence: true,
    numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  scope :ordered, -> { order(:position) }

  def self.entry_rank = ordered.first
end
