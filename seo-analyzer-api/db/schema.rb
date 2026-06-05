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

ActiveRecord::Schema[8.1].define(version: 2026_06_05_154015) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "activity_logs", force: :cascade do |t|
    t.string "action"
    t.datetime "created_at", null: false
    t.integer "entity_id"
    t.string "entity_type"
    t.string "ip_address"
    t.json "metadata"
    t.datetime "updated_at", null: false
    t.string "user_agent"
    t.bigint "user_id"
    t.index ["user_id"], name: "index_activity_logs_on_user_id"
  end

  create_table "audits", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "h1_count"
    t.integer "h2_count"
    t.integer "images_count"
    t.integer "images_without_alt"
    t.float "load_time"
    t.string "meta_description"
    t.text "recommendations"
    t.integer "seo_score"
    t.string "title"
    t.datetime "updated_at", null: false
    t.string "url"
    t.bigint "user_id"
    t.integer "word_count"
    t.index ["user_id"], name: "index_audits_on_user_id"
  end

  create_table "seo_analyses", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "h1_count"
    t.integer "h2_count"
    t.integer "images_count"
    t.integer "images_without_alt"
    t.float "load_time"
    t.string "meta_description"
    t.integer "seo_score"
    t.string "title"
    t.datetime "updated_at", null: false
    t.string "url"
    t.bigint "user_id", null: false
    t.integer "word_count"
    t.index ["user_id"], name: "index_seo_analyses_on_user_id"
  end

  create_table "users", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "email"
    t.string "name"
    t.string "password_digest"
    t.datetime "updated_at", null: false
  end

  add_foreign_key "activity_logs", "users"
  add_foreign_key "audits", "users"
  add_foreign_key "seo_analyses", "users"
end
