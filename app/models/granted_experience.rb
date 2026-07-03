class GrantedExperience < ApplicationRecord
  TIME_SLOTS = %w[morning lunch afternoon golden_hour dinner night].freeze
  OFFER_KEYS = %w[food drink entry transport].freeze
  DESIRED_PROFILES = %w[international social_proof regularity discretion premium].freeze
  DAY_KEYS = %w[mon tue wed thu fri sat sun].freeze

  belongs_to :venue, inverse_of: :granted_experiences

  attribute :offers, default: -> { OFFER_KEYS.index_with { false } }
  attribute :people_per_day, default: -> { DAY_KEYS.index_with { 0 } }

  normalizes :offers, with: ->(offers) {
    source = offers.to_h.stringify_keys
    OFFER_KEYS.index_with { |key| [ true, "true", "1", 1 ].include?(source[key]) }
  }
  normalizes :people_per_day, with: ->(days) {
    source = days.to_h.stringify_keys
    DAY_KEYS.index_with { |key| source[key].to_i }
  }
  normalizes :desired_profiles, with: ->(profiles) { Array(profiles).map(&:to_s).uniq }

  validates :time_slot, inclusion: { in: TIME_SLOTS }, uniqueness: { scope: :venue_id }
  validate :desired_profiles_are_known
  validate :people_per_day_is_non_negative

  def weekly_granted
    people_per_day.values.sum(&:to_i)
  end

  private

  def desired_profiles_are_known
    unless desired_profiles.is_a?(Array) && (desired_profiles - DESIRED_PROFILES).empty?
      errors.add(:desired_profiles, "contains unknown options")
    end
  end

  def people_per_day_is_non_negative
    if people_per_day.values.any? { |count| count.to_i.negative? }
      errors.add(:people_per_day, "must be zero or more people")
    end
  end
end
