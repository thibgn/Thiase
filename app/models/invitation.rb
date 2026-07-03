class Invitation < ApplicationRecord
  STATUSES = %w[pending approved rejected claimed expired revoked].freeze
  SOURCES = %w[admin user].freeze
  INVITEE_ROLES = %w[profile partner].freeze

  belongs_to :profile, optional: true
  belongs_to :invited_by_profile, class_name: "Profile", optional: true
  belongs_to :approved_by, class_name: "User", optional: true
  belongs_to :created_by, class_name: "User", optional: true

  normalizes :instagram_handle, with: ->(handle) { handle.to_s.strip.delete_prefix("@").downcase }

  validates :instagram_handle, presence: true,
    format: { with: /\A[a-z0-9._]+\z/, message: "only letters, numbers, dots and underscores" }
  validates :status, inclusion: { in: STATUSES }
  validates :source, inclusion: { in: SOURCES }
  validates :invitee_role, inclusion: { in: INVITEE_ROLES }
  validate :handle_not_already_in_circle, on: :create

  scope :pending_approval, -> { where(status: "pending", requires_admin_approval: true) }
  scope :open_for, ->(handle) { where(instagram_handle: handle, status: %w[pending approved]) }

  # A partner invitation the handle can claim on first login (no account yet).
  def self.partner_claimable_by_handle(handle)
    return nil if handle.blank?
    return nil if User.exists?(instagram_handle: handle)

    open_for(handle).find_by(invitee_role: "partner")
  end

  # Admin approves a member-submitted request: the invited profile is created
  # so the invitee can claim it, exactly like an admin-created invitation.
  def approve!(admin)
    transaction do
      self.profile ||= Profile.create!(instagram_handle:, status: "invited", rank: Rank.entry_rank)
      update!(status: "approved", approved_at: Time.current, approved_by: admin)
    end
  end

  def reject!(admin)
    update!(status: "rejected", approved_at: Time.current, approved_by: admin)
  end

  private

  def handle_not_already_in_circle
    return if instagram_handle.blank?
    if Profile.where(instagram_handle:).where.not(id: profile_id).exists?
      errors.add(:instagram_handle, "already belongs to a profile")
    elsif User.where(instagram_handle:).exists?
      errors.add(:instagram_handle, "already has an account")
    elsif Invitation.open_for(instagram_handle).where.not(id:).exists?
      errors.add(:instagram_handle, "already has an open invitation")
    end
  end
end
