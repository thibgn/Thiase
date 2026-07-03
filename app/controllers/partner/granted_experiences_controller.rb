# frozen_string_literal: true

module Partner
  class GrantedExperiencesController < BaseController
    before_action :set_venue

    def create
      slot = @venue.free_time_slots.first

      if slot.nil?
        redirect_to partner_venue_path(@venue), alert: "Every time slot is already granted at this address."
      else
        experience = @venue.granted_experiences.create!(time_slot: slot)
        redirect_to partner_venue_path(@venue, expanded: experience.id)
      end
    end

    def destroy
      @venue.granted_experiences.find(params[:id]).destroy!
      redirect_to partner_venue_path(@venue)
    end

    private

    def set_venue
      @venue = portal_partner.venues.find(params[:venue_id])
    end
  end
end
