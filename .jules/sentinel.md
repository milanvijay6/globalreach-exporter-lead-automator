# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.

## 2024-05-24 - [Fix Insecure Randomness in WebSocket Session IDs]
**Vulnerability:** The application used `Math.random()` to generate `clientId` in `server/websocket/server.js`.
**Learning:** This is a known session hijacking/spoofing vulnerability as `Math.random()` is not cryptographically secure and can be predictable.
**Prevention:** Always use `crypto.randomBytes(n).toString('hex')` or `crypto.randomUUID()` for session identifiers, tokens, and other security-sensitive randomized values.
