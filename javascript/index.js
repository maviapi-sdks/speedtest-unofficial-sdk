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
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   */
  cities(params = {}) {
    return this.request("/cities", params, []);
  }

  /**
   * Every country in the Speedtest Global Index with its latest fixed and mobile rank,
   * download, upload and latency.
   *
   * Alphabetical, with median and mean values. Values are null where the country is not
   * ranked for that type. Use slug with /countries/{slug}.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   */
  countries(params = {}) {
    return this.request("/countries", params, []);
  }

  /**
   * One country's Speedtest Global Index report: latest fixed and mobile speeds and 13
   * months of history.
   *
   * History is in date order; a month the country was not ranked is absent from it. Also
   * gives previous rank and rank change.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   */
  countriesBySlug(params) {
    return this.request("/countries/{slug}", params, ["slug"]);
  }

  /**
   * Country overview in one call: latest fixed and mobile ranks and speeds, ranked
   * cities, history and test servers.
   *
   * Servers: up to 100, ordered by city and id. found is false when no country matches
   * q.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   */
  explore(params = {}) {
    return this.request("/explore", params, []);
  }

  /**
   * Country overview in one call with exact country matching: ranks, speeds, ranked
   * cities, history and test servers.
   *
   * "UK" is the United Kingdom, never Ukraine. A q with no exact match is answered 400
   * with candidate countries. Servers: up to 100, ordered by city and id. The response
   * says what q resolved to.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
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
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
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
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   */
  rankings(params = {}) {
    return this.request("/rankings", params, []);
  }

  /**
   * One shared Speedtest result by id, with speeds, latencies, ISP and test server.
   *
   * Test time is UTC. An unknown id returns only id and found:false.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
   */
  resultsById(params) {
    return this.request("/results/{id}", params, ["id"]);
  }

  /**
   * Speedtest test servers whose city, country or sponsor matches the search.
   *
   * Up to 100, ordered by country, city and id.
   *
   * Each successful request uses 5 credits.
   *
   * An answer is kept up to 6 hours and given again to the same request; `age` (or the
   * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
   * `max_age=0` to read the site now.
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
