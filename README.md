# Speedtest Unofficial SDK

Unofficial **Speedtest API** client for Python, JavaScript/TypeScript, Go, PHP, Ruby, Java and C#. Internet speed statistics from the Speedtest Global Index: country and city rankings for fixed broadband and mobile (download, upload, latency), monthly history per country, worldwide averages, and Speedtest test-server search.

- **9 endpoints**, each returning JSON, with one method per endpoint in every language.
- **Works with no setup.** With no key, a client uses a shared demo key (30 requests a minute and 300 a day per network).
- **Your own key lifts the limit.** [Create a free key](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest): a 7-day trial with 5,000 credits, no card.
- **Kept working.** The API is hosted by [maviapi](https://maviapi.com/apis/speedtest?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest), which monitors it and repairs it when the website changes.

> This project is not affiliated with, endorsed by or sponsored by Speedtest (speedtest.net). All trademarks belong to their owners.

## Quick start

### Python

```bash
pip install "git+https://github.com/maviapi-sdks/speedtest-unofficial-sdk#subdirectory=python"
```

```python
from speedtest_sdk import SpeedtestClient

client = SpeedtestClient()  # or SpeedtestClient("mvk_live_...")
result = client.explore(q="germany")
print(result)
```

### JavaScript / TypeScript

```bash
npm install github:maviapi-sdks/speedtest-unofficial-sdk
```

```javascript
import { SpeedtestClient } from "speedtest-unofficial-sdk";

const client = new SpeedtestClient(); // or new SpeedtestClient({ apiKey: "mvk_live_..." })
const result = await client.explore({ q: "germany" });
console.log(result);
```

### Go

```bash
go get github.com/maviapi-sdks/speedtest-unofficial-sdk
```

```go
package main

import (
	"context"
	"fmt"
	"log"

	speedtest "github.com/maviapi-sdks/speedtest-unofficial-sdk"
)

func main() {
	client := speedtest.New("") // or speedtest.New("mvk_live_...")
	result, err := client.Explore(context.Background(), speedtest.Params{"q": "germany"})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(result))
}
```

### PHP

```bash
composer config repositories.speedtest-unofficial-sdk vcs https://github.com/maviapi-sdks/speedtest-unofficial-sdk
composer require maviapi-sdks/speedtest-unofficial-sdk:dev-main
```

```php
<?php

require 'vendor/autoload.php';

use SpeedtestSdk\SpeedtestClient;

$client = new SpeedtestClient(); // or new SpeedtestClient('mvk_live_...')
$result = $client->explore(q: 'germany');
print_r($result);
```

### Ruby

```ruby
# Gemfile
gem "speedtest_sdk", git: "https://github.com/maviapi-sdks/speedtest-unofficial-sdk", branch: "main"
```

```ruby
require "speedtest_sdk"

client = SpeedtestSdk::Client.new # or SpeedtestSdk::Client.new(api_key: "mvk_live_...")
result = client.explore(q: "germany")
puts result
```

### Java

```xml
<!-- pom.xml: the JitPack repository, then the dependency -->
<repository>
  <id>jitpack.io</id>
  <url>https://jitpack.io</url>
</repository>

<dependency>
  <groupId>com.github.maviapi-sdks</groupId>
  <artifactId>speedtest-unofficial-sdk</artifactId>
  <version>main-SNAPSHOT</version>
</dependency>
```

The client is one file with no dependencies, so you can also copy [`SpeedtestClient.java`](java/src/main/java/com/maviapi/speedtest/SpeedtestClient.java) into your project.

```java
import com.maviapi.speedtest.SpeedtestClient;
import java.util.Map;

public class Example {
    public static void main(String[] args) {
        SpeedtestClient client = new SpeedtestClient(); // or new SpeedtestClient("mvk_live_...")
        String json = client.explore(Map.of("q", "germany"));
        System.out.println(json);
    }
}
```

### C#

```bash
git clone https://github.com/maviapi-sdks/speedtest-unofficial-sdk
dotnet add reference speedtest-unofficial-sdk/csharp/SpeedtestSdk.csproj
```

The client is one file with no dependencies, so you can also copy [`SpeedtestClient.cs`](csharp/SpeedtestClient.cs) into your project.

```csharp
using SpeedtestSdk;

var client = new SpeedtestClient(); // or new SpeedtestClient("mvk_live_...")
var result = await client.ExploreAsync(new Dictionary<string, object?> { ["q"] = "germany" });
Console.WriteLine(result);
```

## Endpoints

| Endpoint | What it returns | Credits per call |
|---|---|---|
| [`GET /cities`](#get-cities) | Speedtest Global Index city ranking (median speeds) for the latest month, ordered by rank, with download, upload, latency, jitter and rank change per city. | 5 |
| [`GET /countries`](#get-countries) | Every country in the Speedtest Global Index with its latest fixed and mobile rank, download, upload and latency. | 5 |
| [`GET /countries/{slug}`](#get-countriesslug) | One country's Speedtest Global Index report: latest fixed and mobile speeds and 13 months of history. | 5 |
| [`GET /explore`](#get-explore) | Country overview in one call: latest fixed and mobile ranks and speeds, ranked cities, history and test servers. | 5 |
| [`GET /explore-exact`](#get-explore-exact) | Country overview in one call with exact country matching: ranks, speeds, ranked cities, history and test servers. | 5 |
| [`GET /global`](#get-global) | Worldwide median and mean fixed-broadband and mobile speeds for the latest Global Index month (download, upload, latency, jitter), each with 13 months of history in date order. | 5 |
| [`GET /rankings`](#get-rankings) | Speedtest Global Index country ranking for the latest month, ordered by rank: download, upload, latency, jitter, rank and month-over-month rank change per country. | 5 |
| [`GET /results/{id}`](#get-resultsid) | One shared Speedtest result by id, with speeds, latencies, ISP and test server. | 5 |
| [`GET /servers`](#get-servers) | Speedtest test servers whose city, country or sponsor matches the search. | 5 |

Try each one in the browser on the [Speedtest API page](https://maviapi.com/apis/speedtest?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest).

## Authentication

A client takes the key you give it. With none, it reads the `MAVIAPI_API_KEY` environment variable, and then uses the shared demo key (30 requests a minute and 300 a day per network). To get your own, [sign up](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest) and create a key on the [keys page](https://maviapi.com/dashboard/keys). A successful request uses the credits its endpoint lists; a failed request is free. Plans are on the [pricing page](https://maviapi.com/pricing?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest).

## Errors

A request the API answers with an error status raises an `ApiError` (in Go, returns an `*Error`) with the HTTP status, a machine-readable code and a message. In Java it carries the status and the response body.

| Status | Code | Meaning |
|---|---|---|
| 400 | `bad_request` | A parameter is missing or cannot be used (`bad_request`), or, with the `x-maviapi-strict: 1` request header, a query param the operation does not take was sent (`unknown_param`, with the names in `params`). |
| 401 | `missing_api_key` | No API key was sent, or the key is invalid or revoked (`missing_api_key`, `invalid_api_key`). |
| 402 | `credit_limit_reached` | The plan's credits for this period are used up. |
| 403 | `account_banned` | The account that owns the key is suspended. |
| 410 | `cursor_expired` | The stored copy of the list this cursor walks is gone. Start the list again without cursor. |
| 429 | `rate_limited` | Too many requests for this key (`rate_limited`), or too many at once for its plan (`concurrency_limited`). Wait the number of seconds in `Retry-After`. |
| 502 | `scrape_failed` | The source site could not be read this time. Retrying later usually works. |

## Endpoint reference

Base URL: `https://api.maviapi.com/v1/sites/speedtest`. API version 2026-12-02. The same contract is in [`openapi.json`](openapi.json).

### `GET /cities`

Speedtest Global Index city ranking (median speeds) for the latest month, ordered by rank, with download, upload, latency, jitter and rank change per city.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `cities` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Cities` (Go) · `CitiesAsync` (C#)

Parameters:

- `type` (string, optional): connection type, "fixed" (broadband) or "mobile". One of: `fixed`, `mobile`. Example: `fixed`.
- `q` (string, optional): optional filter by city name (substring, case and accents ignored), or by country name, ISO-2 code or slug.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "type": "fixed",
    "metric": "median",
    "month": "2026-10",
    "count": 192,
    "cities": [
      {
        "rank": 1,
        "rank_change": 0,
        "city": "Abu Dhabi",
        "country": "United Arab Emirates",
        "country_code": "AE",
        "country_slug": "united-arab-emirates",
        "download_mbps": 414.86,
        "upload_mbps": 224.09,
        "latency_ms": 5,
        "jitter_ms": 2,
        "month": "2026-10"
      }
    ],
    "pagination": {
      "count": 192,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-11-27T10:09:02.232Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /countries`

Every country in the Speedtest Global Index with its latest fixed and mobile rank, download, upload and latency.

Alphabetical, with median and mean values. Values are null where the country is not ranked for that type. Use slug with /countries/{slug}.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `countries` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Countries` (Go) · `CountriesAsync` (C#)

Parameters:

- `q` (string, optional): optional filter by country name (substring, case and accents ignored), ISO-2 code or slug.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "count": 151,
    "countries": [
      {
        "country": "Afghanistan",
        "country_code": "AF",
        "slug": "afghanistan",
        "fixed": {
          "median": {
            "rank": 150,
            "download_mbps": 5.53,
            "upload_mbps": 5.25,
            "latency_ms": 21
          },
          "mean": {
            "rank": 150,
            "download_mbps": 20.16,
            "upload_mbps": 20.73,
            "latency_ms": 38
          }
        },
        "mobile": {
          "median": {
            "rank": 100,
            "download_mbps": 20.32,
            "upload_mbps": 8.6,
            "latency_ms": 24
          },
          "mean": {
            "rank": 100,
            "download_mbps": 26.82,
            "upload_mbps": 10.85,
            "latency_ms": 34
          }
        }
      }
    ],
    "pagination": {
      "count": 151,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-11-27T10:09:02.249Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /countries/{slug}`

One country's Speedtest Global Index report: latest fixed and mobile speeds and 13 months of history.

History is in date order; a month the country was not ranked is absent from it. Also gives previous rank and rank change.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `countries_by_slug` (Python, Ruby) · `countriesBySlug` (JavaScript/TypeScript, PHP, Java) · `CountriesBySlug` (Go) · `CountriesBySlugAsync` (C#)

Parameters:

- `slug` (string, required, in the path): country slug as given by /countries or /rankings, e.g. "germany", "united-states". Example: `germany`.
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "country": "Germany",
    "slug": "germany",
    "month": "2026-10",
    "fixed": {
      "median": {
        "latest": {
          "rank": 71,
          "previous_rank": 70,
          "rank_change": -1,
          "download_mbps": 104.17,
          "upload_mbps": 38.55,
          "latency_ms": 12
        },
        "history": [
          {
            "month": "2025-10",
            "rank": 59,
            "download_mbps": 101.08,
            "upload_mbps": 37.02,
            "latency_ms": 12,
            "jitter_ms": 3
          }
        ]
      },
      "mean": {
        "latest": {
          "rank": 66,
          "previous_rank": 64,
          "rank_change": -2,
          "download_mbps": 206.96,
          "upload_mbps": 69.17,
          "latency_ms": 21
        },
        "history": [
          {
            "month": "2025-10",
            "rank": 55,
            "download_mbps": 197.82,
            "upload_mbps": 61.31,
            "latency_ms": 19,
            "jitter_ms": 19
          }
        ]
      }
    },
    "mobile": {
      "median": {
        "latest": {
          "rank": 4,
          "previous_rank": 4,
          "rank_change": 0,
          "download_mbps": 289.4,
          "upload_mbps": 38.74,
          "latency_ms": 19
        },
        "history": [
          {
            "month": "2025-10",
            "rank": 56,
            "download_mbps": 75.67,
            "upload_mbps": 14.81,
            "latency_ms": 23,
            "jitter_ms": 7
          }
        ]
      },
      "mean": {
        "latest": {
          "rank": 12,
          "previous_rank": 7,
          "rank_change": -5,
          "download_mbps": 290.79,
          "upload_mbps": 43.51,
          "latency_ms": 23
        },
        "history": [
          {
            "month": "2025-10",
            "rank": 50,
            "download_mbps": 146.64,
            "upload_mbps": 22.78,
            "latency_ms": 28,
            "jitter_ms": 22
          }
        ]
      }
    },
    "fetched_at": "2026-11-27T10:09:02.396Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /explore`

Country overview in one call: latest fixed and mobile ranks and speeds, ranked cities, history and test servers.

Servers: up to 100, ordered by city and id. found is false when no country matches q.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `explore` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Explore` (Go) · `ExploreAsync` (C#)

Parameters:

- `q` (string, optional): country name (exact, else the first country whose name contains it), ISO-2 code or slug. Example: `germany`.
- `include` (string, optional): extra legs to add: "all" (history and servers), "history", "servers" or "none"; history is null and servers empty when left out. One of: `all`, `history`, `servers`, `none`. Example: `all`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "query": "germany",
    "found": true,
    "country": {
      "country": "Germany",
      "country_code": "DE",
      "slug": "germany",
      "fixed": {
        "median": {
          "rank": 71,
          "download_mbps": 104.17,
          "upload_mbps": 38.55,
          "latency_ms": 12
        },
        "mean": {
          "rank": 66,
          "download_mbps": 206.96,
          "upload_mbps": 69.17,
          "latency_ms": 21
        }
      },
      "mobile": {
        "median": {
          "rank": 4,
          "download_mbps": 289.4,
          "upload_mbps": 38.74,
          "latency_ms": 19
        },
        "mean": {
          "rank": 12,
          "download_mbps": 290.79,
          "upload_mbps": 43.51,
          "latency_ms": 23
        }
      }
    },
    "cities": {
      "fixed": [
        {
          "rank": 95,
          "rank_change": 1,
          "city": "Hamburg",
          "country": "Germany",
          "country_code": "DE",
          "country_slug": "germany",
          "download_mbps": 104.17,
          "upload_mbps": 40.07,
          "latency_ms": 9,
          "jitter_ms": 2,
          "month": "2026-10"
        }
      ],
      "mobile": [
        {
          "rank": 66,
          "rank_change": 1,
          "city": "Berlin",
          "country": "Germany",
          "country_code": "DE",
          "country_slug": "germany",
          "download_mbps": 147.64,
          "upload_mbps": 19.45,
          "latency_ms": 17,
          "jitter_ms": 7,
          "month": "2026-10"
        }
      ]
    },
    "history": {
      "fixed": {
        "median": {
          "latest": {
            "rank": 71,
            "previous_rank": 70,
            "rank_change": -1,
            "download_mbps": 104.17,
            "upload_mbps": 38.55,
            "latency_ms": 12
          },
          "history": [
            {
              "month": "2025-10",
              "rank": 59,
              "download_mbps": 101.08,
              "upload_mbps": 37.02,
              "latency_ms": 12,
              "jitter_ms": 3
            }
          ]
        },
        "mean": {
          "latest": {
            "rank": 66,
            "previous_rank": 64,
            "rank_change": -2,
            "download_mbps": 206.96,
            "upload_mbps": 69.17,
            "latency_ms": 21
          },
          "history": [
            {
              "month": "2025-10",
              "rank": 55,
              "download_mbps": 197.82,
              "upload_mbps": 61.31,
              "latency_ms": 19,
              "jitter_ms": 19
            }
          ]
        }
      },
      "mobile": {
        "median": {
          "latest": {
            "rank": 4,
            "previous_rank": 4,
            "rank_change": 0,
            "download_mbps": 289.4,
            "upload_mbps": 38.74,
            "latency_ms": 19
          },
          "history": [
            {
              "month": "2025-10",
              "rank": 56,
              "download_mbps": 75.67,
              "upload_mbps": 14.81,
              "latency_ms": 23,
              "jitter_ms": 7
            }
          ]
        },
        "mean": {
          "latest": {
            "rank": 12,
            "previous_rank": 7,
            "rank_change": -5,
            "download_mbps": 290.79,
            "upload_mbps": 43.51,
            "latency_ms": 23
          },
          "history": [
            {
              "month": "2025-10",
              "rank": 50,
              "download_mbps": 146.64,
              "upload_mbps": 22.78,
              "latency_ms": 28,
              "jitter_ms": 22
            }
          ]
        }
      }
    },
    "servers": [
      {
        "id": "43512",
        "name": "Aachen",
        "sponsor": "RelAix Networks GmbH",
        "country": "Germany",
        "country_code": "DE",
        "host": "speedtestnet.relaix.net.prod.hosts.ooklaserver.net:8080",
        "https": true,
        "lat": 50.7753,
        "lon": 6.0839,
        "isp_id": "37072"
      }
    ],
    "pagination": {
      "count": 100,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-11-27T10:09:22.164Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /explore-exact`

Country overview in one call with exact country matching: ranks, speeds, ranked cities, history and test servers.

"UK" is the United Kingdom, never Ukraine. A q with no exact match is answered 400 with candidate countries. Servers: up to 100, ordered by city and id. The response says what q resolved to.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `explore_exact` (Python, Ruby) · `exploreExact` (JavaScript/TypeScript, PHP, Java) · `ExploreExact` (Go) · `ExploreExactAsync` (C#)

Parameters:

- `q` (string, optional): country matched exactly, case and accents ignored: ISO-2 code (GB), ISO-3 code (GBR), name (United Kingdom), slug (united-kingdom) or a common alias (UK, USA, UAE, Holland). Example: `UK`.
- `include` (string, optional): extra legs to add: "all" (history and servers), "history", "servers" or "none"; history is null and servers empty when left out. One of: `all`, `history`, `servers`, `none`. Example: `all`.
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "query": "UK",
    "resolved": {
      "input": "UK",
      "id": "united-kingdom",
      "name": "United Kingdom",
      "type": "country",
      "country_code": "GB",
      "iso3": "GBR",
      "matched_by": "alias"
    },
    "country": {
      "country": "United Kingdom",
      "country_code": "GB",
      "slug": "united-kingdom",
      "fixed": {
        "median": {
          "rank": 39,
          "download_mbps": 200.84,
          "upload_mbps": 66.83,
          "latency_ms": 11
        },
        "mean": {
          "rank": 32,
          "download_mbps": 308.94,
          "upload_mbps": 140.65,
          "latency_ms": 20
        }
      },
      "mobile": {
        "median": {
          "rank": 59,
          "download_mbps": 81.69,
          "upload_mbps": 9.46,
          "latency_ms": 30
        },
        "mean": {
          "rank": 55,
          "download_mbps": 152.66,
          "upload_mbps": 17.99,
          "latency_ms": 35
        }
      }
    },
    "cities": {
      "fixed": [
        {
          "rank": 36,
          "rank_change": 4,
          "city": "Manchester",
          "country": "United Kingdom",
          "country_code": "GB",
          "country_slug": "united-kingdom",
          "download_mbps": 234.29,
          "upload_mbps": 95.24,
          "latency_ms": 10,
          "jitter_ms": 2,
          "month": "2026-10"
        }
      ],
      "mobile": [
        {
          "rank": 83,
          "rank_change": -4,
          "city": "Manchester",
          "country": "United Kingdom",
          "country_code": "GB",
          "country_slug": "united-kingdom",
          "download_mbps": 125.37,
          "upload_mbps": 14.18,
          "latency_ms": 26,
          "jitter_ms": 9,
          "month": "2026-10"
        }
      ]
    },
    "history": {
      "fixed": {
        "median": {
          "latest": {
            "rank": 39,
            "previous_rank": 40,
            "rank_change": 1,
            "download_mbps": 200.84,
            "upload_mbps": 66.83,
            "latency_ms": 11
          },
          "history": [
            {
              "month": "2025-10",
              "rank": 43,
              "download_mbps": 156.03,
              "upload_mbps": 47.58,
              "latency_ms": 12,
              "jitter_ms": 3
            }
          ]
        },
        "mean": {
          "latest": {
            "rank": 32,
            "previous_rank": 34,
            "rank_change": 2,
            "download_mbps": 308.94,
            "upload_mbps": 140.65,
            "latency_ms": 20
          },
          "history": [
            {
              "month": "2025-10",
              "rank": 40,
              "download_mbps": 257.64,
              "upload_mbps": 112.97,
              "latency_ms": 19,
              "jitter_ms": 18
            }
          ]
        }
      },
      "mobile": {
        "median": {
          "latest": {
            "rank": 59,
            "previous_rank": 58,
            "rank_change": -1,
            "download_mbps": 81.69,
            "upload_mbps": 9.46,
            "latency_ms": 30
          },
          "history": [
            {
              "month": "2025-10",
              "rank": 57,
              "download_mbps": 69.63,
              "upload_mbps": 8.33,
              "latency_ms": 32,
              "jitter_ms": 11
            }
          ]
        },
        "mean": {
          "latest": {
            "rank": 55,
            "previous_rank": 54,
            "rank_change": -1,
            "download_mbps": 152.66,
            "upload_mbps": 17.99,
            "latency_ms": 35
          },
          "history": [
            {
              "month": "2025-10",
              "rank": 58,
              "download_mbps": 123.18,
              "upload_mbps": 15.31,
              "latency_ms": 37,
              "jitter_ms": 34
            }
          ]
        }
      }
    },
    "servers": [
      {
        "id": "55637",
        "name": "Abingdon",
        "sponsor": "University of Oxford, IT Services",
        "country": "United Kingdom",
        "country_code": "GB",
        "host": "speedtest.slough.oxide.ox.ac.uk:8080",
        "https": true,
        "lat": 51.6708,
        "lon": -1.288,
        "isp_id": "2795"
      }
    ],
    "pagination": {
      "count": 100,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-11-27T10:09:22.540Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /global`

Worldwide median and mean fixed-broadband and mobile speeds for the latest Global Index month (download, upload, latency, jitter), each with 13 months of history in date order.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `global_` (Python) · `global` (JavaScript/TypeScript, PHP, Ruby, Java) · `Global` (Go) · `GlobalAsync` (C#)

Parameters:

- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "month": "2026-10",
    "median": {
      "fixed": {
        "latest": {
          "month": "2026-10",
          "download_mbps": 139.85,
          "upload_mbps": 71.36,
          "latency_ms": 8,
          "jitter_ms": 3
        },
        "history": [
          {
            "month": "2025-10",
            "download_mbps": 115.01,
            "upload_mbps": 57.35,
            "latency_ms": 9,
            "jitter_ms": 3
          }
        ]
      },
      "mobile": {
        "latest": {
          "month": "2026-10",
          "download_mbps": 112.85,
          "upload_mbps": 14.08,
          "latency_ms": 24,
          "jitter_ms": 10
        },
        "history": [
          {
            "month": "2025-10",
            "download_mbps": 103,
            "upload_mbps": 13.86,
            "latency_ms": 24,
            "jitter_ms": 9
          }
        ]
      }
    },
    "mean": {
      "fixed": {
        "latest": {
          "month": "2026-10",
          "download_mbps": 265.58,
          "upload_mbps": 170.82,
          "latency_ms": 17,
          "jitter_ms": 23
        },
        "history": [
          {
            "month": "2025-10",
            "download_mbps": 238.89,
            "upload_mbps": 150.86,
            "latency_ms": 16,
            "jitter_ms": 19
          }
        ]
      },
      "mobile": {
        "latest": {
          "month": "2026-10",
          "download_mbps": 201.92,
          "upload_mbps": 23.75,
          "latency_ms": 29,
          "jitter_ms": 27
        },
        "history": [
          {
            "month": "2025-10",
            "download_mbps": 183.34,
            "upload_mbps": 21.86,
            "latency_ms": 30,
            "jitter_ms": 27
          }
        ]
      }
    },
    "fetched_at": "2026-11-27T10:09:02.404Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /rankings`

Speedtest Global Index country ranking for the latest month, ordered by rank: download, upload, latency, jitter, rank and month-over-month rank change per country.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `rankings` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Rankings` (Go) · `RankingsAsync` (C#)

Parameters:

- `type` (string, optional): connection type, "fixed" (broadband) or "mobile". One of: `fixed`, `mobile`. Example: `fixed`.
- `metric` (string, optional): statistic the ranking is based on, "median" or "mean". One of: `median`, `mean`. Example: `median`.
- `q` (string, optional): optional filter by country name (substring, case and accents ignored), ISO-2 code or slug.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "type": "fixed",
    "metric": "median",
    "month": "2026-10",
    "count": 150,
    "countries": [
      {
        "rank": 1,
        "rank_change": 0,
        "country": "Singapore",
        "country_code": "SG",
        "slug": "singapore",
        "download_mbps": 489.51,
        "upload_mbps": 389,
        "latency_ms": 4,
        "jitter_ms": 1,
        "month": "2026-10"
      }
    ],
    "pagination": {
      "count": 150,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-11-27T10:09:02.220Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /results/{id}`

One shared Speedtest result by id, with speeds, latencies, ISP and test server.

Test time is UTC. An unknown id returns only id and found:false.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `results_by_id` (Python, Ruby) · `resultsById` (JavaScript/TypeScript, PHP, Java) · `ResultsById` (Go) · `ResultsByIdAsync` (C#)

Parameters:

- `id` (string, required, in the path): numeric Speedtest result id, the number in a speedtest.net/result/<id> share link. Example: `17000000000`.
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "id": "17000000000",
    "found": true,
    "url": "https://www.speedtest.net/result/17000000000",
    "image_url": "https://www.speedtest.net/result/17000000000.png",
    "tested_at": "2024-11-12T12:21:58.000Z",
    "download_mbps": 245.03,
    "upload_mbps": 301.43,
    "ping_ms": 2,
    "idle_latency_ms": 3,
    "download_latency_ms": 3,
    "upload_latency_ms": 3,
    "isp": "Telia",
    "provider": null,
    "connection_type": "wireless",
    "connection_mode": "multi",
    "server": {
      "name": "Vilnius",
      "sponsor": "Telia Lietuva, AB",
      "sponsor_url": null
    },
    "additional_servers": [
      {
        "id": "12265",
        "name": "Vilnius",
        "sponsor": "Cgates"
      }
    ],
    "pagination": {
      "count": 3,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-11-27T10:09:02.887Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /servers`

Speedtest test servers whose city, country or sponsor matches the search.

Up to 100, ordered by country, city and id.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `servers` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Servers` (Go) · `ServersAsync` (C#)

Parameters:

- `search` (string, optional): city, country or sponsor name, e.g. "berlin", "Vodafone". Example: `berlin`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "search": "berlin",
    "count": 24,
    "servers": [
      {
        "id": "71810",
        "name": "Camaçari",
        "sponsor": "Cyberlink",
        "country": "Brazil",
        "country_code": "BR",
        "host": "speedtest-cam1.cyberlink.net.br:8080",
        "https": true,
        "lat": -12.7002,
        "lon": -38.3253,
        "isp_id": "185806"
      }
    ],
    "pagination": {
      "count": 24,
      "has_more": false,
      "next_cursor": null
    },
    "fetched_at": "2026-11-27T10:09:02.668Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

## More

- [Speedtest API page](https://maviapi.com/apis/speedtest?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest): live examples and the changelog.
- [OpenAPI document](https://api.maviapi.com/v1/apis/speedtest/openapi.json) and [Postman collection](https://api.maviapi.com/v1/apis/speedtest/postman.json).
- [maviapi MCP server](https://maviapi.com/docs#mcp): the same API as tools for Claude, Cursor and other AI agents.
- [All maviapi APIs](https://maviapi.com/apis?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest). Need a website that is not there? [Ask for it](https://maviapi.com/?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest) and get an API for it.

Other unofficial SDKs: [A101](https://github.com/maviapi-sdks/a101-unofficial-sdk) · [Airbnb](https://github.com/maviapi-sdks/airbnb-unofficial-sdk) · [Amazon Türkiye](https://github.com/maviapi-sdks/amazon-tr-unofficial-sdk) · [Booking.com](https://github.com/maviapi-sdks/booking-unofficial-sdk) · [Brave Search](https://github.com/maviapi-sdks/search-brave-unofficial-sdk) · [Bubilet](https://github.com/maviapi-sdks/bubilet-unofficial-sdk) · [FlightList](https://github.com/maviapi-sdks/flightlist-unofficial-sdk) · [GetYourGuide](https://github.com/maviapi-sdks/getyourguide-unofficial-sdk) · [Google Maps](https://github.com/maviapi-sdks/google-maps-unofficial-sdk) · [Google Search](https://github.com/maviapi-sdks/google-search-unofficial-sdk) · [Hepsiburada](https://github.com/maviapi-sdks/hepsiburada-unofficial-sdk) · [Instagram](https://github.com/maviapi-sdks/instagram-unofficial-sdk) · [Kiwi.com](https://github.com/maviapi-sdks/kiwi-unofficial-sdk) · [Madrid Cultural Agenda](https://github.com/maviapi-sdks/madrid-cultural-agenda-unofficial-sdk) · [MarineTraffic](https://github.com/maviapi-sdks/marinetraffic-unofficial-sdk) · [Trainline](https://github.com/maviapi-sdks/trainline-unofficial-sdk) · [Trendyol](https://github.com/maviapi-sdks/trendyol-unofficial-sdk) · [Tripadvisor](https://github.com/maviapi-sdks/tripadvisor-unofficial-sdk) · [Yemeksepeti](https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk) · [YouTube](https://github.com/maviapi-sdks/youtube-unofficial-sdk)

## License

MIT. See [LICENSE](LICENSE).
