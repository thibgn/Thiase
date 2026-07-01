# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_07_01_120002) do
  create_table "invitations", force: :cascade do |t|
    t.datetime "accepted_at"
    t.datetime "approved_at"
    t.integer "approved_by_id"
    t.datetime "created_at", null: false
    t.integer "created_by_id"
    t.datetime "expires_at"
    t.string "instagram_handle", null: false
    t.integer "invited_by_profile_id"
    t.integer "profile_id"
    t.boolean "requires_admin_approval", default: false, null: false
    t.string "source", default: "admin", null: false
    t.string "status", default: "pending", null: false
    t.datetime "updated_at", null: false
    t.index ["approved_by_id"], name: "index_invitations_on_approved_by_id"
    t.index ["created_by_id"], name: "index_invitations_on_created_by_id"
    t.index ["instagram_handle"], name: "index_invitations_on_instagram_handle"
    t.index ["invited_by_profile_id"], name: "index_invitations_on_invited_by_profile_id"
    t.index ["profile_id"], name: "index_invitations_on_profile_id"
    t.index ["source"], name: "index_invitations_on_source"
    t.index ["status"], name: "index_invitations_on_status"
  end

  create_table "profiles", force: :cascade do |t|
    t.text "admin_notes"
    t.datetime "created_at", null: false
    t.string "email"
    t.json "experience_preferences", default: [], null: false
    t.string "followers_range"
    t.string "full_name"
    t.string "instagram_handle", null: false
    t.json "languages", default: [], null: false
    t.string "phone_number"
    t.integer "rank_id"
    t.string "status", default: "invited", null: false
    t.datetime "updated_at", null: false
    t.integer "user_id"
    t.string "ville_principale"
    t.string "ville_secondaire"
    t.index ["instagram_handle"], name: "index_profiles_on_instagram_handle", unique: true
    t.index ["rank_id"], name: "index_profiles_on_rank_id"
    t.index ["status"], name: "index_profiles_on_status"
    t.index ["user_id"], name: "index_profiles_on_user_id", unique: true
  end

  create_table "ranks", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.text "description"
    t.string "name", null: false
    t.integer "position", default: 0, null: false
    t.datetime "updated_at", null: false
    t.integer "weekly_invitation_quota", default: 0, null: false
    t.index ["name"], name: "index_ranks_on_name", unique: true
    t.index ["position"], name: "index_ranks_on_position"
  end

  create_table "users", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "instagram_handle", null: false
    t.string "password_digest", null: false
    t.string "role", default: "profile", null: false
    t.datetime "updated_at", null: false
    t.index ["instagram_handle"], name: "index_users_on_instagram_handle", unique: true
  end

  add_foreign_key "invitations", "profiles"
  add_foreign_key "invitations", "profiles", column: "invited_by_profile_id"
  add_foreign_key "invitations", "users", column: "approved_by_id"
  add_foreign_key "invitations", "users", column: "created_by_id"
  add_foreign_key "profiles", "ranks"
  add_foreign_key "profiles", "users"
end
