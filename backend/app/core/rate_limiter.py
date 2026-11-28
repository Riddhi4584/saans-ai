"""Sliding window rate limiter pure ASGI middleware."""

import time
import json
from typing import Dict, List


class RateLimitMiddleware:
    """Enforces rate limiting based on client IP using pure ASGI protocol."""

    def __init__(self, app, max_requests: int = 120, window_seconds: int = 60):
        self.app = app
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.clients: Dict[str, List[float]] = {}

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        path = scope.get("path", "")
        if path in ["/api/v1/health", "/", "/docs", "/openapi.json"]:
            await self.app(scope, receive, send)
            return

        client = scope.get("client")
        client_ip = client[0] if client else "127.0.0.1"
        now = time.time()

        timestamps = [t for t in self.clients.get(client_ip, []) if now - t < self.window_seconds]

        if len(timestamps) >= self.max_requests:
            body = json.dumps({
                "detail": "Rate limit exceeded. Please wait a moment before sending more requests.",
                "window_seconds": self.window_seconds
            }).encode("utf-8")
            await send({
                "type": "http.response.start",
                "status": 429,
                "headers": [
                    (b"content-type", b"application/json"),
                    (b"content-length", str(len(body)).encode("utf-8"))
                ]
            })
            await send({
                "type": "http.response.body",
                "body": body,
                "more_body": False
            })
            return

        timestamps.append(now)
        self.clients[client_ip] = timestamps
        await self.app(scope, receive, send)
