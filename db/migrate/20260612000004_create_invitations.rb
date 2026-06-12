class CreateInvitations < ActiveRecord::Migration[8.1]
  def change
    create_table :invitations do |t|
      t.references :profile, null: true, foreign_key: true
      t.references :invited_by_profile, null: true, foreign_key: { to_table: :profiles }
      t.string :instagram_handle, null: false
      t.string :status, null: false, default: "pending"
      t.string :source, null: false, default: "admin"
      t.boolean :requires_admin_approval, null: false, default: false
      t.datetime :approved_at
      t.references :approved_by, null: true, foreign_key: { to_table: :users }
      t.datetime :accepted_at
      t.datetime :expires_at
      t.references :created_by, null: true, foreign_key: { to_table: :users }

      t.timestamps
    end
    add_index :invitations, :instagram_handle
    add_index :invitations, :status
    add_index :invitations, :source
  end
end
