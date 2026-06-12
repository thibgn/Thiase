class CreateProfiles < ActiveRecord::Migration[8.1]
  def change
    create_table :profiles do |t|
      t.references :user, null: true, foreign_key: true, index: { unique: true }
      t.references :rank, null: true, foreign_key: true
      t.string :instagram_handle, null: false
      t.string :full_name
      t.string :phone_number
      t.string :email
      t.string :city
      t.string :status, null: false, default: "invited"
      t.text :admin_notes
      t.json :experience_preferences, null: false, default: []

      t.timestamps
    end
    add_index :profiles, :instagram_handle, unique: true
    add_index :profiles, :status
  end
end
