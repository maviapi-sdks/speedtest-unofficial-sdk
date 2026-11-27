// Package speedtest is an unofficial Speedtest API client.
//
// Internet speed statistics from the Speedtest Global Index: country and city rankings
// for fixed broadband and mobile (download, upload, latency), monthly history per
// country, worldwide averages, and Speedtest test-server search.
//
// Not affiliated with Speedtest. Endpoint reference: https://maviapi.com/apis/speedtest
package speedtest

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

const (
	Version = "0.1.0"
	// DemoKey is the shared demo key a client uses when it is given no key.
	DemoKey = "mvk_test_playground_5f3c1a8d"
)

// Params are an endpoint's parameters by name. Those named in the endpoint's
// path go there, the rest in the query string.
type Params map[string]any

// Error is an error status answered by the API.
type Error struct {
	Status  int
	Code    string
	Message string
}

func (e *Error) Error() string { return fmt.Sprintf("%d %s: %s", e.Status, e.Code, e.Message) }

// Client calls the Speedtest API. Its fields may be changed after New.
type Client struct {
	APIKey     string
	BaseURL    string
	HTTPClient *http.Client
}

// New returns a client. With an empty apiKey it uses the MAVIAPI_API_KEY
// environment variable, then the shared demo key.
func New(apiKey string) *Client {
	if apiKey == "" {
		apiKey = os.Getenv("MAVIAPI_API_KEY")
	}
	if apiKey == "" {
		apiKey = DemoKey
	}
	root := os.Getenv("MAVIAPI_BASE_URL")
	if root == "" {
		root = "https://api.maviapi.com"
	}
	return &Client{
		APIKey:     apiKey,
		BaseURL:    strings.TrimRight(root, "/") + "/v1/sites/speedtest",
		HTTPClient: &http.Client{Timeout: 120 * time.Second},
	}
}

// Cities: Speedtest Global Index city ranking (median speeds) for the latest month, ordered by
// rank, with download, upload, latency, jitter and rank change per city.
//
// Each successful request uses 5 credits.
//
// Parameters:
//
//   - type (string): connection type, "fixed" (broadband) or "mobile". One of: fixed,
//     mobile
//   - q (string): optional filter by city name (substring, case and accents ignored),
//     or by country name, ISO-2 code or slug
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Cities(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/cities", params)
}

// Countries: Every country in the Speedtest Global Index, alphabetically, with its latest fixed
// and mobile median and mean rank, download, upload and latency (null where the
// country is not ranked for that type). Use slug with /countries/{slug}.
//
// Each successful request uses 5 credits.
//
// Parameters:
//
//   - q (string): optional filter by country name (substring, case and accents
//     ignored), ISO-2 code or slug
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Countries(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/countries", params)
}

// CountriesBySlug: One country's Speedtest Global Index report: latest fixed and mobile median and mean
// rank, previous rank, rank change, download, upload and latency, plus 13 months of
// monthly history (month, rank, speeds, latency, jitter) in date order. A month the
// country was not ranked is absent from its history.
//
// Each successful request uses 5 credits.
//
// Parameters:
//
//   - slug (string, required): country slug as given by /countries or /rankings, e.g.
//     "germany", "united-states"
//   - undefined (string)
func (c *Client) CountriesBySlug(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/countries/{slug}", params, "slug")
}

// Explore: Country overview in one call: the country's latest fixed and mobile median/mean
// ranks and speeds, its ranked cities (fixed and mobile, by rank), its 13-month
// history and its Speedtest test servers in that country (up to 100, ordered by city
// and id). found is false when no country matches q.
//
// Each successful request uses 5 credits.
//
// Parameters:
//
//   - q (string): country name (exact, else the first country whose name contains it),
//     ISO-2 code or slug
//   - include (string): extra legs to add: "all" (history and servers), "history",
//     "servers" or "none"; history is null and servers empty when left out. One of:
//     all, history, servers, none
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Explore(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/explore", params)
}

