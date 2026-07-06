require "test_helper"

class PartnerGuestListTest < ActionDispatch::IntegrationTest
  setup do
    post login_path, params: { instagram_handle: "aurige.group", password: "password123" }
    @venue = venues(:aurige)
    @experience = granted_experiences(:aurige_dinner)
    @date = next_weekday(4)
  end

  test "accepted guests are named, pending guests are not leaked" do
    ExperienceInvitation.create!(profile: profiles(:member), granted_experience: @experience, date: @date, status: "accepted")
    ExperienceInvitation.create!(profile: profiles(:junior), granted_experience: @experience, date: @date, status: "pending")

    get partner_venue_path(@venue)
    assert_response :success
    assert_includes response.body, "marin.member" # accepted → named
    assert_not_includes response.body, "junior.member" # pending → count only
  end

  test "a partner cannot see another partner's venue" do
    get partner_venue_path(venues(:other_venue))
    assert_response :not_found
  end

  private

  def next_weekday(wday)
    date = Date.current
    date += 1 until date.wday == wday
    date
  end
end
