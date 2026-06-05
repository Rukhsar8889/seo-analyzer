module Api
  module V1
    class CompetitorsController < ApplicationController
      def compare
        url_a = params[:url_a]
        url_b = params[:url_b]

        if url_a.blank? || url_b.blank?
          return render json: { error: "Both url_a and url_b are required" }, status: :bad_request
        end

        begin
          # Run our existing auditor logic on the first URL
          score_a, details_a = audit_site(url_a)
          
          # Run our existing auditor logic on the second URL
          score_b, details_b = audit_site(url_b)

          render json: {
            comparison: {
              site_a: { url: url_a, seo_score: score_a, metrics: details_a },
              site_b: { url: url_b, seo_score: score_b, metrics: details_b }
            },
            winner: score_a > score_b ? url_a : (score_b > score_a ? url_b : "Tie")
          }
        rescue => e
          render json: { error: "Comparison failed: #{e.message}" }, status: :unprocessable_entity
        end
      end

      private

      def audit_site(url)
        response = HTTParty.get(url, timeout: 5, follow_redirects: true)
        doc = Nokogiri::HTML(response.body)

        title = doc.at("title")&.text&.strip || ""
        meta_desc = doc.at('meta[name="description"]')&.[]("content")&.strip || ""
        h1_count = doc.css("h1").length
        words = doc.at("body")&.text&.split&.length || 0

        # Quick score math matching your exact algorithm style
        score = 0
        score += 25 if title.length.between?(30, 60)
        score += 25 if meta_desc.length.between?(120, 160)
        score += 25 if h1_count == 1
        score += 25 if words > 300

        return score, { title_length: title.length, meta_length: meta_desc.length, h1_count: h1_count, word_count: words }
      end
    end
  end
end