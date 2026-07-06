class CreateExperienceInvitations < ActiveRecord::Migration[8.1]
  def change
    create_table :experience_invitations do |t|
      t.references :profile, null: false, foreign_key: true
      t.references :granted_experience, null: false, foreign_key: true
      t.date :date, null: false
      t.string :status, default: "pending", null: false
      t.string :verification_token, null: false
      t.datetime :checked_in_at
      t.references :invited_by, null: true, foreign_key: { to_table: :users }

      t.timestamps
    end

    # One invitation per member per slot per day.
    add_index :experience_invitations,
      %i[profile_id granted_experience_id date], unique: true,
      name: "index_experience_invitations_on_profile_slot_date"
    # The capacity-count query and the door lookup.
    add_index :experience_invitations, :verification_token, unique: true
    add_index :experience_invitations, %i[granted_experience_id date]
    add_index :experience_invitations, :status
  end
end
