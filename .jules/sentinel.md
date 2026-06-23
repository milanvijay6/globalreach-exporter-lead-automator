# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.
## 2026-06-23 - [MEDIUM] Fix weak PRNG in WebSocket client IDs
**Vulnerability:** The `clientId` generation in `server/websocket/server.js` used `Math.random()`, which is predictable.
**Learning:** Using `Math.random()` for generating session or client identifiers allows attackers to predict identifiers and potentially hijack sessions.
**Prevention:** Always use cryptographically secure methods like `crypto.randomBytes()` for generating random identifiers used in security contexts or session management.
