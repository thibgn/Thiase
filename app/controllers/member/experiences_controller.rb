# frozen_string_literal: true

module Member
  # The member's own Experiences screen — pending invitations, the accepted
  # credential with its QR, and attended history. A dedicated screen (design
  # option 1e), reached from the member footer nav.
  class ExperiencesController < InertiaController
    before_action :require_member
    before_action :set_profile

    def show
      ExperienceInvitation.expire_stale!

      invitations = @profile.experience_invitations
        .includes(granted_experience: :venue)
        .where.not(status: "cancelled")
        .order(date: :asc)

      live, attended = invitations.partition { |i| i.status != "attended" }

      render inertia: "member/experiences", props: {
        holder: { full_name: @profile.full_name, instagram_handle: @profile.instagram_handle },
        experience_invitations: live.map { |i| serialize_experience_invitation(i, for_member: true) },
        attended_experiences: attended.sort_by(&:date).reverse
          .map { |i| serialize_experience_invitation(i, for_member: true) }
      }
    end

    private

    def set_profile
      @profile = Current.profile
      redirect_to login_path, alert: "No profile attached to this account." if @profile.nil?
    end
  end
end
