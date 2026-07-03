# frozen_string_literal: true

module Partner
  class BaseController < InertiaController
    before_action :require_partner_access

    # Tells the layout an admin is acting for a partner (godmode).
    inertia_share godmode: -> {
      acting_partner && { instagram_handle: acting_partner.instagram_handle }
    }

    private

    # The partner whose portal this request operates on: the signed-in partner
    # themselves, or the partner an admin is acting for.
    def portal_partner
      @portal_partner ||= current_user&.partner? ? current_user : acting_partner
    end

    def acting_partner
      return nil unless current_user&.admin?

      @acting_partner ||= User.find_by(id: session[:acting_partner_id], role: "partner")
    end

    def require_partner_access
      if current_user.nil?
        redirect_to login_path, alert: "Please sign in."
      elsif current_user.partner?
        nil
      elsif current_user.admin?
        if acting_partner.nil?
          session.delete(:acting_partner_id)
          redirect_to admin_partners_path, alert: "Choose a partner to act for."
        end
      else
        redirect_to home_path_for(current_user)
      end
    end

    def venues_scope
      portal_partner.venues.includes(:granted_experiences).order(:created_at)
    end
  end
end
