# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.
## 2024-05-22 - Reflected XSS Vulnerability in OAuth Callback
**Vulnerability:** The `/callback` endpoint in `server/routes/oauth.js` directly injected the unsanitized `error` query parameter and properties from `req.query` (like `rawUrl`) into HTML responses, leading to Reflected Cross-Site Scripting (XSS). Additionally, the `<script>` tag interpolated JSON data containing user-controlled URLs without escaping the `<` character, allowing an attacker to prematurely close the `<script>` tag and inject an entirely new malicious script block.
**Learning:** `JSON.stringify` alone is unsafe inside `<script>` blocks if it contains `</script>`. The string must have `<` explicitly escaped as `\u003c` to be safely rendered within HTML script execution contexts. Furthermore, Express parses duplicate query parameters as `Array` instead of `String` which bypasses strict type-checks of primitives (e.g. `typeof input === 'string'`); thus, custom `escapeHtml` functions should explicitly cast inputs to `String()` before manipulation.
**Prevention:**
1. Use an `escapeHtml` function that utilizes `String(input)` and replaces standard HTML characters before injecting user input into raw HTML responses.
2. For JSON interpolated directly into HTML scripts, ALWAYS chain `.replace(/</g, '\\u003c')` after `JSON.stringify()`.
