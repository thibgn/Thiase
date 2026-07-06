require "test_helper"

class MemberExperiencesFlowTest < ActionDispatch::IntegrationTest
  setup do
    post login_path, params: { instagram_handle: "marin.member", password: "password123" }
    @experience = granted_experiences(:aurige_dinner)
    @member = profiles(:member)
    @date = next_weekday(4) # Thursday
    @invitation = ExperienceInvitation.create!(profile: @member, granted_experience: @experience, date: @date)
  end

  test "member accepts and the experiences screen renders with a QR credential" do
    patch accept_member_experience_invitation_path(@invitation)
    assert_redirected_to member_experiences_path
    assert_equal "accepted", @invitation.reload.status

    get member_experiences_path
    assert_response :success
    assert_includes response.body, "verify" # the QR encodes the verify URL
  end

  test "member declines" do
    patch decline_member_experience_invitation_path(@invitation)
    assert_equal "declined", @invitation.reload.status
  end

  test "losing the acceptance race expires the invitation gracefully" do
    @experience.update!(people_per_day: @experience.people_per_day.merge("thu" => 1))
    ExperienceInvitation.create!(profile: profiles(:junior), granted_experience: @experience, date: @date, status: "accepted")

    patch accept_member_experience_invitation_path(@invitation)
    assert_equal "expired", @invitation.reload.status
  end

  test "a member cannot act on another member's invitation" do
    other = ExperienceInvitation.create!(profile: profiles(:junior), granted_experience: @experience, date: @date)
    patch accept_member_experience_invitation_path(other)
    assert_response :not_found
    assert_equal "pending", other.reload.status
  end

  private

  def next_weekday(wday)
    date = Date.current
    date += 1 until date.wday == wday
    date
  end
end
