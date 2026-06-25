# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.
## 2024-05-23 - Reflected XSS in Unvalidated HTML Responses
**Vulnerability:** OAuth error handling routes directly injected user input (`req.query.error`, URLs, and query parameters) into HTML template strings passed to `res.send()`, creating severe Reflected XSS vulnerabilities. Additionally, dynamic redirects inside inline scripts (`<script>window.location = ${JSON.stringify(redirectUrl)}</script>`) were vulnerable to breakout attacks if the URL contained `</script>`.
**Learning:** `res.send()` with template strings is extremely dangerous when reflecting user input. Furthermore, `JSON.stringify` does not escape HTML special characters like `<` and `>`, leaving inline scripts vulnerable to tag breakout attacks even if the data is valid JSON.
**Prevention:**
1. All dynamic data rendered into HTML strings must be processed with an `escapeHtml` utility before interpolation.
2. When serializing data into inline JavaScript context, always chain `.replace(/</g, "\\u003c")` after `JSON.stringify` to prevent script execution breakout.
