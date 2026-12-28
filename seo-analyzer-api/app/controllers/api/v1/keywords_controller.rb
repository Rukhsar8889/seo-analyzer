module Api
  module V1
    class KeywordsController < ApplicationController
      before_action :authenticate_user!

      SUPPORTED_COUNTRIES = %w[us uk in au ca de fr].freeze
      MAX_KEYWORD_LENGTH = 120

      def analyze
        keyword = params[:keyword].to_s.strip
        country = params[:country].to_s.downcase
        country = "us" if country.blank?

        return render json: { error: "Keyword is required" }, status: :bad_request if keyword.blank?
        return render json: { error: "Keyword must be #{MAX_KEYWORD_LENGTH} characters or fewer" }, status: :unprocessable_entity if keyword.length > MAX_KEYWORD_LENGTH
        return render json: { error: "Unsupported country" }, status: :unprocessable_entity unless SUPPORTED_COUNTRIES.include?(country)

        response = HTTParty.get(
          "https://suggestqueries.google.com/complete/search",
          query: { client: "chrome", hl: country, q: keyword },
          timeout: 5,
          open_timeout: 3,
          headers: { "Accept" => "application/json" }
        )

        unless response.success?
          return render json: { error: "Keyword suggestions are temporarily unavailable" }, status: :bad_gateway
        end

        parsed_data = JSON.parse(response.body)
        suggestions = parsed_data[1].is_a?(Array) ? parsed_data[1] : []
        related_keywords = suggestions.filter_map do |suggestion|
          value = suggestion.to_s.strip
          { keyword: value } if value.present?
        end

        render json: {
          target_keyword: keyword,
          country: country.upcase,
          total_suggestions_found: related_keywords.length,
          data_source: "Google autocomplete suggestions",
          metrics_available: false,
          suggestions: related_keywords
        }
      rescue JSON::ParserError, HTTParty::Error, Timeout::Error, SocketError
        render json: { error: "Keyword suggestions are temporarily unavailable" }, status: :bad_gateway
      end
    end
  end
end
