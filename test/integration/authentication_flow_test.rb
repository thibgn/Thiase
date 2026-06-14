require "test_helper"

class AuthenticationFlowTest < ActionDispatch::IntegrationTest
  test "known handle advances to password step" do
    post login_path, params: { instagram_handle: "@Marin.Member" }
    assert_redirected_to login_path

    follow_redirect!
    assert_response :success
    assert_includes response.body, "marin.member"
  end

  test "unknown handle is refused before password" do
    post login_path, params: { instagram_handle: "nobody.here" }
    assert_redirected_to login_path

    follow_redirect!
    assert_response :success
    assert_includes response.body, "We didn't find You yet."
  end

  test "member logs in with handle and password" do
    post login_path, params: { instagram_handle: "@Marin.Member", password: "password123" }
    assert_redirected_to member_profile_path

    get member_profile_path
    assert_response :success
  end

  test "admin logs in and lands on profiles" do
    post login_path, params: { instagram_handle: "thiase.admin", password: "password123" }
    assert_redirected_to admin_profiles_path
  end

  test "wrong password is refused" do
    post login_path, params: { instagram_handle: "marin.member", password: "wrong" }
    assert_redirected_to login_path
  end

  test "member cannot access admin area" do
    post login_path, params: { instagram_handle: "marin.member", password: "password123" }
    get admin_profiles_path
    assert_redirected_to member_profile_path
  end

  test "guest is sent to login" do
    get member_profile_path
    assert_redirected_to login_path
    get admin_profiles_path
    assert_redirected_to login_path
  end

  test "logout clears the session" do
    post login_path, params: { instagram_handle: "marin.member", password: "password123" }
    delete logout_path
    assert_redirected_to login_path
    get member_profile_path
    assert_redirected_to login_path
  end
end
