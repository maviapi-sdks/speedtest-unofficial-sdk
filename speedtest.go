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

// Cities: Speedtest Global Index city ranking (median speeds) for fixed broadband or mobile.
// Filter with q by city or country.
//
// Parameters:
//
//   - type (string): Connection type: fixed broadband or mobile. One of: fixed, mobile
//   - q (string): Filter by city name, or country name / ISO code
//   - limit (integer): Page size
//   - offset (integer): Items to skip
//   - refresh (boolean): Bypass and repopulate the cache
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Cities(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/cities", params)
}

// Countries: Every country in the Speedtest Global Index with its fixed and mobile median and
// mean speeds and ranks. Use slug with /countries/{slug}.
//
// Parameters:
//
//   - q (string): Filter by country name, ISO code or slug
//   - limit (integer): Page size
//   - offset (integer): Items to skip
//   - refresh (boolean): Bypass and repopulate the cache
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Countries(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/countries", params)
}

// CountriesBySlug: One country's Speedtest Global Index report: current fixed and mobile median/mean
// speeds, rank and rank change, plus 13 months of monthly history.
//
// Parameters:
//
//   - slug (string, required): Country slug from /countries or /rankings
//   - refresh (boolean): Bypass and repopulate the cache
//   - undefined (string)
func (c *Client) CountriesBySlug(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/countries/{slug}", params, "slug")
}

// Explore: Country overview in one call: resolve a country by name or ISO code, then return its
// fixed and mobile ranks and speeds, its ranked cities, 13-month history and its test
// servers (paginated).
//
// Each successful request uses 10 credits.
//
// Parameters:
//
//   - q (string, required): Country name, ISO code or slug
//   - include (string): Which extra legs to chain: monthly history, test servers,
//     both, or neither. One of: all, history, servers, none
//   - limit (integer): Page size
//   - offset (integer): Items to skip
//   - refresh (boolean): Bypass and repopulate the cache
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Explore(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/explore", params, "q")
}

// ExploreV2: Country overview in one call with exact country matching: q is matched exactly
// against ISO-2 and ISO-3 codes, country names and common aliases (UK, USA, UAE,
// Holland), so UK is the United Kingdom, never Ukraine. No exact match answers 400
// with candidates. Returns fixed and mobile ranks and speeds, ranked cities, 13-month
// history and test servers (paginated).
//
// Each successful request uses 10 credits.
//
// Parameters:
//
//   - q (string, required): Country, matched exactly: ISO-2 code (GB), ISO-3 code
//     (GBR), name (United Kingdom), slug or a common alias (UK, USA, UAE). Case and
//     accents are ignored. No exact match answers 400 with candidates
//   - include (string): Which extra legs to chain: monthly history, test servers,
//     both, or neither. One of: all, history, servers, none
//   - limit (integer): Page size
//   - offset (integer): Items to skip
//   - refresh (boolean): Bypass and repopulate the cache
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) ExploreV2(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/explore-v2", params, "q")
}

// Global: Worldwide median and mean fixed-broadband and mobile speeds for the latest month,
// with 13 months of history.
//
// Parameters:
//
//   - refresh (boolean): Bypass and repopulate the cache
//   - undefined (string)
func (c *Client) Global(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/global", params)
}

// Rankings: Speedtest Global Index country ranking for fixed broadband or mobile internet, by
// median or mean speed (download, upload, latency, jitter, rank and month-over-month
// rank change). Filter by country with q.
//
// Parameters:
//
//   - type (string): Connection type: fixed broadband or mobile. One of: fixed, mobile
//   - metric (string): Which speed statistic the ranking is based on. One of: median,
//     mean
//   - q (string): Filter by country name, ISO code or slug
//   - limit (integer): Page size
//   - offset (integer): Items to skip
//   - refresh (boolean): Bypass and repopulate the cache
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Rankings(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/rankings", params)
}

// ResultsById: One shared Speedtest result by its id (the number in speedtest.net/result/<id>):
// download and upload in Mbps, ping and loaded latencies, ISP, test server, connection
// type and test time. Unknown ids return found:false.
//
// Each successful request uses 10 credits.
//
// Parameters:
//
//   - id (string, required): Numeric Speedtest result id (the number in a
//     speedtest.net/result/<id> share link)
//   - refresh (boolean): Bypass and repopulate the cache
//   - undefined (string)
func (c *Client) ResultsById(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/results/{id}", params, "id")
}

// Servers: Search Speedtest test servers by city, country or sponsor (network) name. Returns up
// to 100 servers with id, sponsor, location, host and coordinates.
//
// Each successful request uses 10 credits.
//
// Parameters:
//
//   - search (string, required): City, country or sponsor name
//   - limit (integer): Page size
//   - offset (integer): Items to skip
//   - refresh (boolean): Bypass and repopulate the cache
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Servers(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/servers", params, "search")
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
