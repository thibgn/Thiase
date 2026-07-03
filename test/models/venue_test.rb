require "test_helper"

class VenueTest < ActiveSupport::TestCase
  test "requires a name and known city and kind" do
    venue = Venue.new(partner_user: users(:partner), name: "", city: "atlantis", kind: "cave")
    assert_not venue.valid?
    assert venue.errors[:name].any?
    assert venue.errors[:city].any?
    assert venue.errors[:kind].any?
  end

  test "valid with known city and kind" do
    venue = Venue.new(partner_user: users(:partner), name: "Chez Nous", city: "london", kind: "hotel")
    assert venue.valid?
  end

  test "weekly granted sums all experiences" do
    assert_equal 12, venues(:aurige).weekly_granted   # dinner 8 + lunch 4
    assert_equal 16, venues(:vantage).weekly_granted
  end

  test "free time slots excludes used ones" do
    assert_equal %w[morning afternoon golden_hour night], venues(:aurige).free_time_slots
  end
end
