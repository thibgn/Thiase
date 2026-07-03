class AddInviteeRoleToInvitations < ActiveRecord::Migration[8.1]
  def change
    add_column :invitations, :invitee_role, :string, null: false, default: "profile"
    add_index :invitations, :invitee_role
  end
end
