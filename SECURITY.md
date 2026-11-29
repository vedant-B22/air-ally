# Security Policy

## Reporting Security Issues

We take the security of **AirAlly** seriously. If you discover a security vulnerability, please do NOT create a public issue for sensitive disclosures.

### Contact
Please report vulnerabilities via GitHub Private Vulnerability Reporting or open a non-sensitive issue on the repository:
- Private Vulnerability Reporting: `https://github.com/vedant-B22/air-ally/security/advisories/new`
- Repository Security Page: `https://github.com/vedant-B22/air-ally/security`
- Issues (for non-sensitive bugs): `https://github.com/vedant-B22/air-ally/issues`

### Scope & Policy
- **Client-Side Privacy**: AirAlly does not persist user location or personal profiles to any remote database. Everything remains in client `localStorage` and can be wiped instantly via "Clear My Data".
- **API Protection**:
  - The Gemini API key is isolated strictly within server route handlers (`/api/advice`, `/api/chat`) and is never leaked to the client bundle.
  - Sliding-window rate limiting is active on all API endpoints (`/api/advice`, `/api/chat`, `/api/aqi`, `/api/geocode`).
  - Same-origin API endpoints without permissive wildcard CORS headers; `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Resource-Policy: same-origin` are enforced.
  - Security headers including Content Security Policy (CSP), HTTP Strict Transport Security (HSTS), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` are configured in `next.config.mjs`.

### Known Limitations
- **CSP `'unsafe-inline'`**: The Content Security Policy allows `'unsafe-inline'` for `script-src` and `style-src` because Next.js 14 requires inline scripts/styles without custom nonce-injecting middleware.
- **Dependency Major Versions**: `next` (`^14.2.24`) and `zod` (`^3.23.8`) are pinned within their current major releases; advisories requiring breaking major upgrades (e.g., Next 16 / Zod 4) are tracked and accepted until a major migration.
