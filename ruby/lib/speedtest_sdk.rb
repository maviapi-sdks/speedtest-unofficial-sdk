# frozen_string_literal: true

# Unofficial Speedtest API client for Ruby.
# Not affiliated with Speedtest. Endpoint reference: https://maviapi.com/apis/speedtest

require "json"
require "net/http"
require "uri"

module SpeedtestSdk
  VERSION = "0.1.0"
  DEMO_KEY = "mvk_test_playground_5f3c1a8d"

  # An error status answered by the API.
  class ApiError < StandardError
    attr_reader :status, :code

    def initialize(status, code, message)
      super("#{status} #{code}: #{message}")
      @status = status
      @code = code
    end
  end

  class Client
    # With no api_key it uses the MAVIAPI_API_KEY environment variable, then the
    # shared demo key.
    def initialize(api_key: nil, base_url: nil, timeout: 120)
      given = ->(*values) { values.find { |value| value && !value.empty? } }
      @api_key = given.call(api_key, ENV["MAVIAPI_API_KEY"], DEMO_KEY)
      root = given.call(base_url, ENV["MAVIAPI_BASE_URL"], "https://api.maviapi.com")
      @base_url = root.sub(%r{/+\z}, "") + "/v1/sites/speedtest"
      @timeout = timeout
    end

    # Speedtest Global Index city ranking (median speeds) for fixed broadband or mobile.
    # Filter with q by city or country.
    #
    # Parameters:
    #   type (string): Connection type: fixed broadband or mobile. One of: fixed, mobile
    #   q (string): Filter by city name, or country name / ISO code
    #   limit (integer): Page size
    #   offset (integer): Items to skip
    #   refresh (boolean): Bypass and repopulate the cache
    #   undefined (string)
    #   undefined (string)
    #   undefined (string)
    def cities(**params)
      get("/cities", params, %w[])
    end

    # Every country in the Speedtest Global Index with its fixed and mobile median and
    # mean speeds and ranks. Use slug with /countries/{slug}.
    #
    # Parameters:
    #   q (string): Filter by country name, ISO code or slug
    #   limit (integer): Page size
    #   offset (integer): Items to skip
    #   refresh (boolean): Bypass and repopulate the cache
    #   undefined (string)
    #   undefined (string)
    #   undefined (string)
    def countries(**params)
      get("/countries", params, %w[])
    end

    # One country's Speedtest Global Index report: current fixed and mobile median/mean
    # speeds, rank and rank change, plus 13 months of monthly history.
    #
    # Parameters:
    #   slug (string, required): Country slug from /countries or /rankings
    #   refresh (boolean): Bypass and repopulate the cache
    #   undefined (string)
    def countries_by_slug(**params)
      get("/countries/{slug}", params, %w[slug])
    end

    # Country overview in one call: resolve a country by name or ISO code, then return its
    # fixed and mobile ranks and speeds, its ranked cities, 13-month history and its test
    # servers (paginated).
    #
    # Each successful request uses 10 credits.
    #
    # Parameters:
    #   q (string, required): Country name, ISO code or slug
    #   include (string): Which extra legs to chain: monthly history, test servers,
    #     both, or neither. One of: all, history, servers, none
    #   limit (integer): Page size
    #   offset (integer): Items to skip
    #   refresh (boolean): Bypass and repopulate the cache
    #   undefined (string)
    #   undefined (string)
    #   undefined (string)
    def explore(**params)
      get("/explore", params, %w[q])
    end

    # Country overview in one call with exact country matching: q is matched exactly
    # against ISO-2 and ISO-3 codes, country names and common aliases (UK, USA, UAE,
    # Holland), so UK is the United Kingdom, never Ukraine. No exact match answers 400
    # with candidates. Returns fixed and mobile ranks and speeds, ranked cities, 13-month
    # history and test servers (paginated).
    #
    # Each successful request uses 10 credits.
    #
    # Parameters:
    #   q (string, required): Country, matched exactly: ISO-2 code (GB), ISO-3 code
    #     (GBR), name (United Kingdom), slug or a common alias (UK, USA, UAE). Case and
    #     accents are ignored. No exact match answers 400 with candidates
    #   include (string): Which extra legs to chain: monthly history, test servers,
    #     both, or neither. One of: all, history, servers, none
    #   limit (integer): Page size
    #   offset (integer): Items to skip
    #   refresh (boolean): Bypass and repopulate the cache
    #   undefined (string)
    #   undefined (string)
    #   undefined (string)
    def explore_v2(**params)
      get("/explore-v2", params, %w[q])
    end

    # Worldwide median and mean fixed-broadband and mobile speeds for the latest month,
    # with 13 months of history.
    #
    # Parameters:
    #   refresh (boolean): Bypass and repopulate the cache
    #   undefined (string)
    def global(**params)
      get("/global", params, %w[])
    end

    # Speedtest Global Index country ranking for fixed broadband or mobile internet, by
    # median or mean speed (download, upload, latency, jitter, rank and month-over-month
    # rank change). Filter by country with q.
    #
    # Parameters:
    #   type (string): Connection type: fixed broadband or mobile. One of: fixed, mobile
    #   metric (string): Which speed statistic the ranking is based on. One of: median,
    #     mean
    #   q (string): Filter by country name, ISO code or slug
    #   limit (integer): Page size
    #   offset (integer): Items to skip
    #   refresh (boolean): Bypass and repopulate the cache
    #   undefined (string)
    #   undefined (string)
    #   undefined (string)
    def rankings(**params)
      get("/rankings", params, %w[])
    end

    # One shared Speedtest result by its id (the number in speedtest.net/result/<id>):
    # download and upload in Mbps, ping and loaded latencies, ISP, test server, connection
    # type and test time. Unknown ids return found:false.
    #
    # Each successful request uses 10 credits.
    #
    # Parameters:
    #   id (string, required): Numeric Speedtest result id (the number in a
    #     speedtest.net/result/<id> share link)
    #   refresh (boolean): Bypass and repopulate the cache
    #   undefined (string)
    def results_by_id(**params)
      get("/results/{id}", params, %w[id])
    end

    # Search Speedtest test servers by city, country or sponsor (network) name. Returns up
    # to 100 servers with id, sponsor, location, host and coordinates.
    #
    # Each successful request uses 10 credits.
    #
    # Parameters:
    #   search (string, required): City, country or sponsor name
    #   limit (integer): Page size
    #   offset (integer): Items to skip
    #   refresh (boolean): Bypass and repopulate the cache
    #   undefined (string)
    #   undefined (string)
    #   undefined (string)
    def servers(**params)
      get("/servers", params, %w[search])
    end

    private

    def get(path, params, required)
      params = params.transform_keys(&:to_s)
      missing = required.find { |name| params[name].nil? }
      raise ArgumentError, "missing required parameter: #{missing}" if missing

      query = {}
      params.each do |name, value|
        next if value.nil?

        token = "{#{name}}"
        if path.include?(token)
          path = path.sub(token, URI.encode_www_form_component(value.to_s).gsub("+", "%20"))
        else
          query[name] = value.to_s
        end
      end
      uri = URI(@base_url + path)
      uri.query = URI.encode_www_form(query) unless query.empty?
      request = Net::HTTP::Get.new(uri)
      request["Authorization"] = "Bearer #{@api_key}"
      request["Accept"] = "application/json"
      request["User-Agent"] = "speedtest-unofficial-sdk/0.1.0 (ruby)"
      response = Net::HTTP.start(uri.hostname, uri.port, use_ssl: uri.scheme == "https", read_timeout: @timeout) do |http|
        http.request(request)
      end
      data = begin
        JSON.parse(response.body.to_s)
      rescue JSON::ParserError
        nil
      end
      return data if response.is_a?(Net::HTTPSuccess)

      detail = data.is_a?(Hash) ? data : {}
      raise ApiError.new(response.code.to_i, detail["error"] || "http_error", detail["message"] || response.body.to_s[0, 200])
    end
  end
end
