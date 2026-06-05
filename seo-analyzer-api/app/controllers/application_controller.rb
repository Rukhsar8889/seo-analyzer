class ApplicationController < ActionController::API
  before_action :set_current_request_details
  
  def authenticate_user!
    token = request.headers["Authorization"]&.split(" ")&.last
    return render json: { error: "Unauthorized" }, status: :unauthorized unless token

    begin
      decoded = JWT.decode(token, Rails.application.secret_key_base)[0]
      @current_user = User.find(decoded["user_id"])
      Current.user = @current_user
    rescue => e
      render json: { error: "Unauthorized" }, status: :unauthorized
    end
  end
  
  private
  
  def set_current_request_details
    Current.ip_address = request.remote_ip
    Current.user_agent = request.user_agent
  end
end