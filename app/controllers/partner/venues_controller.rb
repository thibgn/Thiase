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
        expanded_experience_id: params[:expanded]&.to_i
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
