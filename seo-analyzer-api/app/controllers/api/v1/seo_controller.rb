module Api
  module V1
    class SeoController < ApplicationController
      before_action :authenticate_user!

      def audits
        records = Audit.where(user: @current_user).order(created_at: :desc).limit(100)
        render json: records
      end

      def analyze
        url = params[:url]
        return render json: { error: "URL is required" }, status: :bad_request if url.blank?

        begin
          # Validate URL format before making request
          uri = URI.parse(url)
          raise URI::InvalidURIError unless uri.is_a?(URI::HTTP) || uri.is_a?(URI::HTTPS)
          
          start_time = Time.now
          response = PublicHtmlFetcher.fetch(url, timeout: 10)
          load_time = (Time.now - start_time).round(2)
          
          # Validate response
          raise "Failed to fetch URL" unless response.success?
          
          doc = Nokogiri::HTML(response.body)

          title = doc.at("title")&.text&.strip || ""
          meta_desc = doc.at('meta[name="description"]')&.[]("content")&.strip || ""
          h1s = doc.css("h1")
          h2s = doc.css("h2")
          images = doc.css("img")
          images_without_alt = images.select { |img| img["alt"].blank? }
          words = doc.at("body")&.text&.split&.length || 0

          score = calculate_score(title, meta_desc, h1s, words, load_time)
          recommendations = get_recommendations(title, meta_desc, h1s, words, load_time, images_without_alt)

          # --- SAVING DATA TO POSTGRESQL DATABASE ---
          audit = Audit.create!(
            user: @current_user, # Links to a user if logged in, stays nil if guest
            url: url,
            title: title,
            meta_description: meta_desc,
            h1_count: h1s.length,
            h2_count: h2s.length,
            images_count: images.length,
            images_without_alt: images_without_alt.length,
            word_count: words,
            load_time: load_time,
            seo_score: score,
            recommendations: recommendations
          )

          # Log the analysis activity
          log_analysis_activity(audit, url, score, load_time)

          # Return the saved audit record and disclose what the score measures.
          render json: audit.as_json.merge(scoring_note: "This is an on-page heuristic, not a Google ranking score. Response time measures the HTML fetch from this API host."), status: :created

        rescue PublicHtmlFetcher::UnsafeUrl => e
          render json: { error: e.message }, status: :bad_request
        rescue PublicHtmlFetcher::FetchError => e
          log_analysis_error(url, e.message)
          render json: { error: e.message }, status: :unprocessable_entity
        rescue => e
          log_analysis_error(url, e.message)
          render json: { error: "Could not analyze this website." }, status: :unprocessable_entity
        end
      end

      private

      def calculate_score(title, meta_desc, h1s, words, load_time)
        score = 0
        score += 20 if title.length.between?(30, 60)
        score += 20 if meta_desc.length.between?(120, 160)
        score += 20 if h1s.length == 1
        score += 20 if words > 300
        score += 20 if load_time < 3
        score
      end

      def get_recommendations(title, meta_desc, h1s, words, load_time, images_without_alt)
        recs = []
        recs << "Title should be between 30-60 characters" unless title.length.between?(30, 60)
        recs << "Meta description should be between 120-160 characters" unless meta_desc.length.between?(120, 160)
        recs << "Page should have exactly one H1 tag" unless h1s.length == 1
        recs << "Add more content - aim for 300+ words" if words < 300
        recs << "Improve page load time - currently #{load_time}s" if load_time >= 3
        recs << "#{images_without_alt.length} images missing alt text" if images_without_alt.length > 0
        recs
      end

      def log_analysis_activity(audit, url, score, load_time)
        ActivityLog.create!(
          user: @current_user,
          action: 'seo_analysis_performed',
          entity_type: 'Audit',
          entity_id: audit.id,
          ip_address: Current.ip_address,
          user_agent: Current.user_agent,
          metadata: {
            url: url,
            seo_score: score,
            load_time: load_time,
            timestamp: Time.now.iso8601
          }
        )
      rescue => e
        Rails.logger.error "Failed to log analysis activity: #{e.message}"
      end

      def log_analysis_error(url, error_message)
        ActivityLog.create!(
          user: @current_user,
          action: 'seo_analysis_failed',
          entity_type: 'Audit',
          entity_id: nil,
          ip_address: Current.ip_address,
          user_agent: Current.user_agent,
          metadata: {
            url: url,
            error: error_message,
            timestamp: Time.now.iso8601
          }
        )
      rescue => e
        Rails.logger.error "Failed to log analysis error: #{e.message}"
      end
    end
  end
end