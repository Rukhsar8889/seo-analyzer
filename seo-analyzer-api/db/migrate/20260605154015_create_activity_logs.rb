class CreateActivityLogs < ActiveRecord::Migration[8.1]
  def change
    create_table :activity_logs do |t|
      t.references :user, null: true, foreign_key: true
      t.string :action
      t.string :entity_type
      t.integer :entity_id
      t.string :ip_address
      t.string :user_agent
      t.json :metadata

      t.timestamps
    end
  end
end
