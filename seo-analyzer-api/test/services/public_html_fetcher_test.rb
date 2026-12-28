require "test_helper"

class PublicHtmlFetcherTest < ActiveSupport::TestCase
  test "rejects loopback IP addresses" do
    assert_raises(PublicHtmlFetcher::UnsafeUrl) do
      PublicHtmlFetcher.fetch("http://127.0.0.1")
    end
  end

  test "rejects private network IP addresses" do
    assert_raises(PublicHtmlFetcher::UnsafeUrl) do
      PublicHtmlFetcher.fetch("http://192.168.1.10")
    end
  end

  test "rejects unsupported schemes and ports" do
    assert_raises(PublicHtmlFetcher::UnsafeUrl) do
      PublicHtmlFetcher.fetch("file:///etc/passwd")
    end

    assert_raises(PublicHtmlFetcher::UnsafeUrl) do
      PublicHtmlFetcher.fetch("https://example.com:8443")
    end
  end
end
