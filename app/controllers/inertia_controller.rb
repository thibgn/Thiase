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

  def serialize_invitation(invitation)
    {
      id: invitation.id,
      instagram_handle: invitation.instagram_handle,
      status: invitation.status,
      source: invitation.source,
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
