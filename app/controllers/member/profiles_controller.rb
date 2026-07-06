# frozen_string_literal: true

module Member
  class ProfilesController < InertiaController
    before_action :require_member
    before_action :set_profile

    def show
      ExperienceInvitation.expire_stale!

      experience_invitations = @profile.experience_invitations
        .includes(granted_experience: :venue)
        .where.not(status: "cancelled")
        .order(date: :asc)

      live, attended = experience_invitations.partition { |i| i.status != "attended" }

      render inertia: "member/profile", props: {
        profile: serialize_profile(@profile),
        quota: {
          weekly: @profile.weekly_invitation_quota,
          used: @profile.invitations_sent_this_week,
          remaining: @profile.remaining_weekly_invitations
        },
        sent_invitations: @profile.sent_invitations.order(created_at: :desc).limit(20)
          .map { |i| serialize_invitation(i) },
        experience_invitations: live.map { |i| serialize_experience_invitation(i, for_member: true) },
        attended_experiences: attended.sort_by(&:date).reverse
          .map { |i| serialize_experience_invitation(i, for_member: true) }
      }
    end

    def edit
      render inertia: "member/edit", props: {
        profile: serialize_profile(@profile),
        experience_options: Profile::EXPERIENCE_OPTIONS,
        cities: Profile::CITIES,
        disabled_cities: Profile::DISABLED_CITIES,
        languages: Profile::LANGUAGES,
        follower_ranges: Profile::FOLLOWER_RANGES
      }
    end

    def update
      if @profile.update(profile_params)
        redirect_to member_profile_path, notice: "Profile updated."
      else
        redirect_to edit_member_profile_path, inertia: { errors: @profile.errors.to_hash(true) }
      end
    end

    private

    def set_profile
      @profile = Current.profile
      redirect_to login_path, alert: "No profile attached to this account." if @profile.nil?
    end

    def profile_params
      params.permit(:full_name, :phone_number, :email, :ville_principale, :ville_secondaire,
        :followers_range, experience_preferences: [], languages: [])
    end
  end
end
