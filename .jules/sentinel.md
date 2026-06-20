# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.
## 2024-05-24 - Reflected XSS Vulnerability in OAuth Callback
**Vulnerability:** User-controlled inputs (`error`, `rawUrl`, query parameters) in `server/routes/oauth.js` were interpolated directly into HTML strings in the response body.
**Learning:** Express parses duplicate query parameters as Arrays. Standard string sanitizers that return early for non-strings (e.g. `typeof unsafe !== 'string'`) can be bypassed.
**Prevention:** `escapeHtml` utilities must coerce their input to a string (`String(unsafe)`) before replacing entities, ensuring that Arrays are converted to comma-separated strings which are then safely HTML escaped. In addition, when placing JSON strings inside inline `<script>` tags, `<` characters must be replaced with `\u003c` to prevent tag breakout attacks.
