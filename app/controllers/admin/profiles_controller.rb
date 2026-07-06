# frozen_string_literal: true

module Admin
  class ProfilesController < InertiaController
    before_action :require_admin

    def index
      profiles = Profile.includes(:rank)
        .by_status(params[:status])
        .by_rank(params[:rank_id])
        .order(created_at: :desc)

      render inertia: "admin/profiles/index", props: {
        profiles: profiles.map { |p| serialize_profile(p) },
        ranks: Rank.ordered.map { |r| serialize_rank(r) },
        statuses: Profile::STATUSES,
        filters: { status: params[:status].presence, rank_id: params[:rank_id].presence },
        pending_invitations_count: Invitation.pending_approval.count
      }
    end

    def new
      render inertia: "admin/profiles/new", props: {
        ranks: Rank.ordered.map { |r| serialize_rank(r) }
      }
    end

    # Creates the invited profile and its open invitation in one move.
    def create
      profile = Profile.new(
        instagram_handle: params[:instagram_handle],
        full_name: params[:full_name].presence,
        rank_id: params[:rank_id].presence || Rank.entry_rank&.id,
        status: "invited",
        admin_notes: params[:admin_notes].presence,
      )

      ActiveRecord::Base.transaction do
        profile.save!
        profile.invitations.create!(
          instagram_handle: profile.instagram_handle,
          source: "admin",
          status: "approved",
          approved_at: Time.current,
          approved_by: current_user,
          created_by: current_user,
        )
      end

      redirect_to admin_profile_path(profile), notice: "Invitation extended to @#{profile.instagram_handle}."
    rescue ActiveRecord::RecordInvalid => e
      redirect_to new_admin_profile_path, inertia: { errors: e.record.errors.to_hash(true) }
    end

    def show
      profile = Profile.includes(:rank, :user).find(params[:id])

      render inertia: "admin/profiles/show", props: {
        profile: serialize_profile(profile),
        ranks: Rank.ordered.map { |r| serialize_rank(r) },
        statuses: Profile::STATUSES,
        experience_options: Profile::EXPERIENCE_OPTIONS,
        cities: Profile::CITIES,
        disabled_cities: Profile::DISABLED_CITIES,
        languages: Profile::LANGUAGES,
        follower_ranges: Profile::FOLLOWER_RANGES,
        invitations: profile.invitations.order(created_at: :desc).map { |i| serialize_invitation(i) },
        sent_invitations: profile.sent_invitations.order(created_at: :desc).map { |i| serialize_invitation(i) },
        experience_invitations: profile.experience_invitations
          .includes(granted_experience: :venue).order(date: :desc)
          .map { |i| serialize_experience_invitation(i) },
        assignable_experiences: assignable_experiences_for(profile)
      }
    end

    def update
      profile = Profile.find(params[:id])

      if profile.update(profile_params)
        redirect_to admin_profile_path(profile), notice: "Profile updated."
      else
        redirect_to admin_profile_path(profile), inertia: { errors: profile.errors.to_hash(true) }
      end
    end

    private

    # Slots the admin can seat this member into, from the member's own cities
    # (falling back to every enabled city for a member with no city yet).
    def assignable_experiences_for(profile)
      cities = [ profile.ville_principale, profile.ville_secondaire ].compact_blank
      cities = Profile::ENABLED_CITIES if cities.empty?

      GrantedExperience.joins(:venue).where(venues: { city: cities, status: "active" })
        .includes(:venue).order("venues.name": :asc)
        .map do |exp|
          { id: exp.id,
            venue: exp.venue.name,
            city: exp.venue.city,
            time_slot: exp.time_slot }
        end
    end

    def profile_params
      params.permit(:instagram_handle, :full_name, :phone_number, :email, :ville_principale, :ville_secondaire,
        :status, :rank_id, :admin_notes, :followers_range, experience_preferences: [], languages: [])
    end
  end
end
