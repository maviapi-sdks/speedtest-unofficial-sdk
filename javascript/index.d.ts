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
   * connection type, "fixed" (broadband) or "mobile". One of: fixed, mobile
   */
  "type"?: string;
  /**
   * optional filter by city name (substring, case and accents ignored), or by country
   * name, ISO-2 code or slug
   */
  "q"?: string;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface CountriesParams {
  /**
   * optional filter by country name (substring, case and accents ignored), ISO-2 code or
   * slug
   */
  "q"?: string;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface CountriesBySlugParams {
  /**
   * country slug as given by /countries or /rankings, e.g. "germany", "united-states"
   */
  "slug": string;
  undefined?: string;
}

export interface ExploreParams {
  /**
   * country name (exact, else the first country whose name contains it), ISO-2 code or
   * slug
   */
  "q"?: string;
  /**
   * extra legs to add: "all" (history and servers), "history", "servers" or "none";
   * history is null and servers empty when left out. One of: all, history, servers, none
   */
  "include"?: string;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface ExploreV2Params {
  /**
   * country matched exactly, case and accents ignored: ISO-2 code (GB), ISO-3 code
   * (GBR), name (United Kingdom), slug (united-kingdom) or a common alias (UK, USA, UAE,
   * Holland)
   */
  "q"?: string;
  /**
   * extra legs to add: "all" (history and servers), "history", "servers" or "none";
   * history is null and servers empty when left out. One of: all, history, servers, none
   */
  "include"?: string;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface GlobalParams {
  undefined?: string;
}

export interface RankingsParams {
  /**
   * connection type, "fixed" (broadband) or "mobile". One of: fixed, mobile
   */
  "type"?: string;
  /**
   * statistic the ranking is based on, "median" or "mean". One of: median, mean
   */
  "metric"?: string;
  /**
   * optional filter by country name (substring, case and accents ignored), ISO-2 code or
   * slug
   */
  "q"?: string;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface ResultsByIdParams {
  /**
   * numeric Speedtest result id, the number in a speedtest.net/result/<id> share link
   */
  "id": string;
  undefined?: string;
}

export interface ServersParams {
  /**
   * city, country or sponsor name, e.g. "berlin", "Vodafone"
   */
  "search"?: string;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export declare class SpeedtestClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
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
  cities(params?: CitiesParams): Promise<Record<string, any>>;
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
  countries(params?: CountriesParams): Promise<Record<string, any>>;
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
  countriesBySlug(params: CountriesBySlugParams): Promise<Record<string, any>>;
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
  explore(params?: ExploreParams): Promise<Record<string, any>>;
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
  exploreV2(params?: ExploreV2Params): Promise<Record<string, any>>;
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
  global(params?: GlobalParams): Promise<Record<string, any>>;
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
  rankings(params?: RankingsParams): Promise<Record<string, any>>;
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
  resultsById(params: ResultsByIdParams): Promise<Record<string, any>>;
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
  servers(params?: ServersParams): Promise<Record<string, any>>;
}
