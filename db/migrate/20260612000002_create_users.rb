class CreateUsers < ActiveRecord::Migration[8.1]
  def change
    create_table :users do |t|
      t.string :instagram_handle, null: false
      t.string :password_digest, null: false
      t.string :role, null: false, default: "profile"

      t.timestamps
    end
    add_index :users, :instagram_handle, unique: true
  end
end
