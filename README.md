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
| [`GET /cities`](#get-cities) | Speedtest Global Index city ranking (median speeds) for fixed broadband or mobile. | 1 |
| [`GET /countries`](#get-countries) | Every country in the Speedtest Global Index with its fixed and mobile median and mean speeds and ranks. | 1 |
| [`GET /countries/{slug}`](#get-countriesslug) | One country's Speedtest Global Index report: current fixed and mobile median/mean speeds, rank and rank change, plus 13 months of monthly history. | 1 |
| [`GET /explore`](#get-explore) | Country overview in one call: resolve a country by name or ISO code, then return its fixed and mobile ranks and speeds, its ranked cities, 13-month history and its test servers (paginated). | 10 |
| [`GET /explore-v2`](#get-explore-v2) | Country overview in one call with exact country matching: q is matched exactly against ISO-2 and ISO-3 codes, country names and common aliases (UK, USA, UAE, Holland), so UK is the United Kingdom, never Ukraine. | 10 |
| [`GET /global`](#get-global) | Worldwide median and mean fixed-broadband and mobile speeds for the latest month, with 13 months of history. | 1 |
| [`GET /rankings`](#get-rankings) | Speedtest Global Index country ranking for fixed broadband or mobile internet, by median or mean speed (download, upload, latency, jitter, rank and month-over-month rank change). | 1 |
| [`GET /results/{id}`](#get-resultsid) | One shared Speedtest result by its id (the number in speedtest.net/result/<id>): download and upload in Mbps, ping and loaded latencies, ISP, test server, connection type and test time. | 10 |
| [`GET /servers`](#get-servers) | Search Speedtest test servers by city, country or sponsor (network) name. | 10 |

Try each one in the browser on the [Speedtest API page](https://maviapi.com/apis/speedtest?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest).

## Authentication

A client takes the key you give it. With none, it reads the `MAVIAPI_API_KEY` environment variable, and then uses the shared demo key (30 requests a minute and 300 a day per network). To get your own, [sign up](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest) and create a key on the [keys page](https://maviapi.com/dashboard/keys). A successful request uses the credits its endpoint lists; a failed request is free. Plans are on the [pricing page](https://maviapi.com/pricing?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest).

## Errors

A request the API answers with an error status raises an `ApiError` (in Go, returns an `*Error`) with the HTTP status, a machine-readable code and a message. In Java it carries the status and the response body.

| Status | Code | Meaning |
|---|---|---|
| 400 | `bad_request` | A parameter is missing or cannot be used. |
| 401 | `missing_api_key` | No API key was sent, or the key is invalid or revoked (`missing_api_key`, `invalid_api_key`). |
| 402 | `credit_limit_reached` | The plan's credits for this period are used up. |
| 403 | `account_banned` | The account that owns the key is suspended. |
| 410 | `cursor_expired` | The stored copy of the list this cursor walks is gone. Start the list again without cursor. |
| 429 | `rate_limited` | Too many requests for this key (`rate_limited`), or too many at once for its plan (`concurrency_limited`). Wait the number of seconds in `Retry-After`. |
| 502 | `scrape_failed` | The source site could not be read this time. Retrying later usually works. |

## Endpoint reference

Base URL: `https://api.maviapi.com/v1/sites/speedtest`. API version 2026-11-26. The same contract is in [`openapi.json`](openapi.json).

### `GET /cities`

Speedtest Global Index city ranking (median speeds) for fixed broadband or mobile. Filter with q by city or country.

Methods: `cities` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Cities` (Go) · `CitiesAsync` (C#)

Parameters:

- `type` (string, optional): Connection type: fixed broadband or mobile. One of: `fixed`, `mobile`. Example: `fixed`.
- `q` (string, optional): Filter by city name, or country name / ISO code. Example: `japan`.
- `limit` (integer, optional): Page size. Example: `10`.
- `offset` (integer, optional): Items to skip. Example: `0`.
- `refresh` (boolean, optional): Bypass and repopulate the cache. Example: `false`.
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "type": "fixed",
    "metric": "median",
    "month": "2026-09",
    "count": 194,
    "cities": [
      {
        "rank": 37,
        "rank_change": 4,
        "city": "Tokyo",
        "country": "Japan",
        "country_code": "JP",
        "country_slug": "japan",
        "download_mbps": 235.46,
        "upload_mbps": 139.99,
        "latency_ms": 7,
        "jitter_ms": 2,
        "month": "2026-09"
      }
    ]
  },
  "cached": false,
  "source": "https://www.speedtest.net/global-index?cities=fixed",
  "pagination": {
    "total": 194,
    "limit": 50,
    "offset": 0,
    "count": 50,
    "has_more": true,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /countries`

Every country in the Speedtest Global Index with its fixed and mobile median and mean speeds and ranks. Use slug with /countries/{slug}.

Methods: `countries` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Countries` (Go) · `CountriesAsync` (C#)

Parameters:

- `q` (string, optional): Filter by country name, ISO code or slug. Example: `japan`.
- `limit` (integer, optional): Page size. Example: `10`.
- `offset` (integer, optional): Items to skip. Example: `0`.
- `refresh` (boolean, optional): Bypass and repopulate the cache. Example: `false`.
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "count": 1,
    "countries": [
      {
        "country": "Japan",
        "country_code": "JP",
        "slug": "japan",
        "fixed": {
          "median": {
            "rank": 24,
            "download_mbps": 242.89,
            "upload_mbps": 149.27,
            "latency_ms": 13
          },
          "mean": {
            "rank": 9,
            "download_mbps": 419.2,
            "upload_mbps": 269.63,
            "latency_ms": 27
          }
        },
        "mobile": {
          "median": {
            "rank": 71,
            "download_mbps": 67.6,
            "upload_mbps": 10.18,
            "latency_ms": 34
          },
          "mean": {
            "rank": 70,
            "download_mbps": 121.46,
            "upload_mbps": 15.16,
            "latency_ms": 45
          }
        }
      }
    ]
  },
  "cached": false,
  "source": "https://www.speedtest.net/global-index?list=countries&q=japan",
  "pagination": {
    "total": 1,
    "limit": 50,
    "offset": 0,
    "count": 1,
    "has_more": false,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /countries/{slug}`

One country's Speedtest Global Index report: current fixed and mobile median/mean speeds, rank and rank change, plus 13 months of monthly history.

Methods: `countries_by_slug` (Python, Ruby) · `countriesBySlug` (JavaScript/TypeScript, PHP, Java) · `CountriesBySlug` (Go) · `CountriesBySlugAsync` (C#)

Parameters:

- `slug` (string, required, in the path): Country slug from /countries or /rankings. Example: `germany`.
- `refresh` (boolean, optional): Bypass and repopulate the cache. Example: `false`.
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "country": "Germany",
    "slug": "germany",
    "month": "2026-09",
    "fixed": {
      "median": {
        "latest": {
          "rank": 70,
          "previous_rank": 69,
          "rank_change": -1,
          "download_mbps": 103.26,
          "upload_mbps": 38.28,
          "latency_ms": 12
        },
        "history": [
          {
            "month": "2026-09",
            "rank": 70,
            "download_mbps": 103.26,
            "upload_mbps": 38.28,
            "latency_ms": 12,
            "jitter_ms": 3
          }
        ]
      },
      "mean": {
        "latest": {
          "rank": 70,
          "previous_rank": 69,
          "rank_change": -1,
          "download_mbps": 103.26,
          "upload_mbps": 38.28,
          "latency_ms": 12
        },
        "history": [
          {
            "month": "2026-09",
            "rank": 70,
            "download_mbps": 103.26,
            "upload_mbps": 38.28,
            "latency_ms": 12,
            "jitter_ms": 3
          }
        ]
      }
    },
    "mobile": {
      "median": {
        "latest": {
          "rank": 70,
          "previous_rank": 69,
          "rank_change": -1,
          "download_mbps": 103.26,
          "upload_mbps": 38.28,
          "latency_ms": 12
        },
        "history": [
          {
            "month": "2026-09",
            "rank": 70,
            "download_mbps": 103.26,
            "upload_mbps": 38.28,
            "latency_ms": 12,
            "jitter_ms": 3
          }
        ]
      },
      "mean": {
        "latest": {
          "rank": 70,
          "previous_rank": 69,
          "rank_change": -1,
          "download_mbps": 103.26,
          "upload_mbps": 38.28,
          "latency_ms": 12
        },
        "history": [
          {
            "month": "2026-09",
            "rank": 70,
            "download_mbps": 103.26,
            "upload_mbps": 38.28,
            "latency_ms": 12,
            "jitter_ms": 3
          }
        ]
      }
    }
  },
  "cached": false,
  "source": "https://www.speedtest.net/global-index/germany",
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /explore`

Country overview in one call: resolve a country by name or ISO code, then return its fixed and mobile ranks and speeds, its ranked cities, 13-month history and its test servers (paginated).

Each successful request uses 10 credits.

Methods: `explore` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Explore` (Go) · `ExploreAsync` (C#)

Parameters:

- `q` (string, required): Country name, ISO code or slug. Example: `germany`.
- `include` (string, optional): Which extra legs to chain: monthly history, test servers, both, or neither. One of: `all`, `history`, `servers`, `none`. Example: `all`.
- `limit` (integer, optional): Page size. Example: `10`.
- `offset` (integer, optional): Items to skip. Example: `0`.
- `refresh` (boolean, optional): Bypass and repopulate the cache. Example: `false`.
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "query": "germany",
    "found": true,
    "country": {
      "country": "Japan",
      "country_code": "JP",
      "slug": "japan",
      "fixed": {
        "median": {
          "rank": 24,
          "download_mbps": 242.89,
          "upload_mbps": 149.27,
          "latency_ms": 13
        },
        "mean": {
          "rank": 9,
          "download_mbps": 419.2,
          "upload_mbps": 269.63,
          "latency_ms": 27
        }
      },
      "mobile": {
        "median": {
          "rank": 71,
          "download_mbps": 67.6,
          "upload_mbps": 10.18,
          "latency_ms": 34
        },
        "mean": {
          "rank": 70,
          "download_mbps": 121.46,
          "upload_mbps": 15.16,
          "latency_ms": 45
        }
      }
    },
    "cities": {
      "fixed": [
        {
          "rank": 37,
          "rank_change": 4,
          "city": "Tokyo",
          "country": "Japan",
          "country_code": "JP",
          "country_slug": "japan",
          "download_mbps": 235.46,
          "upload_mbps": 139.99,
          "latency_ms": 7,
          "jitter_ms": 2,
          "month": "2026-09"
        }
      ],
      "mobile": [
        {
          "rank": 37,
          "rank_change": 4,
          "city": "Tokyo",
          "country": "Japan",
          "country_code": "JP",
          "country_slug": "japan",
          "download_mbps": 235.46,
          "upload_mbps": 139.99,
          "latency_ms": 7,
          "jitter_ms": 2,
          "month": "2026-09"
        }
      ]
    },
    "history": {
      "fixed": {
        "median": {
          "latest": {
            "rank": 70,
            "previous_rank": 69,
            "rank_change": -1,
            "download_mbps": 103.26,
            "upload_mbps": 38.28,
            "latency_ms": 12
          },
          "history": [
            {
              "month": "2026-09",
              "rank": 70,
              "download_mbps": 103.26,
              "upload_mbps": 38.28,
              "latency_ms": 12,
              "jitter_ms": 3
            }
          ]
        },
        "mean": {
          "latest": {
            "rank": 70,
            "previous_rank": 69,
            "rank_change": -1,
            "download_mbps": 103.26,
            "upload_mbps": 38.28,
            "latency_ms": 12
          },
          "history": [
            {
              "month": "2026-09",
              "rank": 70,
              "download_mbps": 103.26,
              "upload_mbps": 38.28,
              "latency_ms": 12,
              "jitter_ms": 3
            }
          ]
        }
      },
      "mobile": {
        "median": {
          "latest": {
            "rank": 70,
            "previous_rank": 69,
            "rank_change": -1,
            "download_mbps": 103.26,
            "upload_mbps": 38.28,
            "latency_ms": 12
          },
          "history": [
            {
              "month": "2026-09",
              "rank": 70,
              "download_mbps": 103.26,
              "upload_mbps": 38.28,
              "latency_ms": 12,
              "jitter_ms": 3
            }
          ]
        },
        "mean": {
          "latest": {
            "rank": 70,
            "previous_rank": 69,
            "rank_change": -1,
            "download_mbps": 103.26,
            "upload_mbps": 38.28,
            "latency_ms": 12
          },
          "history": [
            {
              "month": "2026-09",
              "rank": 70,
              "download_mbps": 103.26,
              "upload_mbps": 38.28,
              "latency_ms": 12,
              "jitter_ms": 3
            }
          ]
        }
      }
    },
    "servers": [
      {
        "id": "49516",
        "name": "Berlin",
        "sponsor": "Internetnord GmbH",
        "country": "Germany",
        "country_code": "DE",
        "host": "speedtest.internetbolaget.nu.prod.hosts.ooklaserver.net:8080",
        "https": true,
        "lat": 52.5167,
        "lon": 13.3833,
        "isp_id": "322522"
      }
    ]
  },
  "cached": false,
  "source": "https://www.speedtest.net/global-index?explore=germany&include=all",
  "pagination": {
    "total": 100,
    "limit": 50,
    "offset": 0,
    "count": 50,
    "has_more": true,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /explore-v2`

Country overview in one call with exact country matching: q is matched exactly against ISO-2 and ISO-3 codes, country names and common aliases (UK, USA, UAE, Holland), so UK is the United Kingdom, never Ukraine. No exact match answers 400 with candidates. Returns fixed and mobile ranks and speeds, ranked cities, 13-month history and test servers (paginated).

Each successful request uses 10 credits.

Methods: `explore_v2` (Python, Ruby) · `exploreV2` (JavaScript/TypeScript, PHP, Java) · `ExploreV2` (Go) · `ExploreV2Async` (C#)

Parameters:

- `q` (string, required): Country, matched exactly: ISO-2 code (GB), ISO-3 code (GBR), name (United Kingdom), slug or a common alias (UK, USA, UAE). Case and accents are ignored. No exact match answers 400 with candidates. Example: `UK`.
- `include` (string, optional): Which extra legs to chain: monthly history, test servers, both, or neither. One of: `all`, `history`, `servers`, `none`. Example: `all`.
- `limit` (integer, optional): Page size. Example: `10`.
- `offset` (integer, optional): Items to skip. Example: `0`.
- `refresh` (boolean, optional): Bypass and repopulate the cache. Example: `false`.
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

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
      "country": "Japan",
      "country_code": "JP",
      "slug": "japan",
      "fixed": {
        "median": {
          "rank": 24,
          "download_mbps": 242.89,
          "upload_mbps": 149.27,
          "latency_ms": 13
        },
        "mean": {
          "rank": 9,
          "download_mbps": 419.2,
          "upload_mbps": 269.63,
          "latency_ms": 27
        }
      },
      "mobile": {
        "median": {
          "rank": 71,
          "download_mbps": 67.6,
          "upload_mbps": 10.18,
          "latency_ms": 34
        },
        "mean": {
          "rank": 70,
          "download_mbps": 121.46,
          "upload_mbps": 15.16,
          "latency_ms": 45
        }
      }
    },
    "cities": {
      "fixed": [
        {
          "rank": 37,
          "rank_change": 4,
          "city": "Tokyo",
          "country": "Japan",
          "country_code": "JP",
          "country_slug": "japan",
          "download_mbps": 235.46,
          "upload_mbps": 139.99,
          "latency_ms": 7,
          "jitter_ms": 2,
          "month": "2026-09"
        }
      ],
      "mobile": [
        {
          "rank": 37,
          "rank_change": 4,
          "city": "Tokyo",
          "country": "Japan",
          "country_code": "JP",
          "country_slug": "japan",
          "download_mbps": 235.46,
          "upload_mbps": 139.99,
          "latency_ms": 7,
          "jitter_ms": 2,
          "month": "2026-09"
        }
      ]
    },
    "history": {
      "fixed": {
        "median": {
          "latest": {
            "rank": 70,
            "previous_rank": 69,
            "rank_change": -1,
            "download_mbps": 103.26,
            "upload_mbps": 38.28,
            "latency_ms": 12
          },
          "history": [
            {
              "month": "2026-09",
              "rank": 70,
              "download_mbps": 103.26,
              "upload_mbps": 38.28,
              "latency_ms": 12,
              "jitter_ms": 3
            }
          ]
        },
        "mean": {
          "latest": {
            "rank": 70,
            "previous_rank": 69,
            "rank_change": -1,
            "download_mbps": 103.26,
            "upload_mbps": 38.28,
            "latency_ms": 12
          },
          "history": [
            {
              "month": "2026-09",
              "rank": 70,
              "download_mbps": 103.26,
              "upload_mbps": 38.28,
              "latency_ms": 12,
              "jitter_ms": 3
            }
          ]
        }
      },
      "mobile": {
        "median": {
          "latest": {
            "rank": 70,
            "previous_rank": 69,
            "rank_change": -1,
            "download_mbps": 103.26,
            "upload_mbps": 38.28,
            "latency_ms": 12
          },
          "history": [
            {
              "month": "2026-09",
              "rank": 70,
              "download_mbps": 103.26,
              "upload_mbps": 38.28,
              "latency_ms": 12,
              "jitter_ms": 3
            }
          ]
        },
        "mean": {
          "latest": {
            "rank": 70,
            "previous_rank": 69,
            "rank_change": -1,
            "download_mbps": 103.26,
            "upload_mbps": 38.28,
            "latency_ms": 12
          },
          "history": [
            {
              "month": "2026-09",
              "rank": 70,
              "download_mbps": 103.26,
              "upload_mbps": 38.28,
              "latency_ms": 12,
              "jitter_ms": 3
            }
          ]
        }
      }
    },
    "servers": [
      {
        "id": "49516",
        "name": "Berlin",
        "sponsor": "Internetnord GmbH",
        "country": "Germany",
        "country_code": "DE",
        "host": "speedtest.internetbolaget.nu.prod.hosts.ooklaserver.net:8080",
        "https": true,
        "lat": 52.5167,
        "lon": 13.3833,
        "isp_id": "322522"
      }
    ],
    "servers_error": true
  },
  "cached": false,
  "source": "speedtest:combo",
  "pagination": {
    "total": 100,
    "limit": 50,
    "offset": 0,
    "count": 50,
    "has_more": true,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /global`

Worldwide median and mean fixed-broadband and mobile speeds for the latest month, with 13 months of history.

Methods: `global_` (Python) · `global` (JavaScript/TypeScript, PHP, Ruby, Java) · `Global` (Go) · `GlobalAsync` (C#)

Parameters:

- `refresh` (boolean, optional): Bypass and repopulate the cache. Example: `false`.
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "month": "2026-09",
    "median": {
      "fixed": {
        "latest": {
          "month": "2026-09",
          "download_mbps": 134.75,
          "upload_mbps": 67.99,
          "latency_ms": 8,
          "jitter_ms": 3
        },
        "history": [
          {
            "month": "2026-09",
            "download_mbps": 134.75,
            "upload_mbps": 67.99,
            "latency_ms": 8,
            "jitter_ms": 3
          }
        ]
      },
      "mobile": {
        "latest": {
          "month": "2026-09",
          "download_mbps": 134.75,
          "upload_mbps": 67.99,
          "latency_ms": 8,
          "jitter_ms": 3
        },
        "history": [
          {
            "month": "2026-09",
            "download_mbps": 134.75,
            "upload_mbps": 67.99,
            "latency_ms": 8,
            "jitter_ms": 3
          }
        ]
      }
    },
    "mean": {
      "fixed": {
        "latest": {
          "month": "2026-09",
          "download_mbps": 134.75,
          "upload_mbps": 67.99,
          "latency_ms": 8,
          "jitter_ms": 3
        },
        "history": [
          {
            "month": "2026-09",
            "download_mbps": 134.75,
            "upload_mbps": 67.99,
            "latency_ms": 8,
            "jitter_ms": 3
          }
        ]
      },
      "mobile": {
        "latest": {
          "month": "2026-09",
          "download_mbps": 134.75,
          "upload_mbps": 67.99,
          "latency_ms": 8,
          "jitter_ms": 3
        },
        "history": [
          {
            "month": "2026-09",
            "download_mbps": 134.75,
            "upload_mbps": 67.99,
            "latency_ms": 8,
            "jitter_ms": 3
          }
        ]
      }
    }
  },
  "cached": false,
  "source": "https://www.speedtest.net/global-index?view=global",
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /rankings`

Speedtest Global Index country ranking for fixed broadband or mobile internet, by median or mean speed (download, upload, latency, jitter, rank and month-over-month rank change). Filter by country with q.

Methods: `rankings` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Rankings` (Go) · `RankingsAsync` (C#)

Parameters:

- `type` (string, optional): Connection type: fixed broadband or mobile. One of: `fixed`, `mobile`. Example: `fixed`.
- `metric` (string, optional): Which speed statistic the ranking is based on. One of: `median`, `mean`. Example: `median`.
- `q` (string, optional): Filter by country name, ISO code or slug. Example: `germany`.
- `limit` (integer, optional): Page size. Example: `10`.
- `offset` (integer, optional): Items to skip. Example: `0`.
- `refresh` (boolean, optional): Bypass and repopulate the cache. Example: `false`.
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "type": "fixed",
    "metric": "median",
    "month": "2026-09",
    "count": 150,
    "countries": [
      {
        "rank": 1,
        "rank_change": 0,
        "country": "Singapore",
        "country_code": "SG",
        "slug": "singapore",
        "download_mbps": 476.02,
        "upload_mbps": 374.33,
        "latency_ms": 4,
        "jitter_ms": 1,
        "month": "2026-09"
      }
    ]
  },
  "cached": false,
  "source": "https://www.speedtest.net/global-index?type=fixed&metric=median",
  "pagination": {
    "total": 150,
    "limit": 50,
    "offset": 0,
    "count": 50,
    "has_more": true,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /results/{id}`

One shared Speedtest result by its id (the number in speedtest.net/result/<id>): download and upload in Mbps, ping and loaded latencies, ISP, test server, connection type and test time. Unknown ids return found:false.

Each successful request uses 10 credits.

Methods: `results_by_id` (Python, Ruby) · `resultsById` (JavaScript/TypeScript, PHP, Java) · `ResultsById` (Go) · `ResultsByIdAsync` (C#)

Parameters:

- `id` (string, required, in the path): Numeric Speedtest result id (the number in a speedtest.net/result/<id> share link). Example: `17000000000`.
- `refresh` (boolean, optional): Bypass and repopulate the cache. Example: `false`.
- `undefined` (string, optional)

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
    "provider": "Vodafone",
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
    ]
  },
  "cached": false,
  "source": "speedtest:result-api",
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /servers`

Search Speedtest test servers by city, country or sponsor (network) name. Returns up to 100 servers with id, sponsor, location, host and coordinates.

Each successful request uses 10 credits.

Methods: `servers` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Servers` (Go) · `ServersAsync` (C#)

Parameters:

- `search` (string, required): City, country or sponsor name. Example: `berlin`.
- `limit` (integer, optional): Page size. Example: `10`.
- `offset` (integer, optional): Items to skip. Example: `0`.
- `refresh` (boolean, optional): Bypass and repopulate the cache. Example: `false`.
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "search": "berlin",
    "count": 25,
    "servers": [
      {
        "id": "49516",
        "name": "Berlin",
        "sponsor": "Internetnord GmbH",
        "country": "Germany",
        "country_code": "DE",
        "host": "speedtest.internetbolaget.nu.prod.hosts.ooklaserver.net:8080",
        "https": true,
        "lat": 52.5167,
        "lon": 13.3833,
        "isp_id": "322522"
      }
    ]
  },
  "cached": false,
  "source": "speedtest:servers-api",
  "pagination": {
    "total": 25,
    "limit": 50,
    "offset": 0,
    "count": 25,
    "has_more": false,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

## More

- [Speedtest API page](https://maviapi.com/apis/speedtest?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest): live examples and the changelog.
- [OpenAPI document](https://api.maviapi.com/v1/apis/speedtest/openapi.json) and [Postman collection](https://api.maviapi.com/v1/apis/speedtest/postman.json).
- [maviapi MCP server](https://maviapi.com/docs#mcp): the same API as tools for Claude, Cursor and other AI agents.
- [All maviapi APIs](https://maviapi.com/apis?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest). Need a website that is not there? [Ask for it](https://maviapi.com/?utm_source=github&utm_medium=readme&utm_campaign=sdk-speedtest) and get an API for it.

Other unofficial SDKs: [Airbnb](https://github.com/maviapi-sdks/airbnb-unofficial-sdk) · [Booking.com](https://github.com/maviapi-sdks/booking-unofficial-sdk) · [GetYourGuide](https://github.com/maviapi-sdks/getyourguide-unofficial-sdk) · [Google Search](https://github.com/maviapi-sdks/google-search-unofficial-sdk) · [Kiwi.com](https://github.com/maviapi-sdks/kiwi-unofficial-sdk) · [MarineTraffic](https://github.com/maviapi-sdks/marinetraffic-unofficial-sdk) · [Trainline](https://github.com/maviapi-sdks/trainline-unofficial-sdk) · [Trendyol](https://github.com/maviapi-sdks/trendyol-unofficial-sdk) · [Tripadvisor](https://github.com/maviapi-sdks/tripadvisor-unofficial-sdk) · [Yemeksepeti](https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk)

## License

MIT. See [LICENSE](LICENSE).
