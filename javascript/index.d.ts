export declare const DEMO_KEY: string;

export interface ClientOptions {
  /** Your maviapi API key. Default: the MAVIAPI_API_KEY environment variable, then the shared demo key. */
  apiKey?: string;
  baseUrl?: string;
  /** Milliseconds. Default 120000. */
  timeout?: number;
  fetch?: typeof fetch;
}

/** An error status answered by the API. */
export declare class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string);
}

export interface CitiesParams {
  /**
   * Connection type: fixed broadband or mobile. One of: fixed, mobile
   */
  "type"?: string;
  /**
   * Filter by city name, or country name / ISO code
   */
  "q"?: string;
  /**
   * Page size
   */
  "limit"?: number;
  /**
   * Items to skip
   */
  "offset"?: number;
  /**
   * Bypass and repopulate the cache
   */
  "refresh"?: boolean;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface CountriesParams {
  /**
   * Filter by country name, ISO code or slug
   */
  "q"?: string;
  /**
   * Page size
   */
  "limit"?: number;
  /**
   * Items to skip
   */
  "offset"?: number;
  /**
   * Bypass and repopulate the cache
   */
  "refresh"?: boolean;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface CountriesBySlugParams {
  /**
   * Country slug from /countries or /rankings
   */
  "slug": string;
  /**
   * Bypass and repopulate the cache
   */
  "refresh"?: boolean;
  undefined?: string;
}

export interface ExploreParams {
  /**
   * Country name, ISO code or slug
   */
  "q": string;
  /**
   * Which extra legs to chain: monthly history, test servers, both, or neither. One of:
   * all, history, servers, none
   */
  "include"?: string;
  /**
   * Page size
   */
  "limit"?: number;
  /**
   * Items to skip
   */
  "offset"?: number;
  /**
   * Bypass and repopulate the cache
   */
  "refresh"?: boolean;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface ExploreV2Params {
  /**
   * Country, matched exactly: ISO-2 code (GB), ISO-3 code (GBR), name (United Kingdom),
   * slug or a common alias (UK, USA, UAE). Case and accents are ignored. No exact match
   * answers 400 with candidates
   */
  "q": string;
  /**
   * Which extra legs to chain: monthly history, test servers, both, or neither. One of:
   * all, history, servers, none
   */
  "include"?: string;
  /**
   * Page size
   */
  "limit"?: number;
  /**
   * Items to skip
   */
  "offset"?: number;
  /**
   * Bypass and repopulate the cache
   */
  "refresh"?: boolean;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface GlobalParams {
  /**
   * Bypass and repopulate the cache
   */
  "refresh"?: boolean;
  undefined?: string;
}

export interface RankingsParams {
  /**
   * Connection type: fixed broadband or mobile. One of: fixed, mobile
   */
  "type"?: string;
  /**
   * Which speed statistic the ranking is based on. One of: median, mean
   */
  "metric"?: string;
  /**
   * Filter by country name, ISO code or slug
   */
  "q"?: string;
  /**
   * Page size
   */
  "limit"?: number;
  /**
   * Items to skip
   */
  "offset"?: number;
  /**
   * Bypass and repopulate the cache
   */
  "refresh"?: boolean;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface ResultsByIdParams {
  /**
   * Numeric Speedtest result id (the number in a speedtest.net/result/<id> share link)
   */
  "id": string;
  /**
   * Bypass and repopulate the cache
   */
  "refresh"?: boolean;
  undefined?: string;
}

export interface ServersParams {
  /**
   * City, country or sponsor name
   */
  "search": string;
  /**
   * Page size
   */
  "limit"?: number;
  /**
   * Items to skip
   */
  "offset"?: number;
  /**
   * Bypass and repopulate the cache
   */
  "refresh"?: boolean;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export declare class SpeedtestClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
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
  cities(params?: CitiesParams): Promise<Record<string, any>>;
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
  countries(params?: CountriesParams): Promise<Record<string, any>>;
  /**
   * One country's Speedtest Global Index report: current fixed and mobile median/mean
   * speeds, rank and rank change, plus 13 months of monthly history.
   *
   * Parameters:
   *   slug (string, required): Country slug from /countries or /rankings
   *   refresh (boolean): Bypass and repopulate the cache
   *   undefined (string)
   */
  countriesBySlug(params: CountriesBySlugParams): Promise<Record<string, any>>;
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
  explore(params: ExploreParams): Promise<Record<string, any>>;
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
  exploreV2(params: ExploreV2Params): Promise<Record<string, any>>;
  /**
   * Worldwide median and mean fixed-broadband and mobile speeds for the latest month,
   * with 13 months of history.
   *
   * Parameters:
   *   refresh (boolean): Bypass and repopulate the cache
   *   undefined (string)
   */
  global(params?: GlobalParams): Promise<Record<string, any>>;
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
  rankings(params?: RankingsParams): Promise<Record<string, any>>;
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
  resultsById(params: ResultsByIdParams): Promise<Record<string, any>>;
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
  servers(params: ServersParams): Promise<Record<string, any>>;
}
