// Unofficial Speedtest API client for Java 11+.
// Not affiliated with Speedtest. Endpoint reference: https://maviapi.com/apis/speedtest

package com.maviapi.speedtest;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;

/** Speedtest API client. Every method returns the response body: a JSON document. */
public class SpeedtestClient {
    public static final String DEMO_KEY = "mvk_test_playground_5f3c1a8d";

    /** An error status answered by the API. Its body is a JSON object with "error" and "message". */
    public static class ApiError extends RuntimeException {
        private final int status;
        private final String body;

        public ApiError(int status, String body) {
            super(status + ": " + body);
            this.status = status;
            this.body = body;
        }

        public int getStatus() {
            return status;
        }

        public String getBody() {
            return body;
        }
    }

    private final String apiKey;
    private final String baseUrl;
    private final HttpClient http = HttpClient.newHttpClient();

    /** Uses the MAVIAPI_API_KEY environment variable, then the shared demo key. */
    public SpeedtestClient() {
        this(null, null);
    }

    public SpeedtestClient(String apiKey) {
        this(apiKey, null);
    }

    public SpeedtestClient(String apiKey, String baseUrl) {
        this.apiKey = first(apiKey, System.getenv("MAVIAPI_API_KEY"), DEMO_KEY);
        String root = first(baseUrl, System.getenv("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        while (root.endsWith("/")) {
            root = root.substring(0, root.length() - 1);
        }
        this.baseUrl = root + "/v1/sites/speedtest";
    }

    /**
     * Speedtest Global Index city ranking (median speeds) for fixed broadband or mobile.
     * Filter with q by city or country.
     *
     * Parameters:
     *   type (string): Connection type: fixed broadband or mobile. One of: fixed, mobile
     *   q (string): Filter by city name, or country name / ISO code
     *   limit (integer): Page size
     *   offset (integer): Items to skip
     *   refresh (boolean): Bypass and repopulate the cache
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String cities(Map<String, Object> params) {
        return get("/cities", params);
    }

    /**
     * Every country in the Speedtest Global Index with its fixed and mobile median and
     * mean speeds and ranks. Use slug with /countries/{slug}.
     *
     * Parameters:
     *   q (string): Filter by country name, ISO code or slug
     *   limit (integer): Page size
     *   offset (integer): Items to skip
     *   refresh (boolean): Bypass and repopulate the cache
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String countries(Map<String, Object> params) {
        return get("/countries", params);
    }

    /**
     * One country's Speedtest Global Index report: current fixed and mobile median/mean
     * speeds, rank and rank change, plus 13 months of monthly history.
     *
     * Parameters:
     *   slug (string, required): Country slug from /countries or /rankings
     *   refresh (boolean): Bypass and repopulate the cache
     *   undefined (string)
     */
    public String countriesBySlug(Map<String, Object> params) {
        return get("/countries/{slug}", params, "slug");
    }

    /**
     * Country overview in one call: resolve a country by name or ISO code, then return its
     * fixed and mobile ranks and speeds, its ranked cities, 13-month history and its test
     * servers (paginated).
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   q (string, required): Country name, ISO code or slug
     *   include (string): Which extra legs to chain: monthly history, test servers,
     *     both, or neither. One of: all, history, servers, none
     *   limit (integer): Page size
     *   offset (integer): Items to skip
     *   refresh (boolean): Bypass and repopulate the cache
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String explore(Map<String, Object> params) {
        return get("/explore", params, "q");
    }

    /**
     * Country overview in one call with exact country matching: q is matched exactly
     * against ISO-2 and ISO-3 codes, country names and common aliases (UK, USA, UAE,
     * Holland), so UK is the United Kingdom, never Ukraine. No exact match answers 400
     * with candidates. Returns fixed and mobile ranks and speeds, ranked cities, 13-month
     * history and test servers (paginated).
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   q (string, required): Country, matched exactly: ISO-2 code (GB), ISO-3 code
     *     (GBR), name (United Kingdom), slug or a common alias (UK, USA, UAE). Case and
     *     accents are ignored. No exact match answers 400 with candidates
     *   include (string): Which extra legs to chain: monthly history, test servers,
     *     both, or neither. One of: all, history, servers, none
     *   limit (integer): Page size
     *   offset (integer): Items to skip
     *   refresh (boolean): Bypass and repopulate the cache
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String exploreV2(Map<String, Object> params) {
        return get("/explore-v2", params, "q");
    }

    /**
     * Worldwide median and mean fixed-broadband and mobile speeds for the latest month,
     * with 13 months of history.
     *
     * Parameters:
     *   refresh (boolean): Bypass and repopulate the cache
     *   undefined (string)
     */
    public String global(Map<String, Object> params) {
        return get("/global", params);
    }

    /**
     * Speedtest Global Index country ranking for fixed broadband or mobile internet, by
     * median or mean speed (download, upload, latency, jitter, rank and month-over-month
     * rank change). Filter by country with q.
     *
     * Parameters:
     *   type (string): Connection type: fixed broadband or mobile. One of: fixed, mobile
     *   metric (string): Which speed statistic the ranking is based on. One of: median,
     *     mean
     *   q (string): Filter by country name, ISO code or slug
     *   limit (integer): Page size
     *   offset (integer): Items to skip
     *   refresh (boolean): Bypass and repopulate the cache
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String rankings(Map<String, Object> params) {
        return get("/rankings", params);
    }

    /**
     * One shared Speedtest result by its id (the number in speedtest.net/result/<id>):
     * download and upload in Mbps, ping and loaded latencies, ISP, test server, connection
     * type and test time. Unknown ids return found:false.
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   id (string, required): Numeric Speedtest result id (the number in a
     *     speedtest.net/result/<id> share link)
     *   refresh (boolean): Bypass and repopulate the cache
     *   undefined (string)
     */
    public String resultsById(Map<String, Object> params) {
        return get("/results/{id}", params, "id");
    }

    /**
     * Search Speedtest test servers by city, country or sponsor (network) name. Returns up
     * to 100 servers with id, sponsor, location, host and coordinates.
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   search (string, required): City, country or sponsor name
     *   limit (integer): Page size
     *   offset (integer): Items to skip
     *   refresh (boolean): Bypass and repopulate the cache
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String servers(Map<String, Object> params) {
        return get("/servers", params, "search");
    }

    private static String first(String... values) {
        for (String value : values) {
            if (value != null && !value.isEmpty()) {
                return value;
            }
        }
        return "";
    }

    private String get(String path, Map<String, Object> params, String... required) {
        for (String name : required) {
            if (params.get(name) == null) {
                throw new IllegalArgumentException("Missing required parameter: " + name);
            }
        }
        StringBuilder query = new StringBuilder();
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            if (entry.getValue() == null) {
                continue;
            }
            String token = "{" + entry.getKey() + "}";
            String text = URLEncoder.encode(String.valueOf(entry.getValue()), StandardCharsets.UTF_8);
            if (path.contains(token)) {
                path = path.replace(token, text.replace("+", "%20"));
            } else {
                query.append(query.length() == 0 ? "?" : "&")
                    .append(URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8))
                    .append("=")
                    .append(text);
            }
        }
        HttpRequest request = HttpRequest.newBuilder(URI.create(baseUrl + path + query))
            .timeout(Duration.ofSeconds(120))
            .header("Authorization", "Bearer " + apiKey)
            .header("Accept", "application/json")
            .header("User-Agent", "speedtest-unofficial-sdk/0.1.0 (java)")
            .GET()
            .build();
        try {
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                throw new ApiError(response.statusCode(), response.body());
            }
            return response.body();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
