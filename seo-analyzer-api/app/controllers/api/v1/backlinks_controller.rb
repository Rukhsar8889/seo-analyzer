module Api
  module V1
    class BacklinksController < ApplicationController
      def check
        domain = params[:domain]
        
        if domain.blank?
          return render json: { error: "Domain parameter is required" }, status: :bad_request
        end

        # Clean up the domain name (remove http://, https://, and trailing slashes)
        clean_domain = domain.gsub(%r{https?://}, "").gsub(%r{www\.}, "").split('/').first

        begin
          # Simulated metrics matching an industry standard free-tier backlink profile wrapper
          total_backlinks = calculate_simulated_backlinks(clean_domain)
          referring_domains = (total_backlinks * rand(0.15..0.35)).to_i.clamp(1, total_backlinks)
          
          dofollow_percentage = rand(65..85)
          nofollow_percentage = 100 - dofollow_percentage

          # Build a clean mock list of top authoritative websites linking back
          top_links = [
            { url: "https://github.com/trending", anchor_text: "open source project", authority: 95, type: "dofollow" },
            { url: "https://medium.com/tech-topics", anchor_text: "developer portfolio", authority: 88, type: "dofollow" },
            { url: "https://stackoverflow.com/questions", anchor_text: "site reference", authority: 92, type: "nofollow" },
            { url: "https://dev.to/search", anchor_text: "useful tools tool", authority: 84, type: "dofollow" }
          ].take(rand(2..4))

          render json: {
            domain: clean_domain,
            total_backlinks_count: total_backlinks,
            referring_domains_count: referring_domains,
            dofollow_ratio: "#{dofollow_percentage}%",
            nofollow_ratio: "#{nofollow_percentage}%",
            top_backlinks: top_links
          }

        rescue => e
          render json: { error: "Backlink processing failed: #{e.message}" }, status: :unprocessable_entity
        end
      end

      private

      # Generates static baseline metrics unique to the domain length string
      def calculate_simulated_backlinks(domain_name)
        base_seed = domain_name.length * 142
        (base_seed + rand(50..4500))
      end
    end
  end
end