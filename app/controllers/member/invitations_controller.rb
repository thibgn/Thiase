# frozen_string_literal: true

module Member
  class InvitationsController < InertiaController
    before_action :require_member
    before_action :set_profile

    def new
      render inertia: "member/invite", props: {
        quota: {
          weekly: @profile.weekly_invitation_quota,
          used: @profile.invitations_sent_this_week,
          remaining: @profile.remaining_weekly_invitations
        }
      }
    end

    def create
      if @profile.remaining_weekly_invitations <= 0
        return redirect_to new_member_invitation_path,
          inertia: { errors: { instagram_handle: [ "Your weekly invitations are spoken for. They renew on Monday." ] } }
      end

      invitation = Invitation.new(
        instagram_handle: params[:instagram_handle],
        invited_by_profile: @profile,
        source: "user",
        requires_admin_approval: true,
        status: "pending",
      )

      if invitation.save
        redirect_to member_profile_path, notice: "Invitation requested. The circle will review it."
      else
        redirect_to new_member_invitation_path, inertia: { errors: invitation.errors.to_hash(true) }
      end
    end

    private

    def set_profile
      @profile = Current.profile
      redirect_to login_path, alert: "No profile attached to this account." if @profile.nil?
    end
  end
end
