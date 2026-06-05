class ActivityLog < ApplicationRecord
  belongs_to :user, optional: true
  serialize :metadata, coder: JSON
  
  validates :action, presence: true
  validates :entity_type, presence: true
  validates :entity_id, presence: true
  
  scope :recent, -> { order(created_at: :desc) }
  scope :for_user, ->(user) { where(user: user) }
  scope :for_entity, ->(entity_type, entity_id) { where(entity_type: entity_type, entity_id: entity_id) }
end
