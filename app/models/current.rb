class Current < ActiveSupport::CurrentAttributes
  attribute :user

  def profile = user&.profile
end
