require "test_helper"

class GrantedExperienceTest < ActiveSupport::TestCase
  test "time slot must be unique per venue" do
    duplicate = GrantedExperience.new(venue: venues(:aurige), time_slot: "dinner")
    assert_not duplicate.valid?
    assert duplicate.errors[:time_slot].any?

    same_slot_other_venue = GrantedExperience.new(venue: venues(:vantage), time_slot: "dinner")
    assert same_slot_other_venue.valid?
  end

  test "rejects unknown time slot" do
    experience = GrantedExperience.new(venue: venues(:vantage), time_slot: "midnight")
    assert_not experience.valid?
  end

  test "normalizes offers to full boolean shape and drops unknown keys" do
    experience = GrantedExperience.new(venue: venues(:vantage), time_slot: "night",
      offers: { "food" => "1", "bogus" => true })
    assert_equal({ "food" => true, "drink" => false, "entry" => false, "transport" => false }, experience.offers)
  end

  test "normalizes people per day to full week shape" do
    experience = GrantedExperience.new(venue: venues(:vantage), time_slot: "night",
      people_per_day: { "sat" => "3" })
    assert_equal({ "mon" => 0, "tue" => 0, "wed" => 0, "thu" => 0, "fri" => 0, "sat" => 3, "sun" => 0 }, experience.people_per_day)
    assert experience.valid?
  end

  test "rejects negative people per day" do
    experience = GrantedExperience.new(venue: venues(:vantage), time_slot: "night",
      people_per_day: { "sat" => -1 })
    assert_not experience.valid?
  end

  test "rejects unknown desired profiles" do
    experience = GrantedExperience.new(venue: venues(:vantage), time_slot: "night",
      desired_profiles: %w[premium famous])
    assert_not experience.valid?
  end

  test "new experience defaults to empty week and no offers" do
    experience = GrantedExperience.new
    assert_equal 0, experience.weekly_granted
    assert_equal GrantedExperience::OFFER_KEYS.index_with { false }, experience.offers
  end

  test "weekly granted sums the week" do
    assert_equal 8, granted_experiences(:aurige_dinner).weekly_granted
  end
end
