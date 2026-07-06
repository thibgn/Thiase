# frozen_string_literal: true

module Partner
  class VenuesController < BaseController
    def index
      render inertia: "partner/venues", props: {
        venues: venues_scope.map { |venue| serialize_venue(venue) },
        cities: Profile::CITIES,
        kinds: Venue::KINDS
      }
    end

    def create
      venue = portal_partner.venues.new(venue_params)

      if venue.save
        redirect_to partner_venue_path(venue)
      else
        redirect_to partner_venues_path, inertia: { errors: venue.errors.to_hash(true) }
      end
    end

    def show
      venue = venues_scope.find(params[:id])
      render inertia: "partner/venue", props: {
        venue: serialize_venue(venue, experiences: true),
        expanded_experience_id: params[:expanded]&.to_i,
        guests: partner_guest_list(venue)
      }
    end

    def toggle_status
      venue = portal_partner.venues.find(params[:id])
      venue.update!(status: venue.active? ? "paused" : "active")

      redirect_to partner_venue_path(venue),
        notice: venue.active? ? "Active — granting resumes." : "Paused — Thiase will not grant here for now."
    end

    # "Save changes" — bulk-updates the settings of every experience of the venue.
    def update
      venue = portal_partner.venues.find(params[:id])

      begin
        ApplicationRecord.transaction do
          updates = experiences_params.map do |attrs|
            [ venue.granted_experiences.find(attrs[:id]), attrs.except(:id) ]
          end
          # Park changing slots on placeholder values first so experiences can
          # trade time slots within one save without tripping uniqueness.
          updates.each do |experience, attrs|
            if attrs[:time_slot] != experience.time_slot
              experience.update_column(:time_slot, "reassigning_#{experience.id}")
            end
          end
          updates.each { |experience, attrs| experience.update!(attrs) }
        end
      rescue ActiveRecord::RecordInvalid, ActiveRecord::RecordNotFound
        return redirect_to partner_venue_path(venue), alert: "We couldn't save these changes. Review the experiences and try again."
      end

      redirect_to partner_venue_path(venue), notice: "Saved — your Thiase concierge has been notified."
    end

    private

    # Read-only guest list (§6). Upcoming shows accepted members by name; pending
    # is a count only — the member hasn't said yes, so don't leak a maybe.
    def partner_guest_list(venue)
      invitations = venue.experience_invitations.includes(:granted_experience, profile: :rank).to_a
      today = Date.current

      upcoming = invitations
        .select { |i| i.date >= today && %w[pending accepted].include?(i.status) }
        .group_by { |i| [ i.date, i.granted_experience.time_slot ] }
        .sort_by { |(date, slot), _| [ date, GrantedExperience::TIME_SLOTS.index(slot) || 99 ] }
        .map do |(date, slot), group|
          { date: date.iso8601,
            time_slot: slot,
            accepted: group.select(&:accepted?).map { |i| guest_row(i) },
            pending_count: group.count(&:pending?) }
        end

      attended = invitations.select(&:attended?)
        .sort_by(&:checked_in_at).reverse
        .map do |i|
          guest_row(i).merge(
            date: i.date.iso8601,
            time_slot: i.granted_experience.time_slot,
            checked_in_at: i.checked_in_at.iso8601
          )
        end

      { upcoming: upcoming, attended: attended }
    end

    def guest_row(invitation)
      { full_name: invitation.profile.full_name,
        instagram_handle: invitation.profile.instagram_handle,
        rank: invitation.profile.rank&.name }
    end

    def venue_params
      params.permit(:name, :city, :kind)
    end

    def experiences_params
      params.permit(experiences: [
        :id,
        :time_slot,
        { offers: GrantedExperience::OFFER_KEYS,
          desired_profiles: [],
          people_per_day: GrantedExperience::DAY_KEYS }
      ]).fetch(:experiences, [])
    end
  end
end
