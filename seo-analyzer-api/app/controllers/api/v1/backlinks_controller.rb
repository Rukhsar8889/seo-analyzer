module Api
  module V1
    class BacklinksController < ApplicationController
      before_action :authenticate_user!

      def check
        domain = params[:domain].to_s.strip
        return render json: { error: "Enter a website domain." }, status: :bad_request if domain.blank?
        url = domain.match?(%r{\\Ahttps?://}i) ? domain : "https://#{domain}"

        begin
          response = PublicHtmlFetcher.fetch(url, timeout: 10)
          doc = Nokogiri::HTML(response.body)
          host = URI.parse(url).host.downcase.sub(/\\Awww\\./, "")
          links = doc.css("a[href]").filter_map do |anchor|
            href = anchor["href"].to_s.strip
            next if href.blank? || href.start_with?("#", "javascript:", "mailto:", "tel:")
            absolute = URI.join(url, href).to_s rescue nil
            next unless absolute
            parsed = URI.parse(absolute)
            next unless %w[http https].include?(parsed.scheme)
            text = anchor.text.to_s.gsub(/\\s+/, " ").strip
            internal = parsed.host.to_s.downcase.sub(/\\Awww\\./, "") == host
            { url: absolute, anchor_text: text, type: internal ? "internal" : "external" }
          rescue URI::InvalidURIError
            next
          end.uniq { |link| link[:url] }.first(100)

          internal_count = links.count { |link| link[:type] == "internal" }
          external_count = links.length - internal_count
          render json: {
            domain: host,
            page_title: doc.at("title")&.text&.strip.to_s,
            scanned_page: URI.join(url, "/").to_s,
            links_scanned: links.length,
            internal_links_count: internal_count,
            external_links_count: external_count,
            links: links,
            note: "This examines links found on the submitted homepage. It does not claim to discover third-party backlinks."
          }
        rescue PublicHtmlFetcher::UnsafeUrl => e
          render json: { error: e.message }, status: :bad_request
        rescue PublicHtmlFetcher::FetchError
          render json: { error: "Could not fetch this public homepage as HTML. Check the domain and try again." }, status: :unprocessable_entity
        end
      end
    end
  end
end
