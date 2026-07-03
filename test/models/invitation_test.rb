require "test_helper"

class InvitationTest < ActiveSupport::TestCase
  test "cannot invite a handle that already has a profile" do
    invitation = Invitation.new(
      instagram_handle: profiles(:member).instagram_handle,
      source: "user", status: "pending", requires_admin_approval: true,
    )
    assert_not invitation.valid?
    assert_match(/already belongs/, invitation.errors[:instagram_handle].first)
  end

  test "cannot invite a handle with an open invitation" do
    invitation = Invitation.new(
      instagram_handle: invitations(:pending_request).instagram_handle,
      source: "user", status: "pending", requires_admin_approval: true,
    )
    assert_not invitation.valid?
    assert_match(/open invitation/, invitation.errors[:instagram_handle].first)
  end

  test "approve! creates an invited profile and marks approved" do
    invitation = invitations(:pending_request)
    admin = users(:admin)

    assert_difference "Profile.count", 1 do
      invitation.approve!(admin)
    end

    invitation.reload
    assert_equal "approved", invitation.status
    assert_equal admin, invitation.approved_by
    assert_not_nil invitation.approved_at

    profile = invitation.profile
    assert_equal "hopeful.person", profile.instagram_handle
    assert_equal "invited", profile.status
    assert profile.claimable?
  end

  test "reject! marks rejected without creating a profile" do
    invitation = invitations(:pending_request)

    assert_no_difference "Profile.count" do
      invitation.reject!(users(:admin))
    end
    assert_equal "rejected", invitation.reload.status
  end

  test "rejects unknown invitee role" do
    invitation = Invitation.new(instagram_handle: "someone.new", invitee_role: "alien")
    assert_not invitation.valid?
    assert invitation.errors[:invitee_role].any?
  end

  test "cannot invite a handle that already has an account" do
    invitation = Invitation.new(
      instagram_handle: users(:partner).instagram_handle,
      invitee_role: "partner", source: "admin", status: "approved",
    )
    assert_not invitation.valid?
    assert_match(/already has an account/, invitation.errors[:instagram_handle].first)
  end

  test "partner claimable by handle finds the open partner invitation" do
    invitation = Invitation.partner_claimable_by_handle("riva.collective")
    assert_equal invitations(:partner_invite), invitation
  end

  test "partner claimable is nil for blank, member, or claimed handles" do
    assert_nil Invitation.partner_claimable_by_handle("")
    # profile invitation, not partner
    assert_nil Invitation.partner_claimable_by_handle("invited.person")
    # a user already exists for this handle
    assert_nil Invitation.partner_claimable_by_handle(users(:partner).instagram_handle)
  end
end
