# frozen_string_literal: true

class SessionsController < InertiaController
  def new
    if current_user
      redirect_to(current_user.admin? ? admin_profiles_path : member_profile_path)
    else
      render inertia: "auth/login"
    end
  end

  def create
    handle = User.normalize_value_for(:instagram_handle, params[:instagram_handle])
    user = User.find_by(instagram_handle: handle)

    if user&.authenticate(params[:password])
      sign_in(user)
      redirect_to user.admin? ? admin_profiles_path : member_profile_path
    else
      redirect_to login_path, inertia: { errors: { instagram_handle: [ "We don't recognize this handle or password." ] } }
    end
  end

  def destroy
    sign_out
    redirect_to login_path, notice: "Signed out."
  end
end
