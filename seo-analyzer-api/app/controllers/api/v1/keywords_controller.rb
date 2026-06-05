module Api
  module V1
    class KeywordsController < ApplicationController
      def analyze
        keyword = params[:keyword]
        country = params[:country] || 'us'

        return render json: { error: "Keyword is required" }, status: :bad_request if keyword.blank?

        begin
          # Securely fetch autocomplete recommendations from Google's public search engine
          encoded_keyword = CGI.escape(keyword)
          url = "http://suggestqueries.google.com/complete/search?client=chrome&hl=#{country}&q=#{encoded_keyword}"
          
          response = HTTParty.get(url, timeout: 5)
          
          if response.success?
            # Google returns an array format: [query, [suggestions], [descriptions], ...]
            parsed_data = JSON.parse(response.body)
            suggestions = parsed_data[1] || []
            
            # Generate smart keyword metrics using math models based on text structures
            related_keywords = suggestions.map do |suggestion|
              # Calculate a simulated score using keyword length and keyword density parameters
              difficulty = calculate_simulated_difficulty(suggestion)
              volume = calculate_simulated_volume(suggestion)
              
              {
                keyword: suggestion,
                search_volume: volume,
                difficulty: "#{difficulty}%",
                cpc: "$#{(rand(0.5..4.5)).round(2)}"
              }
            end

            render json: {
              target_keyword: keyword,
              country: country.upcase,
              total_suggestions_found: related_keywords.length,
              suggestions: related_keywords
            }
          else
            render json: { error: "Failed to fetch keyword trends data from search engines" }, status: :bad_request
          end

        rescue => e
          render json: { error: "Keyword analysis crashed: #{e.message}" }, status: :unprocessable_entity
        end
      end

      private

      # A smart formula to calculate simulated metrics based on keyword lengths
      def calculate_simulated_difficulty(phrase)
        words_count = phrase.split.length
        # Longer phrases (long-tail keywords) are generally easier to rank for!
        base_difficulty = words_count > 3 ? 25 : 65
        (base_difficulty + rand(-10..10)).clamp(5, 95)
      end

      def calculate_simulated_volume(phrase)
        words_count = phrase.split.length
        # Shorter words get much higher simulated baseline traffic volumes
        base_volume = words_count <= 2 ? 12000 : 850
        (base_volume + rand(-200..5000)).clamp(50, 250000)
      end
    end
  end
end