# Security Policy

## Reporting Security Issues

We take the security of **AirAlly** seriously. If you discover a security vulnerability, please do NOT create a public issue or discussion.

### Contact
Please send vulnerability reports to the project maintainers via GitHub private vulnerability reporting or email:
- Email: `security@airally.local`
- Maintainer GitHub: `https://github.com/vedant-B22/air-ally/security`

### Scope & Policy
- **Client-Side Privacy**: AirAlly does not persist user location or personal profiles to any remote database. Everything remains in client `localStorage` and can be wiped instantly via "Clear Data".
- **API Protection**:
  - The Gemini API key is isolated strictly within server route handlers (`/api/advice`, `/api/chat`) and is never leaked to the client bundle.
  - Sliding-window rate limiting is active on all endpoints.
  - Strict Content Security Policy (CSP), HTTP Strict Transport Security (HSTS), and CORS protection headers are enforced across all responses.
