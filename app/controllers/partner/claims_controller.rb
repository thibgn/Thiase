# frozen_string_literal: true

module Partner
  # Claiming a partner invitation: the invitee is recognised by Instagram
  # handle on the partner login, chooses a password, and lands in an empty
  # portal ready to add their first address.
  class ClaimsController < InertiaController
    def create
      handle = User.normalize_value_for(:instagram_handle, params[:instagram_handle])
      invitation = Invitation.partner_claimable_by_handle(handle)

      if invitation.nil?
        session.delete(:partner_claim_handle)
        return redirect_to login_path,
          inertia: { errors: { instagram_handle: [ "This handle has no open invitation." ] } }
      end

      user = User.new(instagram_handle: handle, role: "partner",
        password: params[:password], password_confirmation: params[:password_confirmation])

      ActiveRecord::Base.transaction do
        user.save!
        Invitation.open_for(handle).where(invitee_role: "partner").find_each do |open_invitation|
          open_invitation.update!(status: "claimed", accepted_at: Time.current)
        end
      end

      session.delete(:partner_claim_handle)
      sign_in(user)
      redirect_to partner_venues_path, notice: "Welcome to Thiase. Add your first address."
    rescue ActiveRecord::RecordInvalid => e
      session[:partner_claim_handle] = handle
      redirect_to login_path, inertia: { errors: e.record.errors.to_hash(true) }
    end
  end
end
