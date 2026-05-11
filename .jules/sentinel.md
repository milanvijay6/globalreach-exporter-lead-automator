# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.

## 2024-05-23 - Reflected XSS in OAuth Error Pages
**Vulnerability:** The `/api/oauth/callback` endpoint reflects unescaped user inputs (like `req.query.error` and `req.url`) directly into HTML responses sent via `res.send()`.
**Learning:** `escapeHtml` must coerce inputs to strings (`String(unsafe)`) rather than returning non-strings early (`typeof unsafe !== 'string'`), because Express parses duplicate query parameters as Arrays which bypass string checks but execute XSS when implicitly cast to strings in template literals.
**Prevention:**
1. Always escape user-controlled variables when interpolating them into HTML strings via `res.send()`.
2. Ensure custom escape functions handle or coerce non-string inputs (like Arrays) properly.
