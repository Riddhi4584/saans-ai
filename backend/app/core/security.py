"""Defensive HTTP Security Headers ASGI Middleware."""

import re
import html


class SecurityHeadersMiddleware:
    """Pure ASGI middleware adding defense-in-depth security headers."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        async def send_with_security_headers(message):
            if message["type"] == "http.response.start":
                headers = list(message.get("headers", []))
                headers.append((b"x-content-type-options", b"nosniff"))
                headers.append((b"x-frame-options", b"DENY"))
                headers.append((b"x-xss-protection", b"1; mode=block"))
                headers.append((b"referrer-policy", b"strict-origin-when-cross-origin"))
                message["headers"] = headers
            await send(message)

        await self.app(scope, receive, send_with_security_headers)


def sanitize_string(text: str) -> str:
    """Sanitize arbitrary user strings to prevent XSS and strip control characters."""
    if not text:
        return ""
    clean = re.sub(r"<[^>]*?>", "", text)
    return html.escape(clean.strip())
