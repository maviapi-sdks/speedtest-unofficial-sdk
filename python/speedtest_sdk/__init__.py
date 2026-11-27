"""Unofficial Speedtest API client for Python.

Internet speed statistics from the Speedtest Global Index: country and city rankings for fixed broadband and mobile (download, upload, latency), monthly history per country, worldwide averages, and Speedtest test-server search.

Not affiliated with Speedtest. Endpoint reference: https://maviapi.com/apis/speedtest
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, Optional

__version__ = "0.1.0"
__all__ = ["SpeedtestClient", "ApiError", "DEMO_KEY"]

DEMO_KEY = "mvk_test_playground_5f3c1a8d"


class ApiError(Exception):
    """An error status answered by the API."""

    def __init__(self, status: int, code: str, message: str) -> None:
        super().__init__(f"{status} {code}: {message}")
        self.status = status
        self.code = code
        self.message = message


class SpeedtestClient:
    """Speedtest API client.

    With no api_key it uses the MAVIAPI_API_KEY environment variable, then the
    shared demo key.
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        *,
        base_url: Optional[str] = None,
        timeout: float = 120.0,
    ) -> None:
        self.api_key = api_key or os.environ.get("MAVIAPI_API_KEY") or DEMO_KEY
        root = base_url or os.environ.get("MAVIAPI_BASE_URL") or "https://api.maviapi.com"
        self.base_url = root.rstrip("/") + "/v1/sites/speedtest"
        self.timeout = timeout

    def cities(self, *, type: Optional[str] = None, q: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Speedtest Global Index city ranking (median speeds) for the latest month, ordered by
        rank, with download, upload, latency, jitter and rank change per city.

        Each successful request uses 5 credits.

        Parameters:
          type (string): connection type, "fixed" (broadband) or "mobile". One of: fixed,
            mobile
          q (string): optional filter by city name (substring, case and accents ignored),
            or by country name, ISO-2 code or slug
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/cities", {"type": type, "q": q, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def countries(self, *, q: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Every country in the Speedtest Global Index, alphabetically, with its latest fixed
        and mobile median and mean rank, download, upload and latency (null where the
        country is not ranked for that type). Use slug with /countries/{slug}.

        Each successful request uses 5 credits.

        Parameters:
          q (string): optional filter by country name (substring, case and accents
            ignored), ISO-2 code or slug
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/countries", {"q": q, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def countries_by_slug(self, *, slug: str, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        One country's Speedtest Global Index report: latest fixed and mobile median and mean
        rank, previous rank, rank change, download, upload and latency, plus 13 months of
        monthly history (month, rank, speeds, latency, jitter) in date order. A month the
        country was not ranked is absent from its history.

        Each successful request uses 5 credits.

        Parameters:
          slug (string, required): country slug as given by /countries or /rankings, e.g.
            "germany", "united-states"
          undefined (string)
        """
        return self._get("/countries/{slug}", {"slug": slug, undefined: undefined})

    def explore(self, *, q: Optional[str] = None, include: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Country overview in one call: the country's latest fixed and mobile median/mean
        ranks and speeds, its ranked cities (fixed and mobile, by rank), its 13-month
        history and its Speedtest test servers in that country (up to 100, ordered by city
        and id). found is false when no country matches q.

        Each successful request uses 5 credits.

        Parameters:
          q (string): country name (exact, else the first country whose name contains it),
            ISO-2 code or slug
          include (string): extra legs to add: "all" (history and servers), "history",
            "servers" or "none"; history is null and servers empty when left out. One of:
            all, history, servers, none
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/explore", {"q": q, "include": include, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def explore_v2(self, *, q: Optional[str] = None, include: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Country overview in one call with exact country matching: what q resolved to, the
        country's latest fixed and mobile median/mean ranks and speeds, its ranked cities,
        13-month history and Speedtest test servers in that country (up to 100, ordered by
        city and id). "UK" is the United Kingdom, never Ukraine. A q with no exact match is
        answered 400 with candidate countries.

        Each successful request uses 5 credits.

        Parameters:
          q (string): country matched exactly, case and accents ignored: ISO-2 code (GB),
            ISO-3 code (GBR), name (United Kingdom), slug (united-kingdom) or a common alias
            (UK, USA, UAE, Holland)
          include (string): extra legs to add: "all" (history and servers), "history",
            "servers" or "none"; history is null and servers empty when left out. One of:
            all, history, servers, none
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/explore-v2", {"q": q, "include": include, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def global_(self, *, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Worldwide median and mean fixed-broadband and mobile speeds for the latest Global
        Index month (download, upload, latency, jitter), each with 13 months of history in
        date order.

        Each successful request uses 5 credits.

        Parameters:
          undefined (string)
        """
        return self._get("/global", {undefined: undefined})

    def rankings(self, *, type: Optional[str] = None, metric: Optional[str] = None, q: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Speedtest Global Index country ranking for the latest month, ordered by rank:
        download, upload, latency, jitter, rank and month-over-month rank change per
        country.

        Each successful request uses 5 credits.

        Parameters:
          type (string): connection type, "fixed" (broadband) or "mobile". One of: fixed,
            mobile
          metric (string): statistic the ranking is based on, "median" or "mean". One of:
            median, mean
          q (string): optional filter by country name (substring, case and accents
            ignored), ISO-2 code or slug
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/rankings", {"type": type, "metric": metric, "q": q, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def results_by_id(self, *, id: str, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        One shared Speedtest result by id: test time (UTC), download and upload in Mbps,
        ping and idle/download/upload loaded latencies in ms, ISP, provider, connection type
        and mode, test server and additional servers. An unknown id returns only id and
        found:false.

        Each successful request uses 5 credits.

        Parameters:
          id (string, required): numeric Speedtest result id, the number in a
            speedtest.net/result/<id> share link
          undefined (string)
        """
        return self._get("/results/{id}", {"id": id, undefined: undefined})

    def servers(self, *, search: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Speedtest test servers whose city, country or sponsor (network) matches the search,
        up to 100, ordered by country, city and id: id, city name, sponsor, country, host,
        HTTPS support, coordinates and ISP id.

        Each successful request uses 5 credits.

        Parameters:
          search (string): city, country or sponsor name, e.g. "berlin", "Vodafone"
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/servers", {"search": search, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def _get(self, path: str, params: Dict[str, Any]) -> Dict[str, Any]:
        query = {}
        for name, value in params.items():
            if value is None:
                continue
            text = str(value).lower() if isinstance(value, bool) else str(value)
            token = "{" + name + "}"
            if token in path:
                path = path.replace(token, urllib.parse.quote(text, safe=""))
            else:
                query[name] = text
        url = self.base_url + path + ("?" + urllib.parse.urlencode(query) if query else "")
        request = urllib.request.Request(
            url,
            headers={
                "Authorization": "Bearer " + self.api_key,
                "Accept": "application/json",
                "User-Agent": "speedtest-unofficial-sdk/0.1.0 (python)",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                return json.loads(response.read())
        except urllib.error.HTTPError as error:
            body = error.read().decode("utf-8", "replace")
            try:
                detail = json.loads(body)
            except ValueError:
                detail = None
            if not isinstance(detail, dict):
                detail = {}
            raise ApiError(
                error.code,
                str(detail.get("error", "http_error")),
                str(detail.get("message", body[:200])),
            ) from None
