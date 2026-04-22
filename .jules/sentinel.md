# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.
## 2024-05-24 - Fix Reflected XSS in OAuth callback
**Vulnerability:** The OAuth callback endpoint (`server/routes/oauth.js`) directly interpolated user-controlled variables (`error`, `rawUrl`, `req.query` keys) into HTML strings passed to `res.send()`, creating a Reflected Cross-Site Scripting (XSS) vulnerability.
**Learning:** Returning HTML with dynamic error details is a common pattern for authentication callbacks that must close themselves or redirect. However, lacking an automated templating engine (like EJS or Pug) that auto-escapes, template literals (`\``) leave the code fully exposed to XSS unless inputs are explicitly sanitized.
**Prevention:** Always implement and apply an `escapeHtml` utility function when manually constructing HTML responses containing user input, especially query parameters or full URLs, even on internal-facing or "debug" screens.
