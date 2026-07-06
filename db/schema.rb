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

ActiveRecord::Schema[8.1].define(version: 2026_07_06_000001) do
  create_table "experience_invitations", force: :cascade do |t|
    t.datetime "checked_in_at"
    t.datetime "created_at", null: false
    t.date "date", null: false
    t.integer "granted_experience_id", null: false
    t.integer "invited_by_id"
    t.integer "profile_id", null: false
    t.string "status", default: "pending", null: false
    t.datetime "updated_at", null: false
    t.string "verification_token", null: false
    t.index ["granted_experience_id", "date"], name: "index_experience_invitations_on_granted_experience_id_and_date"
    t.index ["granted_experience_id"], name: "index_experience_invitations_on_granted_experience_id"
    t.index ["invited_by_id"], name: "index_experience_invitations_on_invited_by_id"
    t.index ["profile_id", "granted_experience_id", "date"], name: "index_experience_invitations_on_profile_slot_date", unique: true
    t.index ["profile_id"], name: "index_experience_invitations_on_profile_id"
    t.index ["status"], name: "index_experience_invitations_on_status"
    t.index ["verification_token"], name: "index_experience_invitations_on_verification_token", unique: true
  end

  create_table "granted_experiences", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.json "desired_profiles", default: [], null: false
    t.json "offers", default: {}, null: false
    t.json "people_per_day", default: {}, null: false
    t.string "time_slot", null: false
    t.datetime "updated_at", null: false
    t.integer "venue_id", null: false
    t.index ["venue_id", "time_slot"], name: "index_granted_experiences_on_venue_id_and_time_slot", unique: true
    t.index ["venue_id"], name: "index_granted_experiences_on_venue_id"
  end

  create_table "invitations", force: :cascade do |t|
    t.datetime "accepted_at"
    t.datetime "approved_at"
    t.integer "approved_by_id"
    t.datetime "created_at", null: false
    t.integer "created_by_id"
    t.datetime "expires_at"
    t.string "instagram_handle", null: false
    t.integer "invited_by_profile_id"
    t.string "invitee_role", default: "profile", null: false
    t.integer "profile_id"
    t.boolean "requires_admin_approval", default: false, null: false
    t.string "source", default: "admin", null: false
    t.string "status", default: "pending", null: false
    t.datetime "updated_at", null: false
    t.index ["approved_by_id"], name: "index_invitations_on_approved_by_id"
    t.index ["created_by_id"], name: "index_invitations_on_created_by_id"
    t.index ["instagram_handle"], name: "index_invitations_on_instagram_handle"
    t.index ["invited_by_profile_id"], name: "index_invitations_on_invited_by_profile_id"
    t.index ["invitee_role"], name: "index_invitations_on_invitee_role"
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

  create_table "venues", force: :cascade do |t|
    t.string "city", null: false
    t.datetime "created_at", null: false
    t.string "kind", null: false
    t.string "name", null: false
    t.integer "partner_user_id", null: false
    t.string "status", default: "active", null: false
    t.datetime "updated_at", null: false
    t.index ["partner_user_id"], name: "index_venues_on_partner_user_id"
  end

  add_foreign_key "experience_invitations", "granted_experiences"
  add_foreign_key "experience_invitations", "profiles"
  add_foreign_key "experience_invitations", "users", column: "invited_by_id"
  add_foreign_key "granted_experiences", "venues"
  add_foreign_key "invitations", "profiles"
  add_foreign_key "invitations", "profiles", column: "invited_by_profile_id"
  add_foreign_key "invitations", "users", column: "approved_by_id"
  add_foreign_key "invitations", "users", column: "created_by_id"
  add_foreign_key "profiles", "ranks"
  add_foreign_key "profiles", "users"
  add_foreign_key "venues", "users", column: "partner_user_id"
end
