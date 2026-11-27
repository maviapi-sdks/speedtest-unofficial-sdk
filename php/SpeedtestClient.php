<?php

// Unofficial Speedtest API client for PHP.
// Not affiliated with Speedtest. Endpoint reference: https://maviapi.com/apis/speedtest

declare(strict_types=1);

namespace SpeedtestSdk;

/** An error status answered by the API. */
class ApiError extends \RuntimeException
{
    public function __construct(
        public readonly int $status,
        public readonly string $errorCode,
        string $message,
    ) {
        parent::__construct("$status $errorCode: $message", $status);
    }
}

class SpeedtestClient
{
    public const DEMO_KEY = 'mvk_test_playground_5f3c1a8d';

    private string $apiKey;
    private string $baseUrl;

    /**
     * With no $apiKey it uses the MAVIAPI_API_KEY environment variable, then the
     * shared demo key.
     */
    public function __construct(?string $apiKey = null, ?string $baseUrl = null, private int $timeout = 120)
    {
        $this->apiKey = $apiKey ?: (getenv('MAVIAPI_API_KEY') ?: self::DEMO_KEY);
        $root = $baseUrl ?: (getenv('MAVIAPI_BASE_URL') ?: 'https://api.maviapi.com');
        $this->baseUrl = rtrim($root, '/') . '/v1/sites/speedtest';
    }

    /**
     * Speedtest Global Index city ranking (median speeds) for the latest month, ordered by
     * rank, with download, upload, latency, jitter and rank change per city.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   $type (string): connection type, "fixed" (broadband) or "mobile". One of: fixed,
     *     mobile
     *   $q (string): optional filter by city name (substring, case and accents ignored),
     *     or by country name, ISO-2 code or slug
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function cities(?string $type = null, ?string $q = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/cities', ['type' => $type, 'q' => $q, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * Every country in the Speedtest Global Index, alphabetically, with its latest fixed
     * and mobile median and mean rank, download, upload and latency (null where the
     * country is not ranked for that type). Use slug with /countries/{slug}.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   $q (string): optional filter by country name (substring, case and accents
     *     ignored), ISO-2 code or slug
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function countries(?string $q = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/countries', ['q' => $q, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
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
     *   $slug (string, required): country slug as given by /countries or /rankings, e.g.
     *     "germany", "united-states"
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function countriesBySlug(string $slug, ?string $undefined = null): array
    {
        return $this->get('/countries/{slug}', ['slug' => $slug, undefined => $undefined]);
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
     *   $q (string): country name (exact, else the first country whose name contains
     *     it), ISO-2 code or slug
     *   $include (string): extra legs to add: "all" (history and servers), "history",
     *     "servers" or "none"; history is null and servers empty when left out. One of:
     *     all, history, servers, none
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function explore(?string $q = null, ?string $include = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/explore', ['q' => $q, 'include' => $include, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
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
     *   $q (string): country matched exactly, case and accents ignored: ISO-2 code (GB),
     *     ISO-3 code (GBR), name (United Kingdom), slug (united-kingdom) or a common alias
     *     (UK, USA, UAE, Holland)
     *   $include (string): extra legs to add: "all" (history and servers), "history",
     *     "servers" or "none"; history is null and servers empty when left out. One of:
     *     all, history, servers, none
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function exploreV2(?string $q = null, ?string $include = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/explore-v2', ['q' => $q, 'include' => $include, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * Worldwide median and mean fixed-broadband and mobile speeds for the latest Global
     * Index month (download, upload, latency, jitter), each with 13 months of history in
     * date order.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function global(?string $undefined = null): array
    {
        return $this->get('/global', [undefined => $undefined]);
    }

    /**
     * Speedtest Global Index country ranking for the latest month, ordered by rank:
     * download, upload, latency, jitter, rank and month-over-month rank change per
     * country.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   $type (string): connection type, "fixed" (broadband) or "mobile". One of: fixed,
     *     mobile
     *   $metric (string): statistic the ranking is based on, "median" or "mean". One of:
     *     median, mean
     *   $q (string): optional filter by country name (substring, case and accents
     *     ignored), ISO-2 code or slug
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function rankings(?string $type = null, ?string $metric = null, ?string $q = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/rankings', ['type' => $type, 'metric' => $metric, 'q' => $q, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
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
     *   $id (string, required): numeric Speedtest result id, the number in a
     *     speedtest.net/result/<id> share link
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function resultsById(string $id, ?string $undefined = null): array
    {
        return $this->get('/results/{id}', ['id' => $id, undefined => $undefined]);
    }

    /**
     * Speedtest test servers whose city, country or sponsor (network) matches the search,
     * up to 100, ordered by country, city and id: id, city name, sponsor, country, host,
     * HTTPS support, coordinates and ISP id.
     *
     * Each successful request uses 5 credits.
     *
     * Parameters:
     *   $search (string): city, country or sponsor name, e.g. "berlin", "Vodafone"
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function servers(?string $search = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/servers', ['search' => $search, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * @param array<string, scalar|null> $params
     * @return array<string, mixed>
     */
    private function get(string $path, array $params): array
    {
        $query = [];
        foreach ($params as $name => $value) {
            if ($value === null) {
                continue;
            }
            $text = is_bool($value) ? ($value ? 'true' : 'false') : (string) $value;
            $token = '{' . $name . '}';
            if (str_contains($path, $token)) {
                $path = str_replace($token, rawurlencode($text), $path);
            } else {
                $query[$name] = $text;
            }
        }
        $curl = curl_init($this->baseUrl . $path . ($query ? '?' . http_build_query($query) : ''));
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $this->timeout,
            CURLOPT_USERAGENT => 'speedtest-unofficial-sdk/0.1.0 (php)',
            CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $this->apiKey, 'Accept: application/json'],
        ]);
        $body = curl_exec($curl);
        if ($body === false) {
            throw new ApiError(0, 'network_error', curl_error($curl));
        }
        $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        $data = json_decode($body, true);
        if ($status >= 400) {
            $detail = is_array($data) ? $data : [];
            throw new ApiError(
                $status,
                (string) ($detail['error'] ?? 'http_error'),
                (string) ($detail['message'] ?? substr($body, 0, 200)),
            );
        }
        return is_array($data) ? $data : [];
    }
}
