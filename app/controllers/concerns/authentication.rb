module Authentication
  extend ActiveSupport::Concern

  included do
    before_action :resume_session
    helper_method :current_user if respond_to?(:helper_method)
  end

  private

  def resume_session
    Current.user = User.find_by(id: session[:user_id]) if session[:user_id]
  end

  def current_user = Current.user

  def sign_in(user)
    reset_session
    session[:user_id] = user.id
    Current.user = user
  end

  def sign_out
    reset_session
    Current.user = nil
  end

  def require_authentication
    redirect_to login_path, alert: "Please sign in." unless current_user
  end

  def require_admin
    if current_user.nil?
      redirect_to login_path, alert: "Please sign in."
    elsif !current_user.admin?
      redirect_to member_profile_path, alert: "This area is reserved."
    end
  end

  def require_member
    if current_user.nil?
      redirect_to login_path, alert: "Please sign in."
    elsif current_user.admin?
      redirect_to admin_profiles_path
    end
  end
end
