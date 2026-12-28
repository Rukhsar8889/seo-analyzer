module Api
  module V1
    class CompetitorsController < ApplicationController
      before_action :authenticate_user!

      def compare
        url_a = params[:url_a].to_s.strip
        url_b = params[:url_b].to_s.strip
        return render json: { error: "Both url_a and url_b are required." }, status: :bad_request if url_a.blank? || url_b.blank?

        begin
          score_a, details_a = audit_site(url_a)
          score_b, details_b = audit_site(url_b)
          winner = score_a > score_b ? url_a : (score_b > score_a ? url_b : "Tie")
          render json: {
            comparison: {
              site_a: { url: url_a, seo_score: score_a, metrics: details_a },
              site_b: { url: url_b, seo_score: score_b, metrics: details_b }
            },
            winner: winner,
            score_note: "Scores are a simple on-page heuristic, not a search ranking prediction."
          }
        rescue PublicHtmlFetcher::UnsafeUrl => e
          render json: { error: e.message }, status: :bad_request
        rescue PublicHtmlFetcher::FetchError
          render json: { error: "One of the sites could not be fetched as public HTML. Check the URL and try again." }, status: :unprocessable_entity
        end
      end

      private

      def audit_site(url)
        response = PublicHtmlFetcher.fetch(url, timeout: 8)
        doc = Nokogiri::HTML(response.body)
        title = doc.at("title")&.text&.strip || ""
        description = doc.at('meta[name="description"]')&.[]("content")&.strip || ""
        h1_count = doc.css("h1").length
        words = doc.at("body")&.text&.split&.length || 0
        score = 0
        score += 25 if title.length.between?(30, 60)
        score += 25 if description.length.between?(120, 160)
        score += 25 if h1_count == 1
        score += 25 if words > 300
        [score, { title_length: title.length, meta_length: description.length, h1_count: h1_count, word_count: words }]
      end
    end
  end
end
