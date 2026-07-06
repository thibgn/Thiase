require "test_helper"

class AdminExperiencesFlowTest < ActionDispatch::IntegrationTest
  setup do
    post login_path, params: { instagram_handle: "thiase.admin", password: "password123" }
    @experience = granted_experiences(:aurige_dinner)
    @member = profiles(:member) # active, paris
    @date = next_weekday(4).iso8601 # Thursday, capacity 4
  end

  test "the week grid renders" do
    get admin_experiences_path(city: "paris")
    assert_response :success
  end

  test "admin invites a member to a slot" do
    assert_difference -> { ExperienceInvitation.count }, 1 do
      post admin_experience_invitations_path,
        params: { granted_experience_id: @experience.id, profile_id: @member.id, date: @date, city: "paris" }
    end
    invitation = ExperienceInvitation.last
    assert_equal "pending", invitation.status
    assert_equal @member, invitation.profile
  end

  test "admin can over-invite past capacity — no wall" do
    @experience.update!(people_per_day: @experience.people_per_day.merge("thu" => 0))
    # capacity 0 on thu, but pending invitation still allowed
    assert_difference -> { ExperienceInvitation.count }, 1 do
      post admin_experience_invitations_path,
        params: { granted_experience_id: @experience.id, profile_id: @member.id, date: @date, city: "paris" }
    end
  end

  test "a paused venue blocks new invitations" do
    @experience.venue.update!(status: "paused")
    assert_no_difference -> { ExperienceInvitation.count } do
      post admin_experience_invitations_path,
        params: { granted_experience_id: @experience.id, profile_id: @member.id, date: @date, city: "paris" }
    end
  end

  test "admin cancels an invitation" do
    invitation = ExperienceInvitation.create!(profile: @member, granted_experience: @experience, date: @date)
    patch cancel_admin_experience_invitation_path(invitation), params: { city: "paris" }
    assert_equal "cancelled", invitation.reload.status
  end

  private

  def next_weekday(wday)
    date = Date.current
    date += 1 until date.wday == wday
    date
  end
end
