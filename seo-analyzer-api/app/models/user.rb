class User < ApplicationRecord
  has_secure_password
  has_many :seo_analyses
  validates :email, presence: true, uniqueness: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :name, presence: true
  has_many :audits, dependent: :destroy
  has_many :activity_logs, dependent: :destroy
  
  # Activity tracking callbacks
  after_create :log_creation_activity
  after_update :log_update_activity
  
  private
  
  def log_creation_activity
    ActivityLog.create!(
      user: self,
      action: 'user_created',
      entity_type: self.class.name,
      entity_id: id,
      ip_address: Current.ip_address,
      user_agent: Current.user_agent,
      metadata: {
        email: email,
        name: name
      }
    )
  rescue => e
    Rails.logger.error "Failed to log user creation: #{e.message}"
  end
  
  def log_update_activity
    ActivityLog.create!(
      user: self,
      action: 'user_updated',
      entity_type: self.class.name,
      entity_id: id,
      ip_address: Current.ip_address,
      user_agent: Current.user_agent,
      metadata: {
        email: email,
        changes: changes
      }
    )
  rescue => e
    Rails.logger.error "Failed to log user update: #{e.message}"
  end
end