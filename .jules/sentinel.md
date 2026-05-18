# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.
## 2025-05-18 - [Fix XSS Vulnerability in OAuth Routes]
**Vulnerability:** Multiple Reflected XSS vulnerabilities existed in `server/routes/oauth.js` where user-influenced data (`error`, `rawUrl`, query parameters, and `err.message`) were interpolated directly into HTML templates.
**Learning:** In an Express application, using standard string validation (e.g. `typeof input !== 'string'`) before returning is not enough to prevent XSS if duplicate query parameters are passed, as Express parses them as arrays, bypassing the check, but then implicitly casting them back to strings when interpolated into a template literal.
**Prevention:** Always use a utility like `escapeHtml` that explicitly coerces inputs to a string using `String(unsafe)` before escaping common HTML characters (`&`, `<`, `>`, `"`, `'`). Additionally, when injecting dynamic values into a `<script>` block via `JSON.stringify()`, append `.replace(/</g, '\\u003c')` to prevent an attacker from breaking out of the script tag using payload like `</script><script>alert(1)</script>`.
