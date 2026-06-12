class CreateRanks < ActiveRecord::Migration[8.1]
  def change
    create_table :ranks do |t|
      t.string :name, null: false
      t.text :description
      t.integer :position, null: false, default: 0
      t.integer :weekly_invitation_quota, null: false, default: 0

      t.timestamps
    end
    add_index :ranks, :name, unique: true
    add_index :ranks, :position
  end
end