// ExploreV2: Country overview in one call with exact country matching: what q resolved to, the
// country's latest fixed and mobile median/mean ranks and speeds, its ranked cities,
// 13-month history and Speedtest test servers in that country (up to 100, ordered by
// city and id). "UK" is the United Kingdom, never Ukraine. A q with no exact match is
// answered 400 with candidate countries.
//
// Each successful request uses 5 credits.
//
// Parameters:
//
//   - q (string): country matched exactly, case and accents ignored: ISO-2 code (GB),
//     ISO-3 code (GBR), name (United Kingdom), slug (united-kingdom) or a common alias
//     (UK, USA, UAE, Holland)
//   - include (string): extra legs to add: "all" (history and servers), "history",
//     "servers" or "none"; history is null and servers empty when left out. One of:
//     all, history, servers, none
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) ExploreV2(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/explore-v2", params)
}

// Global: Worldwide median and mean fixed-broadband and mobile speeds for the latest Global
// Index month (download, upload, latency, jitter), each with 13 months of history in
// date order.
//
// Each successful request uses 5 credits.
//
// Parameters:
//
//   - undefined (string)
func (c *Client) Global(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/global", params)
}

// Rankings: Speedtest Global Index country ranking for the latest month, ordered by rank:
// download, upload, latency, jitter, rank and month-over-month rank change per
// country.
//
// Each successful request uses 5 credits.
//
// Parameters:
//
//   - type (string): connection type, "fixed" (broadband) or "mobile". One of: fixed,
//     mobile
//   - metric (string): statistic the ranking is based on, "median" or "mean". One of:
//     median, mean
//   - q (string): optional filter by country name (substring, case and accents
//     ignored), ISO-2 code or slug
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Rankings(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/rankings", params)
}

// ResultsById: One shared Speedtest result by id: test time (UTC), download and upload in Mbps,
// ping and idle/download/upload loaded latencies in ms, ISP, provider, connection type
// and mode, test server and additional servers. An unknown id returns only id and
// found:false.
//
// Each successful request uses 5 credits.
//
// Parameters:
//
//   - id (string, required): numeric Speedtest result id, the number in a
//     speedtest.net/result/<id> share link
//   - undefined (string)
func (c *Client) ResultsById(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/results/{id}", params, "id")
}

// Servers: Speedtest test servers whose city, country or sponsor (network) matches the search,
// up to 100, ordered by country, city and id: id, city name, sponsor, country, host,
// HTTPS support, coordinates and ISP id.
//
// Each successful request uses 5 credits.
//
// Parameters:
//
//   - search (string): city, country or sponsor name, e.g. "berlin", "Vodafone"
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Servers(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/servers", params)
}

func (c *Client) get(ctx context.Context, path string, params Params, required ...string) (json.RawMessage, error) {
	for _, name := range required {
		if params[name] == nil {
			return nil, fmt.Errorf("missing required parameter: %s", name)
		}
	}
	query := url.Values{}
	for name, value := range params {
		if value == nil {
			continue
		}
		text := fmt.Sprint(value)
		if token := "{" + name + "}"; strings.Contains(path, token) {
			path = strings.ReplaceAll(path, token, url.PathEscape(text))
		} else {
			query.Set(name, text)
		}
	}
	target := c.BaseURL + path
	if len(query) > 0 {
		target += "?" + query.Encode()
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+c.APIKey)
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", "speedtest-unofficial-sdk/0.1.0 (go)")
	res, err := c.HTTPClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	body, err := io.ReadAll(res.Body)
	if err != nil {
		return nil, err
	}
	if res.StatusCode >= 400 {
		failure := &Error{Status: res.StatusCode, Code: "http_error", Message: string(body)}
		var detail struct{ Error, Message string }
		if json.Unmarshal(body, &detail) == nil && detail.Error != "" {
			failure.Code, failure.Message = detail.Error, detail.Message
		}
		return nil, failure
	}
	return body, nil
}
