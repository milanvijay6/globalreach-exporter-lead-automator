# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.

## 2024-05-22 - Reflected XSS in Error & Debug Handling
**Vulnerability:** The OAuth callback route (`/api/oauth/callback`) interpolated user-controlled input (like `req.query` params, URL paths, and dynamic errors) directly into HTML responses. It also unsafely injected JSON payloads into `<script>` tags without escaping `<`.
**Learning:** `escapeHtml` must explicitly coerce inputs using `String(unsafe)` because Express implicitly maps duplicate query parameters to `Array`s (e.g. `?error=foo&error=bar` -> `["foo", "bar"]`). If `escapeHtml` returns early on `typeof !== 'string'`, an array bypasses the check but is implicitly coerced to string during template literal interpolation (`${error}`), executing the payload. Additionally, `JSON.stringify` inside `<script>` blocks must replace `<` with `\u003c` to prevent tag breakout (e.g. `</script><script>alert(1)</script>`).
**Prevention:**
1. Always implement and use a robust `escapeHtml` function that coerces input via `String()` before replacing unsafe chars.
2. When injecting `JSON.stringify` into `<script>` blocks, always `.replace(/</g, '\\u003c')`.
