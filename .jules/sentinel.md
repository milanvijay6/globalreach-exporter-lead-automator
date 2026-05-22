# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.

## 2024-05-23 - Reflected XSS in OAuth Callback
**Vulnerability:** The `/api/oauth/callback` endpoint returned raw HTML (`res.send(<html>...</html>)`) directly interpolating unsanitized `req.query` inputs, `req.url`, and error messages.
**Learning:** `escapeHtml` functions must coerce inputs to strings (`String(unsafe)`) instead of returning early if `typeof unsafe !== 'string'`, because Express parses duplicate query parameters as Arrays, which bypass simple string checks but still execute XSS when cast to strings in the HTML template. Additionally, injecting variables inside `<script>` blocks (like `JSON.stringify(redirectUrl)`) requires escaping `<` to prevent closing `</script>` tag breakout attacks.
**Prevention:**
1. Use an `escapeHtml` utility that stringifies everything first.
2. Escape all dynamic variables when constructing HTML strings manually via `res.send()`.
3. Post-process `JSON.stringify` outputs meant for inline scripts with `.replace(/</g, '\\u003c')`.
