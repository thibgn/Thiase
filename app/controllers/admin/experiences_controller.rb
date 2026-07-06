# frozen_string_literal: true

module Admin
  # The week grid — the admin's hub for hand-matching members to slots. Scoped to
  # one city at a time. Rows are venue × time slot (each row is one
  # GrantedExperience); columns are the seven days of the selected week.
  class ExperiencesController < InertiaController
    before_action :require_admin

    def index
      ExperienceInvitation.expire_stale!

      render inertia: "admin/experiences", props: {
        cities: Profile::ENABLED_CITIES,
        city: city,
        week: week_payload,
        venues_granting: rows.map { |r| r[:venue][:id] }.uniq.size,
        rows: rows,
        invitations: week_invitations,
        members: city_members,
        pending_invitations_count: Invitation.pending_approval.count
      }
    end

    private

    def city
      @city ||= Profile::ENABLED_CITIES.include?(params[:city]) ? params[:city] : Profile::ENABLED_CITIES.first
    end

    def week_start
      @week_start ||= (params[:week].present? ? Date.parse(params[:week]) : Date.current).beginning_of_week
    rescue Date::Error
      @week_start = Date.current.beginning_of_week
    end

    def week_days
      @week_days ||= (0..6).map { |offset| week_start + offset }
    end

    def week_range
      week_start.beginning_of_day..(week_start + 6).end_of_day
    end

    def week_payload
      last = week_days.last
      same_month = week_start.month == last.month
      label = if same_month
        "#{week_start.day} – #{last.day} #{last.strftime('%B')}"
      else
        "#{week_start.day} #{week_start.strftime('%B')} – #{last.day} #{last.strftime('%B')}"
      end

      {
        start: week_start.iso8601,
        prev: (week_start - 7).iso8601,
        next: (week_start + 7).iso8601,
        label: label,
        days: week_days.map do |date|
          { key: GrantedExperience::DAY_KEYS[(date.wday + 6) % 7],
            date: date.iso8601,
            weekday: date.strftime("%a"),
            day: date.day,
            today: date == Date.current }
        end
      }
    end

    def experiences
      @experiences ||= GrantedExperience
        .joins(:venue)
        .where(venues: { city: city })
        .includes(:venue)
        .order("venues.name": :asc)
        .sort_by { |exp| [ exp.venue.name, GrantedExperience::TIME_SLOTS.index(exp.time_slot) || 99 ] }
    end

    # Counts for every (experience, date) cell, from one grouped query per status.
    def seated_counts
      @seated_counts ||= ExperienceInvitation.seated
        .where(granted_experience_id: experiences.map(&:id), date: week_days)
        .group(:granted_experience_id, :date).count
    end

    def pending_counts
      @pending_counts ||= ExperienceInvitation.pending
        .where(granted_experience_id: experiences.map(&:id), date: week_days)
        .group(:granted_experience_id, :date).count
    end

    def rows
      @rows ||= begin
        seen = Set.new
        experiences.map do |exp|
          first = seen.add?(exp.venue_id)
          {
            granted_experience_id: exp.id,
            venue: { id: exp.venue.id, name: exp.venue.name, city: exp.venue.city, kind: exp.venue.kind, paused: !exp.venue.active? },
            time_slot: exp.time_slot,
            offers: exp.offers,
            desired_profiles: exp.desired_profiles,
            first: !first.nil?,
            cells: week_days.map do |date|
              { date: date.iso8601,
                capacity: exp.capacity_on(date),
                accepted: seated_counts[[ exp.id, date ]].to_i,
                pending: pending_counts[[ exp.id, date ]].to_i }
            end
          }
        end
      end
    end

    # The week's live invitations, so the panel can build a guest list per cell
    # without a round trip.
    def week_invitations
      ExperienceInvitation
        .where(granted_experience_id: experiences.map(&:id), date: week_days)
        .where.not(status: %w[expired])
        .includes(profile: :rank)
        .map do |inv|
          { id: inv.id,
            granted_experience_id: inv.granted_experience_id,
            date: inv.date.iso8601,
            status: inv.status,
            profile: { id: inv.profile_id, full_name: inv.profile.full_name, instagram_handle: inv.profile.instagram_handle } }
        end
    end

    # Everyone active in this city, with soft affinity tags for the panel's sort.
    def city_members
      members = Profile.active_in_city(city).includes(:rank).order(:full_name)
      attended = ExperienceInvitation.attended.where(profile_id: members.map(&:id)).group(:profile_id).count

      members.map do |profile|
        { id: profile.id,
          full_name: profile.full_name,
          instagram_handle: profile.instagram_handle,
          rank: profile.rank&.name,
          tags: affinity_tags(profile, attended[profile.id].to_i) }
      end
    end

    def affinity_tags(profile, attended_count)
      tags = []
      tags << "international" if profile.languages.to_a.size >= 2 || profile.ville_secondaire.present?
      tags << "social_proof" if %w[from_50k_to_100k over_100k].include?(profile.followers_range)
      tags << "premium" if profile.rank && profile.rank.position >= 3
      tags << "regularity" if attended_count >= 2
      tags << "discretion" if %w[under_1k from_1k_to_10k].include?(profile.followers_range)
      tags
    end
  end
end
