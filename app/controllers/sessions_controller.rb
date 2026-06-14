# frozen_string_literal: true

class SessionsController < InertiaController
  def new
    if current_user
      redirect_to(current_user.admin? ? admin_profiles_path : member_profile_path)
    else
      render inertia: "auth/login", props: { pending_handle: session[:pending_login_handle] }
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
      redirect_to user.admin? ? admin_profiles_path : member_profile_path
    else
      session[:pending_login_handle] = handle if user
      redirect_to login_path, inertia: { errors: { password: [ "This password does not open the door." ] } }
    end
  end

  def destroy
    sign_out
    session.delete(:pending_login_handle)
    redirect_to login_path, notice: "Signed out."
  end

  private

  def identify_handle(user, handle)
    if user
      session[:pending_login_handle] = handle
      redirect_to login_path
    else
      session.delete(:pending_login_handle)
      redirect_to login_path, inertia: { errors: { instagram_handle: [ "We didn't find You yet." ] } }
    end
  end
end
