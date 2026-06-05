class Audit < ApplicationRecord
  belongs_to :user, optional: true # optional: true allows guest scans too!
  serialize :recommendations, coder: JSON # Converts your array into readable text format
  
  # Validations to ensure data authenticity
  validates :url, presence: true, format: { with: URI::DEFAULT_PARSER.make_regexp(%w[http https]) }
  validates :seo_score, presence: true, numericality: { only_integer: true, in: 0..100 }
  validates :load_time, presence: true, numericality: { greater_than_or_equal_to: 0 }
  validates :h1_count, :h2_count, :images_count, :images_without_alt, :word_count, 
            presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  
  # Activity tracking callbacks
  after_create :log_creation_activity
  after_update :log_update_activity
  
  private
  
  def log_creation_activity
    ActivityLog.create!(
      user: user,
      action: 'audit_created',
      entity_type: self.class.name,
      entity_id: id,
      ip_address: Current.ip_address,
      user_agent: Current.user_agent,
      metadata: {
        url: url,
        seo_score: seo_score,
        load_time: load_time,
        word_count: word_count
      }
    )
  rescue => e
    Rails.logger.error "Failed to log audit creation: #{e.message}"
  end
  
  def log_update_activity
    ActivityLog.create!(
      user: user,
      action: 'audit_updated',
      entity_type: self.class.name,
      entity_id: id,
      ip_address: Current.ip_address,
      user_agent: Current.user_agent,
      metadata: {
        url: url,
        changes: changes
      }
    )
  rescue => e
    Rails.logger.error "Failed to log audit update: #{e.message}"
  end
end
