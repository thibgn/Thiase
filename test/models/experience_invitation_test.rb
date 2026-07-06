require "test_helper"

class ExperienceInvitationTest < ActiveSupport::TestCase
  setup do
    @experience = granted_experiences(:aurige_dinner) # tue 2, wed 2, thu 4
    @member = profiles(:member)
    @other = profiles(:junior)
    @thursday = next_weekday(4)
  end

  def build(profile: @member, date: @thursday, status: "pending")
    ExperienceInvitation.create!(profile:, granted_experience: @experience, date:, status:)
  end

  test "a verification token is generated at creation" do
    invitation = build
    assert_equal 36, invitation.verification_token.length
  end

  test "one invitation per member per slot per day" do
    build
    dup = ExperienceInvitation.new(profile: @member, granted_experience: @experience, date: @thursday)
    assert_not dup.valid?
  end

  test "accept! transitions pending to accepted within capacity" do
    invitation = build
    assert invitation.accept!
    assert_equal "accepted", invitation.reload.status
  end

  test "accept! only fires from pending" do
    invitation = build(status: "declined")
    assert_not invitation.accept!
    assert_equal "declined", invitation.reload.status
  end

  test "decline!, cancel!, expire! are guarded transitions" do
    assert_equal "declined", build.tap(&:decline!).status
    assert_equal "cancelled", build(profile: @other).tap(&:cancel!).status

    past = build(date: @thursday + 7)
    past.update_column(:date, Date.current - 1)
    past.expire!
    assert_equal "expired", past.reload.status
  end

  test "check_in! only fires once, from accepted" do
    invitation = build
    assert_not invitation.check_in! # still pending
    invitation.accept!
    assert invitation.check_in!
    assert_equal "attended", invitation.reload.status
    assert_not_nil invitation.checked_in_at
    assert_not invitation.check_in! # single use
  end

  test "capacity is a hard invariant — the last seat is won once" do
    @experience.update!(people_per_day: @experience.people_per_day.merge("thu" => 1))

    winner = build(profile: @member)
    loser = build(profile: @other)

    assert winner.accept!, "first to accept takes the only seat"
    assert_not loser.accept!, "second loses the race"
    assert_equal "accepted", winner.reload.status
    assert_equal "expired", loser.reload.status

    seated = @experience.experience_invitations.seated.where(date: @thursday).count
    assert_equal 1, seated
  end

  test "attended seats still count against capacity" do
    @experience.update!(people_per_day: @experience.people_per_day.merge("thu" => 1))
    seated = build(profile: @member)
    seated.accept!
    seated.check_in!

    latecomer = build(profile: @other)
    assert_not latecomer.accept!
  end

  test "expire_stale! sweeps only past pending invitations" do
    stale = build(profile: @member)
    stale.update_column(:date, Date.current - 1)
    future_pending = build(profile: @other, date: @thursday)
    accepted_past = build(profile: @member, date: @thursday + 7)
    accepted_past.accept!
    accepted_past.update_column(:date, Date.current - 2)

    ExperienceInvitation.expire_stale!

    assert_equal "expired", stale.reload.status
    assert_equal "pending", future_pending.reload.status
    assert_equal "accepted", accepted_past.reload.status, "only pending invitations expire"
  end

  test "verification window respects the dinner slot on the venue's day" do
    invitation = build
    open = invitation.verification_opens_at
    close = invitation.verification_closes_at

    assert_not invitation.within_verification_window?(open - 1.minute)
    assert invitation.within_verification_window?(open + 1.minute)
    assert invitation.within_verification_window?(close - 1.minute)
    assert_not invitation.within_verification_window?(close + 1.minute)
  end

  test "night slot window runs to 06:00 the following day" do
    night = @experience.venue.granted_experiences.create!(
      time_slot: "night", people_per_day: { "thu" => 4 }
    )
    invitation = ExperienceInvitation.create!(profile: @member, granted_experience: night, date: @thursday)
    assert_equal 6, invitation.verification_closes_at.hour
    assert_equal @thursday + 1, invitation.verification_closes_at.to_date
  end

  private

  def next_weekday(wday)
    date = Date.current
    date += 1 until date.wday == wday
    date
  end
end
