# frozen_string_literal: true

module Member
  # A member acts only on their own invitations — everything is scoped to
  # Current.profile.
  class ExperienceInvitationsController < InertiaController
    before_action :require_member

    def accept
      invitation = scoped_invitations.find(params[:id])

      if invitation.accept!
        redirect_to member_experiences_path, notice: "Confirmed. Your card is ready."
      else
        # Lost the acceptance race — the seat filled first (§5, §11.1).
        redirect_to member_experiences_path, alert: "This evening has filled. Another will come."
      end
    end

    def decline
      invitation = scoped_invitations.find(params[:id])
      invitation.decline!
      redirect_to member_experiences_path, notice: "Declined. Another evening perhaps."
    end

    private

    def scoped_invitations
      Current.profile.experience_invitations
    end
  end
end
