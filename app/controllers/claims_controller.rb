# frozen_string_literal: true

# Claiming an invited profile: the invitee looks themselves up by Instagram
# handle on the login page, then sets a password and completes their profile
# in one step, inline in that same flow.
class ClaimsController < InertiaController
  def create
    handle = Profile.normalize_value_for(:instagram_handle, params[:instagram_handle])
    profile = Profile.claimable_by_handle(handle)

    if profile.nil?
      session.delete(:claim_handle)
      return redirect_to login_path, inertia: { errors: { instagram_handle: [ "This handle has no open invitation." ] } }
    end

    user = User.new(instagram_handle: handle, role: "profile",
      password: params[:password], password_confirmation: params[:password_confirmation])

    profile.assign_attributes(claim_profile_params.merge(user:, status: "active"))

    ActiveRecord::Base.transaction do
      user.save!
      profile.save!
      profile.invitations.where(status: %w[pending approved]).find_each do |invitation|
        invitation.update!(status: "claimed", accepted_at: Time.current)
      end
    end

    session.delete(:claim_handle)
    sign_in(user)
    redirect_to member_profile_path, notice: "Welcome to Thiase."
  rescue ActiveRecord::RecordInvalid => e
    session[:claim_handle] = handle
    redirect_to login_path, inertia: { errors: e.record.errors.to_hash(true) }
  end

  private

  def claim_profile_params
    params.permit(:full_name, :phone_number, :email, :ville_principale, :ville_secondaire,
      :followers_range, experience_preferences: [], languages: [])
  end
end
