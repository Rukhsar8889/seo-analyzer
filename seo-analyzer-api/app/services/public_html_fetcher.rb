require "ipaddr"
require "resolv"
require "uri"

class PublicHtmlFetcher
  class UnsafeUrl < StandardError; end
  class FetchError < StandardError; end

  PRIVATE_RANGES = %w[
    0.0.0.0/8 10.0.0.0/8 100.64.0.0/10 127.0.0.0/8 169.254.0.0/16
    172.16.0.0/12 192.0.0.0/24 192.0.2.0/24 192.168.0.0/16
    198.18.0.0/15 198.51.100.0/24 203.0.113.0/24 224.0.0.0/4 240.0.0.0/4
    ::/128 ::1/128 fc00::/7 fe80::/10 2001:db8::/32
  ].map { |range| IPAddr.new(range) }.freeze

  def self.fetch(value, timeout: 10)
    uri = URI.parse(value.to_s)
    unless %w[http https].include?(uri.scheme) && uri.host && uri.userinfo.nil? && [nil, 80, 443].include?(uri.port)
      raise UnsafeUrl, "Use a public HTTP or HTTPS website URL."
    end

    addresses = begin
      IPAddr.new(uri.host)
      [uri.host]
    rescue IPAddr::InvalidAddressError
      Resolv.getaddresses(uri.host)
    end
    raise UnsafeUrl, "The hostname did not resolve to a public address." if addresses.empty?

    addresses.each do |address|
      ip = IPAddr.new(address)
      if PRIVATE_RANGES.any? { |range| range.family == ip.family && range.include?(ip) }
        raise UnsafeUrl, "Private and local network addresses cannot be audited."
      end
    end

    response = HTTParty.get(
      uri.to_s,
      timeout: timeout,
      open_timeout: [timeout, 5].min,
      follow_redirects: false,
      headers: { "User-Agent" => "SEOScopeBot/1.0 (+https://github.com/Rukhsar8889/seo-analyzer)" }
    )
    raise FetchError, "The website returned an unsuccessful response." unless response.success?
    content_type = response.headers["content-type"].to_s
    raise FetchError, "The URL did not return an HTML page." unless content_type.empty? || content_type.include?("text/html")
    raise FetchError, "The HTML response is too large to analyze." if response.body.to_s.bytesize > 2_000_000
    response
  rescue URI::InvalidURIError, Resolv::ResolvError, SocketError, Net::OpenTimeout, Net::ReadTimeout, HTTParty::Error
    raise FetchError, "Could not fetch this public website."
  end
end
