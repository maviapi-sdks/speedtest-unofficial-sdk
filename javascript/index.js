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
   * Speedtest Global Index city ranking (median speeds) for fixed broadband or mobile.
   * Filter with q by city or country.
   */
  cities(params = {}) {
    return this.request("/cities", params, []);
  }

  /**
   * Every country in the Speedtest Global Index with its fixed and mobile median and
   * mean speeds and ranks. Use slug with /countries/{slug}.
   */
  countries(params = {}) {
    return this.request("/countries", params, []);
  }

  /**
   * One country's Speedtest Global Index report: current fixed and mobile median/mean
   * speeds, rank and rank change, plus 13 months of monthly history.
   */
  countriesBySlug(params) {
    return this.request("/countries/{slug}", params, ["slug"]);
  }

  /**
   * Country overview in one call: resolve a country by name or ISO code, then return its
   * fixed and mobile ranks and speeds, its ranked cities, 13-month history and its test
   * servers (paginated).
   *
   * Each successful request uses 10 credits.
   */
  explore(params) {
    return this.request("/explore", params, ["q"]);
  }

  /**
   * Country overview in one call with exact country matching: q is matched exactly
   * against ISO-2 and ISO-3 codes, country names and common aliases (UK, USA, UAE,
   * Holland), so UK is the United Kingdom, never Ukraine. No exact match answers 400
   * with candidates. Returns fixed and mobile ranks and speeds, ranked cities, 13-month
   * history and test servers (paginated).
   *
   * Each successful request uses 10 credits.
   */
  exploreV2(params) {
    return this.request("/explore-v2", params, ["q"]);
  }

  /**
   * Worldwide median and mean fixed-broadband and mobile speeds for the latest month,
   * with 13 months of history.
   */
  global(params = {}) {
    return this.request("/global", params, []);
  }

  /**
   * Speedtest Global Index country ranking for fixed broadband or mobile internet, by
   * median or mean speed (download, upload, latency, jitter, rank and month-over-month
   * rank change). Filter by country with q.
   */
  rankings(params = {}) {
    return this.request("/rankings", params, []);
  }

  /**
   * One shared Speedtest result by its id (the number in speedtest.net/result/<id>):
   * download and upload in Mbps, ping and loaded latencies, ISP, test server, connection
   * type and test time. Unknown ids return found:false.
   *
   * Each successful request uses 10 credits.
   */
  resultsById(params) {
    return this.request("/results/{id}", params, ["id"]);
  }

  /**
   * Search Speedtest test servers by city, country or sponsor (network) name. Returns up
   * to 100 servers with id, sponsor, location, host and coordinates.
   *
   * Each successful request uses 10 credits.
   */
  servers(params) {
    return this.request("/servers", params, ["search"]);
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
