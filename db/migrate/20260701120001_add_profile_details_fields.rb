class AddProfileDetailsFields < ActiveRecord::Migration[8.1]
  def change
    remove_column :profiles, :city, :string
    add_column :profiles, :ville_principale, :string
    add_column :profiles, :ville_secondaire, :string
    add_column :profiles, :languages, :json, null: false, default: []
    add_column :profiles, :followers_range, :string
  end
end
