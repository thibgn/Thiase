require "test_helper"

class ClaimFlowTest < ActionDispatch::IntegrationTest
  test "invited handle can claim profile, set password and log back in" do
    post claim_path, params: {
      instagram_handle: "@Invited.Person",
      password: "secret-pass-1",
      password_confirmation: "secret-pass-1",
      full_name: "Lou",
      ville_principale: "paris",
      experience_preferences: %w[club private]
    }
    assert_redirected_to member_profile_path

    profile = profiles(:invited).reload
    assert_equal "active", profile.status
    assert_equal "Lou", profile.full_name
    assert_equal %w[club private], profile.experience_preferences
    assert_not_nil profile.user
    assert_equal "claimed", invitations(:open_admin_invite).reload.status

    delete logout_path
    post login_path, params: { instagram_handle: "invited.person", password: "secret-pass-1" }
    assert_redirected_to member_profile_path
  end

  test "handle without open invitation cannot claim" do
    assert_no_difference "User.count" do
      post claim_path, params: {
        instagram_handle: "nobody.here",
        password: "secret-pass-1",
        password_confirmation: "secret-pass-1"
      }
    end
    assert_redirected_to login_path
  end

  test "already claimed profile cannot be claimed again" do
    assert_no_difference "User.count" do
      post claim_path, params: {
        instagram_handle: "marin.member",
        password: "secret-pass-1",
        password_confirmation: "secret-pass-1"
      }
    end
    assert_redirected_to login_path
  end

  test "short password is refused and nothing is created" do
    assert_no_difference [ "User.count" ] do
      post claim_path, params: {
        instagram_handle: "invited.person",
        password: "short",
        password_confirmation: "short"
      }
    end
    assert_equal "invited", profiles(:invited).reload.status
  end
end
