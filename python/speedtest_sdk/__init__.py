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

    def cities(self, *, type: Optional[str] = None, q: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, refresh: Optional[bool] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Speedtest Global Index city ranking (median speeds) for fixed broadband or mobile.
        Filter with q by city or country.

        Parameters:
          type (string): Connection type: fixed broadband or mobile. One of: fixed, mobile
          q (string): Filter by city name, or country name / ISO code
          limit (integer): Page size
          offset (integer): Items to skip
          refresh (boolean): Bypass and repopulate the cache
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/cities", {"type": type, "q": q, "limit": limit, "offset": offset, "refresh": refresh, undefined: undefined, undefined: undefined, undefined: undefined})

    def countries(self, *, q: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, refresh: Optional[bool] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Every country in the Speedtest Global Index with its fixed and mobile median and
        mean speeds and ranks. Use slug with /countries/{slug}.

        Parameters:
          q (string): Filter by country name, ISO code or slug
          limit (integer): Page size
          offset (integer): Items to skip
          refresh (boolean): Bypass and repopulate the cache
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/countries", {"q": q, "limit": limit, "offset": offset, "refresh": refresh, undefined: undefined, undefined: undefined, undefined: undefined})

    def countries_by_slug(self, *, slug: str, refresh: Optional[bool] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        One country's Speedtest Global Index report: current fixed and mobile median/mean
        speeds, rank and rank change, plus 13 months of monthly history.

        Parameters:
          slug (string, required): Country slug from /countries or /rankings
          refresh (boolean): Bypass and repopulate the cache
          undefined (string)
        """
        return self._get("/countries/{slug}", {"slug": slug, "refresh": refresh, undefined: undefined})

    def explore(self, *, q: str, include: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, refresh: Optional[bool] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Country overview in one call: resolve a country by name or ISO code, then return its
        fixed and mobile ranks and speeds, its ranked cities, 13-month history and its test
        servers (paginated).

        Each successful request uses 10 credits.

        Parameters:
          q (string, required): Country name, ISO code or slug
          include (string): Which extra legs to chain: monthly history, test servers,
            both, or neither. One of: all, history, servers, none
          limit (integer): Page size
          offset (integer): Items to skip
          refresh (boolean): Bypass and repopulate the cache
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/explore", {"q": q, "include": include, "limit": limit, "offset": offset, "refresh": refresh, undefined: undefined, undefined: undefined, undefined: undefined})

    def explore_v2(self, *, q: str, include: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, refresh: Optional[bool] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Country overview in one call with exact country matching: q is matched exactly
        against ISO-2 and ISO-3 codes, country names and common aliases (UK, USA, UAE,
        Holland), so UK is the United Kingdom, never Ukraine. No exact match answers 400
        with candidates. Returns fixed and mobile ranks and speeds, ranked cities, 13-month
        history and test servers (paginated).

        Each successful request uses 10 credits.

        Parameters:
          q (string, required): Country, matched exactly: ISO-2 code (GB), ISO-3 code
            (GBR), name (United Kingdom), slug or a common alias (UK, USA, UAE). Case and
            accents are ignored. No exact match answers 400 with candidates
          include (string): Which extra legs to chain: monthly history, test servers,
            both, or neither. One of: all, history, servers, none
          limit (integer): Page size
          offset (integer): Items to skip
          refresh (boolean): Bypass and repopulate the cache
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/explore-v2", {"q": q, "include": include, "limit": limit, "offset": offset, "refresh": refresh, undefined: undefined, undefined: undefined, undefined: undefined})

    def global_(self, *, refresh: Optional[bool] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Worldwide median and mean fixed-broadband and mobile speeds for the latest month,
        with 13 months of history.

        Parameters:
          refresh (boolean): Bypass and repopulate the cache
          undefined (string)
        """
        return self._get("/global", {"refresh": refresh, undefined: undefined})

    def rankings(self, *, type: Optional[str] = None, metric: Optional[str] = None, q: Optional[str] = None, limit: Optional[int] = None, offset: Optional[int] = None, refresh: Optional[bool] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Speedtest Global Index country ranking for fixed broadband or mobile internet, by
        median or mean speed (download, upload, latency, jitter, rank and month-over-month
        rank change). Filter by country with q.

        Parameters:
          type (string): Connection type: fixed broadband or mobile. One of: fixed, mobile
          metric (string): Which speed statistic the ranking is based on. One of: median,
            mean
          q (string): Filter by country name, ISO code or slug
          limit (integer): Page size
          offset (integer): Items to skip
          refresh (boolean): Bypass and repopulate the cache
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/rankings", {"type": type, "metric": metric, "q": q, "limit": limit, "offset": offset, "refresh": refresh, undefined: undefined, undefined: undefined, undefined: undefined})

    def results_by_id(self, *, id: str, refresh: Optional[bool] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        One shared Speedtest result by its id (the number in speedtest.net/result/<id>):
        download and upload in Mbps, ping and loaded latencies, ISP, test server, connection
        type and test time. Unknown ids return found:false.

        Each successful request uses 10 credits.

        Parameters:
          id (string, required): Numeric Speedtest result id (the number in a
            speedtest.net/result/<id> share link)
          refresh (boolean): Bypass and repopulate the cache
          undefined (string)
        """
        return self._get("/results/{id}", {"id": id, "refresh": refresh, undefined: undefined})

    def servers(self, *, search: str, limit: Optional[int] = None, offset: Optional[int] = None, refresh: Optional[bool] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Search Speedtest test servers by city, country or sponsor (network) name. Returns up
        to 100 servers with id, sponsor, location, host and coordinates.

        Each successful request uses 10 credits.

        Parameters:
          search (string, required): City, country or sponsor name
          limit (integer): Page size
          offset (integer): Items to skip
          refresh (boolean): Bypass and repopulate the cache
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/servers", {"search": search, "limit": limit, "offset": offset, "refresh": refresh, undefined: undefined, undefined: undefined, undefined: undefined})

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
