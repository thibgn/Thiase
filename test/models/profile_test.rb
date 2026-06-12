require "test_helper"

class ProfileTest < ActiveSupport::TestCase
  test "normalizes instagram handle" do
    profile = Profile.new(instagram_handle: " @Some.Handle ")
    assert_equal "some.handle", profile.instagram_handle
  end

  test "rejects invalid handle characters" do
    profile = Profile.new(instagram_handle: "bad handle!")
    assert_not profile.valid?
    assert profile.errors[:instagram_handle].any?
  end

  test "rejects unknown experience preferences" do
    profile = profiles(:member)
    profile.experience_preferences = %w[club skydiving]
    assert_not profile.valid?
  end

  test "accepts known experience preferences" do
    profile = profiles(:member)
    profile.experience_preferences = %w[club private]
    assert profile.valid?
  end

  test "claimable only when invited and unclaimed" do
    assert profiles(:invited).claimable?
    assert_not profiles(:member).claimable?
  end

  test "weekly quota accounting" do
    member = profiles(:member)
    assert_equal 3, member.weekly_invitation_quota
    assert_equal 1, member.invitations_sent_this_week # pending_request fixture
    assert_equal 2, member.remaining_weekly_invitations
  end

  test "quota is zero without a rank" do
    profile = Profile.new(instagram_handle: "rankless")
    assert_equal 0, profile.weekly_invitation_quota
  end
end
