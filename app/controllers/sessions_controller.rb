# frozen_string_literal: true

class SessionsController < InertiaController
  def new
    if current_user
      redirect_to home_path_for(current_user)
    else
      claim_profile = Profile.claimable_by_handle(session[:claim_handle])
      session.delete(:claim_handle) if session[:claim_handle] && claim_profile.nil?

      # An invited partner setting a password for the first time claims right
      # here on the shared door. `reset` backs out of a recognised handle
      # (the "Not you?" link).
      session.delete(:partner_claim_handle) if params[:reset]
      partner_claim = Invitation.partner_claimable_by_handle(session[:partner_claim_handle])
      session.delete(:partner_claim_handle) if session[:partner_claim_handle] && partner_claim.nil?

      render inertia: "auth/login", props: {
        pending_handle: session[:pending_login_handle],
        partner_claim_handle: partner_claim&.instagram_handle,
        claim_profile: claim_profile && {
          instagram_handle: claim_profile.instagram_handle,
          full_name: claim_profile.full_name,
          rank_name: claim_profile.rank&.name
        },
        experience_options: Profile::EXPERIENCE_OPTIONS,
        cities: Profile::CITIES,
        disabled_cities: Profile::DISABLED_CITIES,
        languages: Profile::LANGUAGES,
        follower_ranges: Profile::FOLLOWER_RANGES
      }
    end
  end

  def create
    handle = User.normalize_value_for(:instagram_handle, params[:instagram_handle])
    user = User.find_by(instagram_handle: handle)

    if params[:password].blank?
      identify_handle(user, handle)
    elsif user&.authenticate(params[:password])
      session.delete(:pending_login_handle)
      sign_in(user)
      redirect_to home_path_for(user)
    else
      session[:pending_login_handle] = handle if user
      redirect_to login_path, inertia: { errors: { password: [ "This password does not open the door." ] } }
    end
  end

  def destroy
    sign_out
    session.delete(:pending_login_handle)
    session.delete(:claim_handle)
    redirect_to login_path, notice: "Signed out."
  end

  private

  def identify_handle(user, handle)
    if user
      session[:pending_login_handle] = handle
      session.delete(:claim_handle)
      redirect_to login_path
    elsif Profile.claimable_by_handle(handle)
      session[:claim_handle] = handle
      session.delete(:pending_login_handle)
      redirect_to login_path
    elsif Invitation.partner_claimable_by_handle(handle)
      # An invited partner recognised on the shared door — claim inline here.
      session[:partner_claim_handle] = handle
      session.delete(:pending_login_handle)
      session.delete(:claim_handle)
      redirect_to login_path
    else
      session.delete(:pending_login_handle)
      session.delete(:claim_handle)
      redirect_to login_path, inertia: { errors: { instagram_handle: [ "We didn't find You yet." ] } }
    end
  end
end
