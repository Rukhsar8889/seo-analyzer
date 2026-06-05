class CreateAudits < ActiveRecord::Migration[8.1]
  def change
    create_table :audits do |t|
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
      t.text :recommendations

      t.timestamps
    end
  end
end
