# frozen_string_literal: true

class InertiaController < ApplicationController
  inertia_share flash: -> { { notice: flash.notice, alert: flash.alert }.compact }

  inertia_share auth: -> {
    user = Current.user
    next nil unless user

    {
      user: { id: user.id, instagram_handle: user.instagram_handle, role: user.role },
      profile: Current.profile&.then { |p|
        { id: p.id, full_name: p.full_name, instagram_handle: p.instagram_handle }
      }
    }
  }

  private

  def serialize_rank(rank)
    return nil unless rank

    {
      id: rank.id,
      name: rank.name,
      description: rank.description,
      weekly_invitation_quota: rank.weekly_invitation_quota
    }
  end

  def serialize_profile(profile)
    {
      id: profile.id,
      instagram_handle: profile.instagram_handle,
      full_name: profile.full_name,
      phone_number: profile.phone_number,
      email: profile.email,
      ville_principale: profile.ville_principale,
      ville_secondaire: profile.ville_secondaire,
      status: profile.status,
      admin_notes: profile.admin_notes,
      experience_preferences: profile.experience_preferences || [],
      languages: profile.languages || [],
      followers_range: profile.followers_range,
      rank: serialize_rank(profile.rank),
      claimed: profile.user_id.present?,
      created_at: profile.created_at.iso8601
    }
  end

  def serialize_venue(venue, experiences: false)
    payload = {
      id: venue.id,
      name: venue.name,
      city: venue.city,
      kind: venue.kind,
      status: venue.status,
      weekly_granted: venue.weekly_granted,
      experiences_count: venue.granted_experiences.size
    }
    payload[:experiences] = venue.granted_experiences.map { |exp| serialize_granted_experience(exp) } if experiences
    payload
  end

  def serialize_granted_experience(experience)
    {
      id: experience.id,
      time_slot: experience.time_slot,
      offers: experience.offers,
      desired_profiles: experience.desired_profiles,
      people_per_day: experience.people_per_day,
      weekly_granted: experience.weekly_granted
    }
  end

  # The canonical shape for an experience invitation. `for_member: true` attaches
  # the door credential (verify URL + QR) — only ever for the owning member, and
  # only once the invitation is accepted. Keep in sync with the
  # `ExperienceInvitation` type in app/frontend/types/index.ts.
  def serialize_experience_invitation(invitation, for_member: false)
    experience = invitation.granted_experience
    venue = experience.venue

    payload = {
      id: invitation.id,
      status: invitation.status,
      date: invitation.date.iso8601,
      time_slot: experience.time_slot,
      offers: experience.offers,
      venue: { id: venue.id, name: venue.name, city: venue.city, kind: venue.kind },
      checked_in_at: invitation.checked_in_at&.iso8601
    }

    if for_member && invitation.accepted?
      url = verify_url(token: invitation.verification_token)
      payload[:verify_url] = url
      payload[:qr_svg] = qr_svg(url)
    end

    payload
  end

  def qr_svg(url)
    RQRCode::QRCode.new(url).as_svg(
      color: "0C0B09",
      shape_rendering: "crispEdges",
      module_size: 4,
      standalone: true,
      use_path: true,
      viewbox: true
    )
  end

  def serialize_invitation(invitation)
    {
      id: invitation.id,
      instagram_handle: invitation.instagram_handle,
      status: invitation.status,
      source: invitation.source,
      invitee_role: invitation.invitee_role,
      requires_admin_approval: invitation.requires_admin_approval,
      invited_by: invitation.invited_by_profile&.then { |p|
        { id: p.id, instagram_handle: p.instagram_handle, full_name: p.full_name }
      },
      created_at: invitation.created_at.iso8601,
      approved_at: invitation.approved_at&.iso8601,
      accepted_at: invitation.accepted_at&.iso8601
    }
  end
end
