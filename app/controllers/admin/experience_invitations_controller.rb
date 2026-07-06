# frozen_string_literal: true

module Admin
  class ExperienceInvitationsController < InertiaController
    before_action :require_admin

    # The admin invites a member to a slot on a day. Over-invite is allowed and
    # never blocked by capacity — first members to accept win. A paused venue is
    # the one hard stop: pausing means "stop sending new people."
    def create
      experience = GrantedExperience.includes(:venue).find(params[:granted_experience_id])

      if experience.venue.status == "paused"
        return redirect_back_to_grid(alert: "#{experience.venue.name} is paused — resume it before sending new invitations.")
      end

      invitation = ExperienceInvitation.new(
        profile_id: params[:profile_id],
        granted_experience: experience,
        date: params[:date],
        invited_by: current_user,
        status: "pending"
      )

      if invitation.save
        redirect_back_to_grid(notice: "Invitation sent to @#{invitation.profile.instagram_handle}.")
      else
        redirect_back_to_grid(alert: "That invitation could not be sent — it may already exist.")
      end
    end

    def cancel
      invitation = ExperienceInvitation.find(params[:id])
      invitation.cancel!
      redirect_back_to_grid(notice: "Invitation withdrawn.")
    end

    private

    # Invitations are created from two places: the week grid and a member's
    # profile page. Return to whichever the admin came from.
    def redirect_back_to_grid(flash)
      target = if params[:from] == "profile" && params[:profile_id].present?
        admin_profile_path(params[:profile_id])
      else
        admin_experiences_path(city: params[:city], week: params[:week])
      end
      redirect_to target, **flash
    end
  end
end
