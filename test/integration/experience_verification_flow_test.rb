require "test_helper"

class ExperienceVerificationFlowTest < ActionDispatch::IntegrationTest
  setup do
    @experience = granted_experiences(:aurige_dinner) # capacity: tue 2, wed 2, thu 4
    @profile = profiles(:member)
    @date = next_weekday(4) # a Thursday, capacity 4
    @invitation = ExperienceInvitation.create!(
      profile: @profile, granted_experience: @experience, date: @date, status: "accepted"
    )
  end

  test "GET renders the pass and never mutates" do
    travel_to @date.in_time_zone.change(hour: 20) do
      get verify_path(token: @invitation.verification_token)
      assert_response :success
      assert_equal "accepted", @invitation.reload.status
      assert_nil @invitation.checked_in_at
    end
  end

  test "POST inside the window checks the guest in" do
    travel_to @date.in_time_zone.change(hour: 20) do
      post verify_path(token: @invitation.verification_token)
      assert_response :success
    end
    assert_equal "attended", @invitation.reload.status
    assert_not_nil @invitation.checked_in_at
  end

  test "POST outside the window does not check in" do
    travel_to (@date - 2).in_time_zone.change(hour: 12) do
      post verify_path(token: @invitation.verification_token)
      assert_response :success
    end
    assert_equal "accepted", @invitation.reload.status
  end

  test "unknown token renders the not-tonight pass without error" do
    get verify_path(token: "nope-nope-nope")
    assert_response :success
  end

  private

  def next_weekday(wday)
    date = Date.current
    date += 1 until date.wday == wday
    date
  end
end
