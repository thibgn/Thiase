require "test_helper"

class InvitationFlowTest < ActionDispatch::IntegrationTest
  def sign_in(handle)
    post login_path, params: { instagram_handle: handle, password: "password123" }
  end

  test "member with quota requests an invitation pending admin approval" do
    sign_in "marin.member"

    assert_difference "Invitation.count", 1 do
      post member_invitations_path, params: { instagram_handle: "@New.Friend" }
    end
    assert_redirected_to member_profile_path

    invitation = Invitation.order(:id).last
    assert_equal "new.friend", invitation.instagram_handle
    assert_equal "user", invitation.source
    assert_equal "pending", invitation.status
    assert invitation.requires_admin_approval
    assert_equal profiles(:member), invitation.invited_by_profile
  end

  test "member without remaining quota cannot request" do
    sign_in "junior.member" # Ménades rank, quota 0

    assert_no_difference "Invitation.count" do
      post member_invitations_path, params: { instagram_handle: "new.friend" }
    end
    assert_redirected_to new_member_invitation_path
  end

  test "admin approves a request, invitee can then claim" do
    sign_in "thiase.admin"
    invitation = invitations(:pending_request)

    assert_difference "Profile.count", 1 do
      patch approve_admin_invitation_path(invitation)
    end
    assert_redirected_to admin_invitations_path

    delete logout_path
    post claim_path, params: {
      instagram_handle: "hopeful.person",
      password: "secret-pass-1",
      password_confirmation: "secret-pass-1",
      ville_principale: "paris"
    }
    assert_redirected_to member_profile_path
    assert_equal "claimed", invitation.reload.status
  end

  test "admin rejects a request" do
    sign_in "thiase.admin"

    assert_no_difference "Profile.count" do
      patch reject_admin_invitation_path(invitations(:pending_request))
    end
    assert_equal "rejected", invitations(:pending_request).reload.status
  end

  test "member cannot approve invitations" do
    sign_in "marin.member"
    patch approve_admin_invitation_path(invitations(:pending_request))
    assert_redirected_to member_profile_path
    assert_equal "pending", invitations(:pending_request).reload.status
  end

  test "admin creates an invited profile by handle" do
    sign_in "thiase.admin"

    assert_difference [ "Profile.count", "Invitation.count" ], 1 do
      post admin_profiles_path, params: { instagram_handle: "@Fresh.Face", rank_id: ranks(:menades).id }
    end

    profile = Profile.find_by!(instagram_handle: "fresh.face")
    assert profile.claimable?
    assert_equal "approved", profile.invitations.sole.status
    assert_redirected_to admin_profile_path(profile)
  end

  test "admin cannot invite duplicate handle" do
    sign_in "thiase.admin"

    assert_no_difference "Profile.count" do
      post admin_profiles_path, params: { instagram_handle: "marin.member" }
    end
    assert_redirected_to new_admin_profile_path
  end
end
