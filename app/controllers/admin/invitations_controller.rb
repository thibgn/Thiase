# frozen_string_literal: true

module Admin
  class InvitationsController < InertiaController
    before_action :require_admin

    def index
      pending = Invitation.pending_approval.includes(:invited_by_profile).order(created_at: :asc)
      reviewed = Invitation.where(source: "user").where.not(status: "pending")
        .includes(:invited_by_profile).order(updated_at: :desc).limit(20)

      render inertia: "admin/invitations/index", props: {
        pending: pending.map { |i| serialize_invitation(i) },
        reviewed: reviewed.map { |i| serialize_invitation(i) },
        pending_invitations_count: pending.size
      }
    end

    def approve
      invitation = Invitation.pending_approval.find(params[:id])
      invitation.approve!(current_user)
      redirect_to admin_invitations_path, notice: "@#{invitation.instagram_handle} approved — they can now claim their profile."
    rescue ActiveRecord::RecordInvalid => e
      redirect_to admin_invitations_path, alert: e.record.errors.full_messages.to_sentence
    end

    def reject
      invitation = Invitation.pending_approval.find(params[:id])
      invitation.reject!(current_user)
      redirect_to admin_invitations_path, notice: "Request for @#{invitation.instagram_handle} declined."
    end
  end
end
