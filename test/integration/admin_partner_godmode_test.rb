require "test_helper"

class AdminPartnerGodmodeTest < ActionDispatch::IntegrationTest
  def sign_in_admin
    post login_path, params: { instagram_handle: "thiase.admin", password: "password123" }
  end

  def sign_in_partner
    post login_path, params: { instagram_handle: "aurige.group", password: "password123" }
  end

  test "admin without a chosen partner is sent to the partners list" do
    sign_in_admin
    get partner_root_path
    assert_redirected_to admin_partners_path
  end

  test "admin acts for a partner and gets the full portal" do
    sign_in_admin
    post act_as_admin_partner_path(users(:partner))
    assert_redirected_to partner_root_path

    get partner_root_path
    assert_response :success
    assert_includes response.body, '"godmode":{"instagram_handle":"aurige.group"}'

    # create a venue on the partner's behalf
    assert_difference "users(:partner).venues.count", 1 do
      post partner_venues_path, params: { name: "Salon Privé", city: "monaco", kind: "club" }
    end
    venue = users(:partner).venues.order(:id).last
    assert_equal users(:partner), venue.partner_user

    # pause it
    patch toggle_status_partner_venue_path(venue)
    assert_equal "paused", venue.reload.status

    # edit its experiences
    post partner_venue_experiences_path(venues(:aurige))
    assert_response :redirect
  end

  test "stop acting returns the admin to the partners list and closes the portal" do
    sign_in_admin
    post act_as_admin_partner_path(users(:partner))
    delete stop_acting_admin_partners_path
    assert_redirected_to admin_partners_path

    get partner_root_path
    assert_redirected_to admin_partners_path
  end

  test "member cannot enter godmode or list partners" do
    post login_path, params: { instagram_handle: "marin.member", password: "password123" }
    get admin_partners_path
    assert_redirected_to member_profile_path
    post act_as_admin_partner_path(users(:partner))
    assert_redirected_to member_profile_path
  end

  test "partner cannot list partners" do
    sign_in_partner
    get admin_partners_path
    assert_redirected_to partner_root_path
  end

  test "partner toggles their venue status and overview counts only active venues" do
    sign_in_partner

    get partner_root_path
    assert_includes response.body, '"total_granted":28' # aurige 12 + vantage 16

    patch toggle_status_partner_venue_path(venues(:vantage))
    assert_redirected_to partner_venue_path(venues(:vantage))
    assert_equal "paused", venues(:vantage).reload.status

    get partner_root_path
    assert_includes response.body, '"total_granted":12'

    patch toggle_status_partner_venue_path(venues(:vantage))
    assert_equal "active", venues(:vantage).reload.status
  end
end
