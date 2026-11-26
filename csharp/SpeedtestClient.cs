// Unofficial Speedtest API client for .NET.
// Not affiliated with Speedtest. Endpoint reference: https://maviapi.com/apis/speedtest

using System.Globalization;
using System.Net.Http.Headers;
using System.Text.Json;

namespace SpeedtestSdk;

/// <summary>An error status answered by the API.</summary>
public class ApiError : Exception
{
    public int Status { get; }
    public string Code { get; }

    public ApiError(int status, string code, string message) : base($"{status} {code}: {message}")
    {
        Status = status;
        Code = code;
    }
}

public class SpeedtestClient
{
    public const string DemoKey = "mvk_test_playground_5f3c1a8d";

    private readonly string _apiKey;
    private readonly string _baseUrl;
    private readonly HttpClient _http;

    /// <summary>
    /// With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
    /// shared demo key.
    /// </summary>
    public SpeedtestClient(string? apiKey = null, string? baseUrl = null, HttpClient? http = null)
    {
        _apiKey = First(apiKey, Environment.GetEnvironmentVariable("MAVIAPI_API_KEY"), DemoKey);
        var root = First(baseUrl, Environment.GetEnvironmentVariable("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        _baseUrl = root.TrimEnd('/') + "/v1/sites/speedtest";
        _http = http ?? new HttpClient { Timeout = TimeSpan.FromSeconds(120) };
    }

    // Speedtest Global Index city ranking (median speeds) for fixed broadband or mobile.
    // Filter with q by city or country.
    //
    // Parameters:
    //   type (string): Connection type: fixed broadband or mobile. One of: fixed, mobile
    //   q (string): Filter by city name, or country name / ISO code
    //   limit (integer): Page size
    //   offset (integer): Items to skip
    //   refresh (boolean): Bypass and repopulate the cache
    //   undefined (string)
    //   undefined (string)
    //   undefined (string)
    public Task<JsonElement> CitiesAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/cities", parameters, cancellationToken);

    // Every country in the Speedtest Global Index with its fixed and mobile median and
    // mean speeds and ranks. Use slug with /countries/{slug}.
    //
    // Parameters:
    //   q (string): Filter by country name, ISO code or slug
    //   limit (integer): Page size
    //   offset (integer): Items to skip
    //   refresh (boolean): Bypass and repopulate the cache
    //   undefined (string)
    //   undefined (string)
    //   undefined (string)
    public Task<JsonElement> CountriesAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/countries", parameters, cancellationToken);

    // One country's Speedtest Global Index report: current fixed and mobile median/mean
    // speeds, rank and rank change, plus 13 months of monthly history.
    //
    // Parameters:
    //   slug (string, required): Country slug from /countries or /rankings
    //   refresh (boolean): Bypass and repopulate the cache
    //   undefined (string)
    public Task<JsonElement> CountriesBySlugAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/countries/{slug}", parameters, cancellationToken, "slug");

    // Country overview in one call: resolve a country by name or ISO code, then return its
    // fixed and mobile ranks and speeds, its ranked cities, 13-month history and its test
    // servers (paginated).
    //
    // Each successful request uses 10 credits.
    //
    // Parameters:
    //   q (string, required): Country name, ISO code or slug
    //   include (string): Which extra legs to chain: monthly history, test servers,
    //     both, or neither. One of: all, history, servers, none
    //   limit (integer): Page size
    //   offset (integer): Items to skip
    //   refresh (boolean): Bypass and repopulate the cache
    //   undefined (string)
    //   undefined (string)
    //   undefined (string)
    public Task<JsonElement> ExploreAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/explore", parameters, cancellationToken, "q");

    // Country overview in one call with exact country matching: q is matched exactly
    // against ISO-2 and ISO-3 codes, country names and common aliases (UK, USA, UAE,
    // Holland), so UK is the United Kingdom, never Ukraine. No exact match answers 400
    // with candidates. Returns fixed and mobile ranks and speeds, ranked cities, 13-month
    // history and test servers (paginated).
    //
    // Each successful request uses 10 credits.
    //
    // Parameters:
    //   q (string, required): Country, matched exactly: ISO-2 code (GB), ISO-3 code
    //     (GBR), name (United Kingdom), slug or a common alias (UK, USA, UAE). Case and
    //     accents are ignored. No exact match answers 400 with candidates
    //   include (string): Which extra legs to chain: monthly history, test servers,
    //     both, or neither. One of: all, history, servers, none
    //   limit (integer): Page size
    //   offset (integer): Items to skip
    //   refresh (boolean): Bypass and repopulate the cache
    //   undefined (string)
    //   undefined (string)
    //   undefined (string)
    public Task<JsonElement> ExploreV2Async(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/explore-v2", parameters, cancellationToken, "q");

    // Worldwide median and mean fixed-broadband and mobile speeds for the latest month,
    // with 13 months of history.
    //
    // Parameters:
    //   refresh (boolean): Bypass and repopulate the cache
    //   undefined (string)
    public Task<JsonElement> GlobalAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/global", parameters, cancellationToken);

    // Speedtest Global Index country ranking for fixed broadband or mobile internet, by
    // median or mean speed (download, upload, latency, jitter, rank and month-over-month
    // rank change). Filter by country with q.
    //
    // Parameters:
    //   type (string): Connection type: fixed broadband or mobile. One of: fixed, mobile
    //   metric (string): Which speed statistic the ranking is based on. One of: median,
    //     mean
    //   q (string): Filter by country name, ISO code or slug
    //   limit (integer): Page size
    //   offset (integer): Items to skip
    //   refresh (boolean): Bypass and repopulate the cache
    //   undefined (string)
    //   undefined (string)
    //   undefined (string)
    public Task<JsonElement> RankingsAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/rankings", parameters, cancellationToken);

    // One shared Speedtest result by its id (the number in speedtest.net/result/<id>):
    // download and upload in Mbps, ping and loaded latencies, ISP, test server, connection
    // type and test time. Unknown ids return found:false.
    //
    // Each successful request uses 10 credits.
    //
    // Parameters:
    //   id (string, required): Numeric Speedtest result id (the number in a
    //     speedtest.net/result/<id> share link)
    //   refresh (boolean): Bypass and repopulate the cache
    //   undefined (string)
    public Task<JsonElement> ResultsByIdAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/results/{id}", parameters, cancellationToken, "id");

    // Search Speedtest test servers by city, country or sponsor (network) name. Returns up
    // to 100 servers with id, sponsor, location, host and coordinates.
    //
    // Each successful request uses 10 credits.
    //
    // Parameters:
    //   search (string, required): City, country or sponsor name
    //   limit (integer): Page size
    //   offset (integer): Items to skip
    //   refresh (boolean): Bypass and repopulate the cache
    //   undefined (string)
    //   undefined (string)
    //   undefined (string)
    public Task<JsonElement> ServersAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/servers", parameters, cancellationToken, "search");

    private static string First(params string?[] values) => values.First(value => !string.IsNullOrEmpty(value))!;

    private async Task<JsonElement> GetAsync(string path, IDictionary<string, object?> parameters, CancellationToken cancellationToken, params string[] required)
    {
        foreach (var name in required)
        {
            if (!parameters.TryGetValue(name, out var given) || given is null)
            {
                throw new ArgumentException($"Missing required parameter: {name}");
            }
        }
        var query = new List<string>();
        foreach (var (name, value) in parameters)
        {
            if (value is null)
            {
                continue;
            }
            var text = value switch
            {
                bool flag => flag ? "true" : "false",
                IFormattable number => number.ToString(null, CultureInfo.InvariantCulture),
                _ => value.ToString() ?? "",
            };
            var token = "{" + name + "}";
            if (path.Contains(token))
            {
                path = path.Replace(token, Uri.EscapeDataString(text));
            }
            else
            {
                query.Add(Uri.EscapeDataString(name) + "=" + Uri.EscapeDataString(text));
            }
        }
        var url = _baseUrl + path + (query.Count > 0 ? "?" + string.Join("&", query) : "");
        using var request = new HttpRequestMessage(HttpMethod.Get, url);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _apiKey);
        request.Headers.Accept.ParseAdd("application/json");
        request.Headers.UserAgent.ParseAdd("speedtest-unofficial-sdk/0.1.0 (csharp)");
        using var response = await _http.SendAsync(request, cancellationToken);
        var body = await response.Content.ReadAsStringAsync(cancellationToken);
        JsonElement? data = null;
        try
        {
            using var document = JsonDocument.Parse(body);
            data = document.RootElement.Clone();
        }
        catch (JsonException)
        {
        }
        if (response.IsSuccessStatusCode && data is JsonElement result)
        {
            return result;
        }
        string Field(string name, string fallback) =>
            data is { ValueKind: JsonValueKind.Object } detail && detail.TryGetProperty(name, out var field) && field.ValueKind == JsonValueKind.String
                ? field.GetString()!
                : fallback;
        throw new ApiError((int)response.StatusCode, Field("error", "http_error"), Field("message", body.Length > 200 ? body[..200] : body));
    }
}
