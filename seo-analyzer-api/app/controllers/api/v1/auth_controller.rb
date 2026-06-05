module Api
  module V1
    class AuthController < ApplicationController
      def register
        user = User.new(user_params)
        if user.save
          token = generate_token(user.id)
          log_auth_activity('user_registered', user)
          render json: { token: token, user: { id: user.id, name: user.name, email: user.email } }, status: :created
        else
          log_auth_error('registration_failed', params[:email], user.errors.full_messages)
          render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def login
        user = User.find_by(email: params[:email])
        if user&.authenticate(params[:password])
          token = generate_token(user.id)
          log_auth_activity('user_logged_in', user)
          render json: { token: token, user: { id: user.id, name: user.name, email: user.email } }
        else
          log_auth_error('login_failed', params[:email], 'Invalid email or password')
          render json: { error: "Invalid email or password" }, status: :unauthorized
        end
      end

      private

      def user_params
        params.permit(:name, :email, :password, :password_confirmation)
      end

      def generate_token(user_id)
        payload = { user_id: user_id, exp: 24.hours.from_now.to_i }
        JWT.encode(payload, Rails.application.secret_key_base)
      end

      def log_auth_activity(action, user)
        ActivityLog.create!(
          user: user,
          action: action,
          entity_type: 'User',
          entity_id: user.id,
          ip_address: Current.ip_address,
          user_agent: Current.user_agent,
          metadata: {
            email: user.email,
            timestamp: Time.now.iso8601
          }
        )
      rescue => e
        Rails.logger.error "Failed to log auth activity: #{e.message}"
      end

      def log_auth_error(action, email, error_message)
        ActivityLog.create!(
          user: nil,
          action: action,
          entity_type: 'User',
          entity_id: nil,
          ip_address: Current.ip_address,
          user_agent: Current.user_agent,
          metadata: {
            email: email,
            error: error_message,
            timestamp: Time.now.iso8601
          }
        )
      rescue => e
        Rails.logger.error "Failed to log auth error: #{e.message}"
      end
    end
  end
end