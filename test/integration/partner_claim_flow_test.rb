require "test_helper"

class PartnerClaimFlowTest < ActionDispatch::IntegrationTest
  def sign_in_admin
    post login_path, params: { instagram_handle: "thiase.admin", password: "password123" }
  end

  test "admin invites a partner by handle" do
    sign_in_admin
    assert_difference "Invitation.count", 1 do
      post admin_partners_path, params: { instagram_handle: "@New.Partner" }
    end
    assert_redirected_to admin_partners_path

    invitation = Invitation.order(:id).last
    assert_equal "new.partner", invitation.instagram_handle
    assert_equal "partner", invitation.invitee_role
    assert_equal "approved", invitation.status
    assert_equal users(:admin), invitation.created_by
  end

  test "cannot invite a handle that already has an account or open invitation" do
    sign_in_admin
    assert_no_difference "Invitation.count" do
      post admin_partners_path, params: { instagram_handle: "aurige.group" }
    end
    assert_redirected_to new_admin_partner_path

    assert_no_difference "Invitation.count" do
      post admin_partners_path, params: { instagram_handle: "riva.collective" }
    end
    assert_redirected_to new_admin_partner_path
  end

  test "invited partner is recognised on the shared door and offered the claim" do
    post login_path, params: { instagram_handle: "@Riva.Collective" }
    assert_redirected_to login_path

    get login_path
    assert_response :success
    assert_includes response.body, "riva.collective"
  end

  test "the not-you reset backs out of a recognised partner claim" do
    post login_path, params: { instagram_handle: "@Riva.Collective" }
    assert_redirected_to login_path

    get login_path, params: { reset: 1 }
    assert_response :success
    assert_not_includes response.body, "riva.collective"
  end

  test "claim creates the partner account and lands in the empty portal" do
    assert_difference "User.count", 1 do
      post partner_claim_path, params: {
        instagram_handle: "riva.collective",
        password: "a-fine-password",
        password_confirmation: "a-fine-password"
      }
    end
    assert_redirected_to partner_venues_path

    user = User.find_by!(instagram_handle: "riva.collective")
    assert_equal "partner", user.role
    assert_equal "claimed", invitations(:partner_invite).reload.status
    assert_not_nil invitations(:partner_invite).accepted_at

    get partner_venues_path
    assert_response :success
  end

  test "claim refuses a short password and keeps the invitation open" do
    assert_no_difference "User.count" do
      post partner_claim_path, params: {
        instagram_handle: "riva.collective", password: "short", password_confirmation: "short"
      }
    end
    assert_redirected_to login_path
    assert_equal "approved", invitations(:partner_invite).reload.status
  end

  test "claim refuses a handle without an open partner invitation" do
    assert_no_difference "User.count" do
      post partner_claim_path, params: {
        instagram_handle: "nobody.here", password: "a-fine-password", password_confirmation: "a-fine-password"
      }
    end
    assert_redirected_to login_path
  end
end
