class User < ApplicationRecord
  ROLES = %w[admin profile partner].freeze

  has_secure_password

  has_one :profile, dependent: :nullify
  has_many :venues, foreign_key: :partner_user_id, inverse_of: :partner_user, dependent: :destroy

  normalizes :instagram_handle, with: ->(handle) { handle.to_s.strip.delete_prefix("@").downcase }

  validates :instagram_handle, presence: true, uniqueness: true,
    format: { with: /\A[a-z0-9._]+\z/, message: "only letters, numbers, dots and underscores" }
  validates :role, inclusion: { in: ROLES }
  validates :password, length: { minimum: 8 }, allow_nil: true

  def admin? = role == "admin"

  def partner? = role == "partner"
end
