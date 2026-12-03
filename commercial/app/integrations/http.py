"""One HTTP retry policy for every external API: timeouts, 429/5xx and network errors retry with backoff."""
import asyncio

import httpx

TIMEOUT = httpx.Timeout(10.0, connect=5.0)
RETRY_STATUS = {429, 500, 502, 503, 504}


class UpstreamError(Exception):
    """An external API failed. Carries the service and status, never the response body (may hold PII)."""

    def __init__(self, service: str, status: int | None):
        super().__init__(f"{service} failed (status={status})")
        self.service, self.status = service, status


async def request(client: httpx.AsyncClient, service: str, method: str, url: str,
                  attempts: int = 3, backoff: float = 0.5, **kw) -> httpx.Response:
    status = None
    for attempt in range(attempts):
        try:
            r = await client.request(method, url, **kw)
            status = r.status_code
            if r.status_code < 400:
                return r
            if r.status_code not in RETRY_STATUS:
                break
        except httpx.TransportError:
            status = None
        if attempt < attempts - 1:
            await asyncio.sleep(backoff * 2 ** attempt)
    raise UpstreamError(service, status)


def new_client() -> httpx.AsyncClient:
    return httpx.AsyncClient(timeout=TIMEOUT)
