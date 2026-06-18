# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.
## 2026-06-18 - [Sentinel] Reflected XSS in OAuth Callback
**Vulnerability:** Reflected XSS via Unescaped Interpolation in OAuth Callback.
**Learning:** `server/routes/oauth.js` dynamically generated error and debug HTML pages by blindly interpolating `error`, `req.query` keys, and URLs. Because Express parses duplicated query string variables as arrays, simple string type checks might be bypassed. Injecting untrusted input into HTML responses allows JavaScript execution in the user's browser in a Reflected XSS attack.
**Prevention:** Apply a robust `escapeHtml` helper that explicitly casts inputs to a string (`String(unsafe)`) to gracefully handle both primitive types and Arrays before escaping standard HTML control characters.
