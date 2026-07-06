# frozen_string_literal: true

# The door pass. Anonymous by design (§7.2 of the PRD): the guard scans a
# member's QR with a phone's native camera, no login. Security rests on an
# unguessable single-use token, the identity shown on the page, and a
# server-enforced validity window — not on authentication.
class VerificationsController < InertiaController
  # Blunt token scanning. The 200-bit keyspace already makes brute force
  # academic; this is defence in depth.
  rate_limit to: 30, within: 1.minute, only: %i[show confirm]

  # GET never mutates — link prefetchers (WhatsApp, iMessage, mail scanners)
  # will hit this the moment the URL is shared. Rendering is safe; confirming
  # is POST-only.
  def show
    render_pass(find_invitation)
  end

  # POST confirms arrival. Only succeeds from `accepted`, inside the window.
  def confirm
    invitation = find_invitation

    if invitation&.accepted? && invitation.within_verification_window?
      invitation.check_in!
      render_pass(invitation, just_confirmed: true)
    else
      render_pass(invitation)
    end
  end

  private

  def find_invitation
    ExperienceInvitation.includes(granted_experience: :venue, profile: :rank)
      .find_by(verification_token: params[:token])
  end

  def render_pass(invitation, just_confirmed: false)
    render inertia: "verification/show", props: {
      token: params[:token],
      verdict: verdict_for(invitation, just_confirmed),
      detail: detail_for(invitation),
      header: header_for(invitation),
      guest: guest_for(invitation),
      offers: invitation&.granted_experience&.offers,
      checked_in_at: invitation&.checked_in_at&.iso8601
    }
  end

  def verdict_for(invitation, just_confirmed)
    return "not_tonight" if invitation.nil?

    if invitation.attended?
      just_confirmed ? "inside" : "already_inside"
    elsif invitation.accepted? && invitation.within_verification_window?
      "expected"
    else
      "not_tonight"
    end
  end

  def detail_for(invitation)
    return "This card holds nothing for this evening." if invitation.nil?

    if invitation.accepted? && !invitation.within_verification_window?
      return "The door opens closer to the evening." if Time.current < invitation.verification_opens_at
      return "This evening has passed."
    end

    case invitation.status
    when "pending" then "This card has not been confirmed yet."
    else "This card holds nothing for this evening."
    end
  end

  def header_for(invitation)
    return nil unless invitation

    venue = invitation.granted_experience.venue
    { venue: venue.name, city: venue.city, time_slot: invitation.granted_experience.time_slot, date: invitation.date.iso8601 }
  end

  # Identity is shown only when there is a real seat to honour — never for an
  # unknown or dead token. Nothing beyond name, handle, rank (§7.2).
  def guest_for(invitation)
    return nil unless invitation && %w[accepted attended].include?(invitation.status)

    profile = invitation.profile
    { full_name: profile.full_name, instagram_handle: profile.instagram_handle, rank: profile.rank&.name }
  end
end
