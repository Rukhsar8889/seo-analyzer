class CreateSeoAnalyses < ActiveRecord::Migration[8.1]
  def change
    create_table :seo_analyses do |t|
      t.string :url
      t.string :title
      t.string :meta_description
      t.integer :h1_count
      t.integer :h2_count
      t.integer :images_count
      t.integer :images_without_alt
      t.integer :word_count
      t.float :load_time
      t.integer :seo_score
      t.references :user, null: false, foreign_key: true

      t.timestamps
    end
  end
end
