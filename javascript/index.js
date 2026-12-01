// Unofficial Speedtest API client for JavaScript and TypeScript.
// Not affiliated with Speedtest. Endpoint reference: https://maviapi.com/apis/speedtest

export const DEMO_KEY = "mvk_test_playground_5f3c1a8d";

/** An error status answered by the API. */
export class ApiError extends Error {
  constructor(status, code, message) {
    super(`${status} ${code}: ${message}`);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export class SpeedtestClient {
  /**
   * With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
   * shared demo key.
   */
  constructor({ apiKey, baseUrl, timeout = 120_000, fetch: fetcher } = {}) {
    const env = globalThis.process?.env ?? {};
    this.apiKey = apiKey || env.MAVIAPI_API_KEY || DEMO_KEY;
    let root = baseUrl || env.MAVIAPI_BASE_URL || "https://api.maviapi.com";
    while (root.endsWith("/")) root = root.slice(0, -1);
    this.baseUrl = root + "/v1/sites/speedtest";
    this.timeout = timeout;
    this.fetch = fetcher ?? ((...args) => globalThis.fetch(...args));
  }

  /**
   * Speedtest Global Index city ranking (median speeds) for the latest month, ordered by
   * rank, with download, upload, latency, jitter and rank change per city.
   *
   * Each successful request uses 5 credits.
   */
  cities(params = {}) {
    return this.request("/cities", params, []);
  }

  /**
   * Every country in the Speedtest Global Index, alphabetically, with its latest fixed
   * and mobile median and mean rank, download, upload and latency (null where the
   * country is not ranked for that type). Use slug with /countries/{slug}.
   *
   * Each successful request uses 5 credits.
   */
  countries(params = {}) {
    return this.request("/countries", params, []);
  }

  /**
   * One country's Speedtest Global Index report: latest fixed and mobile median and mean
   * rank, previous rank, rank change, download, upload and latency, plus 13 months of
   * monthly history (month, rank, speeds, latency, jitter) in date order. A month the
   * country was not ranked is absent from its history.
   *
   * Each successful request uses 5 credits.
   */
  countriesBySlug(params) {
    return this.request("/countries/{slug}", params, ["slug"]);
  }

  /**
   * Country overview in one call: the country's latest fixed and mobile median/mean
   * ranks and speeds, its ranked cities (fixed and mobile, by rank), its 13-month
   * history and its Speedtest test servers in that country (up to 100, ordered by city
   * and id). found is false when no country matches q.
   *
   * Each successful request uses 5 credits.
   */
  explore(params = {}) {
    return this.request("/explore", params, []);
  }

  /**
   * Country overview in one call with exact country matching: what q resolved to, the
   * country's latest fixed and mobile median/mean ranks and speeds, its ranked cities,
   * 13-month history and Speedtest test servers in that country (up to 100, ordered by
   * city and id). "UK" is the United Kingdom, never Ukraine. A q with no exact match is
   * answered 400 with candidate countries.
   *
   * Each successful request uses 5 credits.
   */
  exploreExact(params = {}) {
    return this.request("/explore-exact", params, []);
  }

  /**
   * Worldwide median and mean fixed-broadband and mobile speeds for the latest Global
   * Index month (download, upload, latency, jitter), each with 13 months of history in
   * date order.
   *
   * Each successful request uses 5 credits.
   */
  global(params = {}) {
    return this.request("/global", params, []);
  }

  /**
   * Speedtest Global Index country ranking for the latest month, ordered by rank:
   * download, upload, latency, jitter, rank and month-over-month rank change per
   * country.
   *
   * Each successful request uses 5 credits.
   */
  rankings(params = {}) {
    return this.request("/rankings", params, []);
  }

  /**
   * One shared Speedtest result by id: test time (UTC), download and upload in Mbps,
   * ping and idle/download/upload loaded latencies in ms, ISP, provider, connection type
   * and mode, test server and additional servers. An unknown id returns only id and
   * found:false.
   *
   * Each successful request uses 5 credits.
   */
  resultsById(params) {
    return this.request("/results/{id}", params, ["id"]);
  }

  /**
   * Speedtest test servers whose city, country or sponsor (network) matches the search,
   * up to 100, ordered by country, city and id: id, city name, sponsor, country, host,
   * HTTPS support, coordinates and ISP id.
   *
   * Each successful request uses 5 credits.
   */
  servers(params = {}) {
    return this.request("/servers", params, []);
  }

  /** GET one endpoint path. Parameters named in the path go there, the rest in the query. */
  async request(path, params = {}, required = []) {
    for (const name of required) {
      if (params[name] == null) throw new TypeError(`Missing required parameter: ${name}`);
    }
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(params)) {
      if (value == null) continue;
      const token = `{${name}}`;
      if (path.includes(token)) path = path.replace(token, encodeURIComponent(String(value)));
      else query.set(name, String(value));
    }
    const search = query.toString();
    const response = await this.fetch(this.baseUrl + path + (search ? `?${search}` : ""), {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        Accept: "application/json",
        "User-Agent": "speedtest-unofficial-sdk/0.1.0 (javascript)",
      },
      signal: AbortSignal.timeout(this.timeout),
    });
    const text = await response.text();
    let body = null;
    try {
      body = JSON.parse(text);
    } catch {}
    if (!response.ok) {
      throw new ApiError(response.status, body?.error ?? "http_error", body?.message ?? text.slice(0, 200));
    }
    return body;
  }
}
