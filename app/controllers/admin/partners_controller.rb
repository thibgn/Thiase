# frozen_string_literal: true

module Admin
  class PartnersController < InertiaController
    before_action :require_admin

    def index
      partners = User.where(role: "partner").includes(venues: :granted_experiences).order(created_at: :desc)
      invited = Invitation.where(invitee_role: "partner", status: %w[pending approved]).order(created_at: :desc)

      render inertia: "admin/partners/index", props: {
        partners: partners.map { |partner| serialize_partner(partner) },
        invited: invited.map { |invitation| serialize_invitation(invitation) },
        pending_invitations_count: Invitation.pending_approval.count
      }
    end

    def new
      render inertia: "admin/partners/new"
    end

    def create
      invitation = Invitation.new(
        instagram_handle: params[:instagram_handle],
        invitee_role: "partner",
        source: "admin",
        status: "approved",
        approved_at: Time.current,
        approved_by: current_user,
        created_by: current_user,
      )

      if invitation.save
        redirect_to admin_partners_path, notice: "Invitation extended to @#{invitation.instagram_handle}."
      else
        redirect_to new_admin_partner_path, inertia: { errors: invitation.errors.to_hash(true) }
      end
    end

    # Godmode: the admin enters the partner portal acting for this partner.
    def act_as
      partner = User.where(role: "partner").find(params[:id])
      session[:acting_partner_id] = partner.id
      redirect_to partner_root_path
    end

    def stop_acting
      session.delete(:acting_partner_id)
      redirect_to admin_partners_path
    end

    private

    def serialize_partner(partner)
      active_venues = partner.venues.select(&:active?)
      {
        id: partner.id,
        instagram_handle: partner.instagram_handle,
        venues_count: partner.venues.size,
        weekly_granted: active_venues.sum(&:weekly_granted),
        created_at: partner.created_at.iso8601
      }
    end
  end
end
