# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.
## 2024-06-02 - Fix Reflected XSS in OAuth Callback

**Vulnerability:** Reflected Cross-Site Scripting (XSS) in `server/routes/oauth.js`. The endpoint directly embedded unescaped user inputs from the URL (like the query strings `error`, `rawUrl`, `fullUrl`, and object keys) into the raw HTML template returned to the browser.
**Learning:** `escapeHtml` functions must coerce their input to strings (`String(unsafe)`) instead of early-returning if it's not a string. This is because Express parses duplicate query parameters (e.g., `?error=foo&error=bar`) into Arrays (`['foo', 'bar']`). Without type coercion, the array bypasses the string check but is implicitly cast to a string by template literals (`${error}` -> `'foo,bar'`), executing the XSS. Additionally, dynamic values injected into `<script>` context (e.g. `JSON.stringify`) must be sanitized by replacing `<` with `\u003c` to prevent attackers from breaking out of the tag (e.g. with `</script>`).
**Prevention:** Always HTML-escape variables injected into raw HTML templates, and ensure the escaping function safely handles arrays and objects. For variables injected directly into inline JavaScript `<script>` blocks, properly serialize as JSON and escape HTML sensitive characters like `<`.
