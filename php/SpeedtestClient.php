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
     * Speedtest Global Index city ranking (median speeds) for fixed broadband or mobile.
     * Filter with q by city or country.
     *
     * Parameters:
     *   $type (string): Connection type: fixed broadband or mobile. One of: fixed,
     *     mobile
     *   $q (string): Filter by city name, or country name / ISO code
     *   $limit (integer): Page size
     *   $offset (integer): Items to skip
     *   $refresh (boolean): Bypass and repopulate the cache
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function cities(?string $type = null, ?string $q = null, ?int $limit = null, ?int $offset = null, ?bool $refresh = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/cities', ['type' => $type, 'q' => $q, 'limit' => $limit, 'offset' => $offset, 'refresh' => $refresh, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * Every country in the Speedtest Global Index with its fixed and mobile median and
     * mean speeds and ranks. Use slug with /countries/{slug}.
     *
     * Parameters:
     *   $q (string): Filter by country name, ISO code or slug
     *   $limit (integer): Page size
     *   $offset (integer): Items to skip
     *   $refresh (boolean): Bypass and repopulate the cache
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function countries(?string $q = null, ?int $limit = null, ?int $offset = null, ?bool $refresh = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/countries', ['q' => $q, 'limit' => $limit, 'offset' => $offset, 'refresh' => $refresh, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * One country's Speedtest Global Index report: current fixed and mobile median/mean
     * speeds, rank and rank change, plus 13 months of monthly history.
     *
     * Parameters:
     *   $slug (string, required): Country slug from /countries or /rankings
     *   $refresh (boolean): Bypass and repopulate the cache
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function countriesBySlug(string $slug, ?bool $refresh = null, ?string $undefined = null): array
    {
        return $this->get('/countries/{slug}', ['slug' => $slug, 'refresh' => $refresh, undefined => $undefined]);
    }

    /**
     * Country overview in one call: resolve a country by name or ISO code, then return its
     * fixed and mobile ranks and speeds, its ranked cities, 13-month history and its test
     * servers (paginated).
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   $q (string, required): Country name, ISO code or slug
     *   $include (string): Which extra legs to chain: monthly history, test servers,
     *     both, or neither. One of: all, history, servers, none
     *   $limit (integer): Page size
     *   $offset (integer): Items to skip
     *   $refresh (boolean): Bypass and repopulate the cache
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function explore(string $q, ?string $include = null, ?int $limit = null, ?int $offset = null, ?bool $refresh = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/explore', ['q' => $q, 'include' => $include, 'limit' => $limit, 'offset' => $offset, 'refresh' => $refresh, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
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
     *   $q (string, required): Country, matched exactly: ISO-2 code (GB), ISO-3 code
     *     (GBR), name (United Kingdom), slug or a common alias (UK, USA, UAE). Case and
     *     accents are ignored. No exact match answers 400 with candidates
     *   $include (string): Which extra legs to chain: monthly history, test servers,
     *     both, or neither. One of: all, history, servers, none
     *   $limit (integer): Page size
     *   $offset (integer): Items to skip
     *   $refresh (boolean): Bypass and repopulate the cache
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function exploreV2(string $q, ?string $include = null, ?int $limit = null, ?int $offset = null, ?bool $refresh = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/explore-v2', ['q' => $q, 'include' => $include, 'limit' => $limit, 'offset' => $offset, 'refresh' => $refresh, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * Worldwide median and mean fixed-broadband and mobile speeds for the latest month,
     * with 13 months of history.
     *
     * Parameters:
     *   $refresh (boolean): Bypass and repopulate the cache
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function global(?bool $refresh = null, ?string $undefined = null): array
    {
        return $this->get('/global', ['refresh' => $refresh, undefined => $undefined]);
    }

    /**
     * Speedtest Global Index country ranking for fixed broadband or mobile internet, by
     * median or mean speed (download, upload, latency, jitter, rank and month-over-month
     * rank change). Filter by country with q.
     *
     * Parameters:
     *   $type (string): Connection type: fixed broadband or mobile. One of: fixed,
     *     mobile
     *   $metric (string): Which speed statistic the ranking is based on. One of: median,
     *     mean
     *   $q (string): Filter by country name, ISO code or slug
     *   $limit (integer): Page size
     *   $offset (integer): Items to skip
     *   $refresh (boolean): Bypass and repopulate the cache
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function rankings(?string $type = null, ?string $metric = null, ?string $q = null, ?int $limit = null, ?int $offset = null, ?bool $refresh = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/rankings', ['type' => $type, 'metric' => $metric, 'q' => $q, 'limit' => $limit, 'offset' => $offset, 'refresh' => $refresh, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * One shared Speedtest result by its id (the number in speedtest.net/result/<id>):
     * download and upload in Mbps, ping and loaded latencies, ISP, test server, connection
     * type and test time. Unknown ids return found:false.
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   $id (string, required): Numeric Speedtest result id (the number in a
     *     speedtest.net/result/<id> share link)
     *   $refresh (boolean): Bypass and repopulate the cache
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function resultsById(string $id, ?bool $refresh = null, ?string $undefined = null): array
    {
        return $this->get('/results/{id}', ['id' => $id, 'refresh' => $refresh, undefined => $undefined]);
    }

    /**
     * Search Speedtest test servers by city, country or sponsor (network) name. Returns up
     * to 100 servers with id, sponsor, location, host and coordinates.
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   $search (string, required): City, country or sponsor name
     *   $limit (integer): Page size
     *   $offset (integer): Items to skip
     *   $refresh (boolean): Bypass and repopulate the cache
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function servers(string $search, ?int $limit = null, ?int $offset = null, ?bool $refresh = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/servers', ['search' => $search, 'limit' => $limit, 'offset' => $offset, 'refresh' => $refresh, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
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
