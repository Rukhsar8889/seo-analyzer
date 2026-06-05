module Api
  module V1
    class HealthController < ApplicationController
      def index
        render json: { status: "ok", message: "SEO Analyzer API is running!" }
      end
    end
  end
end