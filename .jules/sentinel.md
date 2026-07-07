# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.
## 2026-07-07 - Reflected XSS in OAuth callback route via Express query arrays
**Vulnerability:** The OAuth callback route (`server/routes/oauth.js`) was vulnerable to Reflected Cross-Site Scripting (XSS). User-controlled variables (`error`, `rawUrl`, `fullUrl`, `req.query`, `err.message`) were interpolated directly into HTML responses.
**Learning:** Initial attempts to fix this using a custom `escapeHtml` function that returns early for non-strings (`if (typeof unsafe !== 'string') return String(unsafe)`) are dangerous in Express. Express creates Arrays for duplicate query parameters (e.g., `?error=<script>&error=2`), which bypass the string type check but are automatically stringified by JavaScript when interpolated into template literals in the DOM, reintroducing the XSS vulnerability. Additionally, dynamic variables placed directly into `<script>` blocks (like `JSON.stringify(redirectUrl)`) can breakout of the tag using `</script>` and must replace `<` with `\u003c`.
**Prevention:** Always coerce input to a string immediately *before* attempting character replacement: `String(unsafe).replace(...)`. When injecting JSON into a `<script>` context, always use `.replace(/</g, '\\u003c')` to prevent HTML context breakout.
