# frozen_string_literal: true

module Partner
  class DashboardController < BaseController
    def show
      venues = venues_scope
      render inertia: "partner/overview", props: {
        venues: venues.map { |venue| serialize_venue(venue) },
        total_granted: venues.select(&:active?).sum(&:weekly_granted)
      }
    end
  end
end
