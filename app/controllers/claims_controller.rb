# frozen_string_literal: true

# Claiming an invited profile: the invitee looks themselves up by Instagram
# handle, then sets a password and completes their profile in one step.
class ClaimsController < InertiaController
  def show
    handle = Profile.normalize_value_for(:instagram_handle, params[:handle])
    profile = handle.present? ? claimable_profile(handle) : nil

    render inertia: "auth/claim", props: {
      handle: handle.presence,
      lookup_done: handle.present?,
      claimable: profile.present?,
      profile: profile && {
        instagram_handle: profile.instagram_handle,
        full_name: profile.full_name,
        rank_name: profile.rank&.name
      },
      experience_options: Profile::EXPERIENCE_OPTIONS
    }
  end

  def create
    handle = Profile.normalize_value_for(:instagram_handle, params[:instagram_handle])
    profile = claimable_profile(handle)

    if profile.nil?
      return redirect_to claim_path, inertia: { errors: { instagram_handle: [ "This handle has no open invitation." ] } }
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

    sign_in(user)
    redirect_to member_profile_path, notice: "Welcome to Thiase."
  rescue ActiveRecord::RecordInvalid => e
    redirect_to claim_path(handle:), inertia: { errors: e.record.errors.to_hash(true) }
  end

  private

  def claimable_profile(handle)
    return nil if handle.blank?

    profile = Profile.includes(:rank).find_by(instagram_handle: handle)
    profile if profile&.claimable? &&
      profile.invitations.where(status: %w[pending approved]).exists?
  end

  def claim_profile_params
    params.permit(:full_name, :phone_number, :email, :city, experience_preferences: [])
  end
end
