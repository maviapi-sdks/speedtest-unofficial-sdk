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
     * Speedtest Global Index city ranking (median speeds) for the latest month, ordered by
     * rank, with download, upload, latency, jitter and rank change per city.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   type (string): connection type, "fixed" (broadband) or "mobile". One of: fixed,
     *     mobile
     *   q (string): optional filter by city name (substring, case and accents ignored),
     *     or by country name, ISO-2 code or slug
     *   limit (integer): Rows in one page, 1 to 200 (default 50)
     *   offset (integer): Rows to skip before the page starts (default 0)
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String cities(Map<String, Object> params) {
        return get("/cities", params);
    }

    /**
     * Every country in the Speedtest Global Index, alphabetically, with its latest fixed
     * and mobile median and mean rank, download, upload and latency (null where the
     * country is not ranked for that type). Use slug with /countries/{slug}.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   q (string): optional filter by country name (substring, case and accents
     *     ignored), ISO-2 code or slug
     *   limit (integer): Rows in one page, 1 to 200 (default 50)
     *   offset (integer): Rows to skip before the page starts (default 0)
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String countries(Map<String, Object> params) {
        return get("/countries", params);
    }

    /**
     * One country's Speedtest Global Index report: latest fixed and mobile median and mean
     * rank, previous rank, rank change, download, upload and latency, plus 13 months of
     * monthly history (month, rank, speeds, latency, jitter) in date order. A month the
     * country was not ranked is absent from its history.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   slug (string, required): country slug as given by /countries or /rankings, e.g.
     *     "germany", "united-states"
     *   undefined (string)
     */
    public String countriesBySlug(Map<String, Object> params) {
        return get("/countries/{slug}", params, "slug");
    }

    /**
     * Country overview in one call: the country's latest fixed and mobile median/mean
     * ranks and speeds, its ranked cities (fixed and mobile, by rank), its 13-month
     * history and its Speedtest test servers in that country (up to 100, ordered by city
     * and id). found is false when no country matches q.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   q (string): country name (exact, else the first country whose name contains it),
     *     ISO-2 code or slug
     *   include (string): extra legs to add: "all" (history and servers), "history",
     *     "servers" or "none"; history is null and servers empty when left out. One of:
     *     all, history, servers, none
     *   limit (integer): Rows in one page, 1 to 200 (default 50)
     *   offset (integer): Rows to skip before the page starts (default 0)
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String explore(Map<String, Object> params) {
        return get("/explore", params);
    }

    /**
     * Country overview in one call with exact country matching: what q resolved to, the
     * country's latest fixed and mobile median/mean ranks and speeds, its ranked cities,
     * 13-month history and Speedtest test servers in that country (up to 100, ordered by
     * city and id). "UK" is the United Kingdom, never Ukraine. A q with no exact match is
     * answered 400 with candidate countries.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   q (string): country matched exactly, case and accents ignored: ISO-2 code (GB),
     *     ISO-3 code (GBR), name (United Kingdom), slug (united-kingdom) or a common alias
     *     (UK, USA, UAE, Holland)
     *   include (string): extra legs to add: "all" (history and servers), "history",
     *     "servers" or "none"; history is null and servers empty when left out. One of:
     *     all, history, servers, none
     *   limit (integer): Rows in one page, 1 to 200 (default 50)
     *   offset (integer): Rows to skip before the page starts (default 0)
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String exploreV2(Map<String, Object> params) {
        return get("/explore-v2", params);
    }

    /**
     * Worldwide median and mean fixed-broadband and mobile speeds for the latest Global
     * Index month (download, upload, latency, jitter), each with 13 months of history in
     * date order.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   undefined (string)
     */
    public String global(Map<String, Object> params) {
        return get("/global", params);
    }

    /**
     * Speedtest Global Index country ranking for the latest month, ordered by rank:
     * download, upload, latency, jitter, rank and month-over-month rank change per
     * country.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   type (string): connection type, "fixed" (broadband) or "mobile". One of: fixed,
     *     mobile
     *   metric (string): statistic the ranking is based on, "median" or "mean". One of:
     *     median, mean
     *   q (string): optional filter by country name (substring, case and accents
     *     ignored), ISO-2 code or slug
     *   limit (integer): Rows in one page, 1 to 200 (default 50)
     *   offset (integer): Rows to skip before the page starts (default 0)
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String rankings(Map<String, Object> params) {
        return get("/rankings", params);
    }

    /**
     * One shared Speedtest result by id: test time (UTC), download and upload in Mbps,
     * ping and idle/download/upload loaded latencies in ms, ISP, provider, connection type
     * and mode, test server and additional servers. An unknown id returns only id and
     * found:false.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   id (string, required): numeric Speedtest result id, the number in a
     *     speedtest.net/result/<id> share link
     *   undefined (string)
     */
    public String resultsById(Map<String, Object> params) {
        return get("/results/{id}", params, "id");
    }

    /**
     * Speedtest test servers whose city, country or sponsor (network) matches the search,
     * up to 100, ordered by country, city and id: id, city name, sponsor, country, host,
     * HTTPS support, coordinates and ISP id.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   search (string): city, country or sponsor name, e.g. "berlin", "Vodafone"
     *   limit (integer): Rows in one page, 1 to 200 (default 50)
     *   offset (integer): Rows to skip before the page starts (default 0)
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String servers(Map<String, Object> params) {
        return get("/servers", params);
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
