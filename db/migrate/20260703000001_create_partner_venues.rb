class CreatePartnerVenues < ActiveRecord::Migration[8.1]
  def change
    create_table :venues do |t|
      t.references :partner_user, null: false, foreign_key: { to_table: :users }
      t.string :name, null: false
      t.string :city, null: false
      t.string :kind, null: false
      t.string :status, null: false, default: "active"

      t.timestamps
    end

    create_table :granted_experiences do |t|
      t.references :venue, null: false, foreign_key: true
      t.string :time_slot, null: false
      t.json :offers, null: false, default: {}
      t.json :desired_profiles, null: false, default: []
      t.json :people_per_day, null: false, default: {}

      t.timestamps

      t.index [ :venue_id, :time_slot ], unique: true
    end
  end
end
