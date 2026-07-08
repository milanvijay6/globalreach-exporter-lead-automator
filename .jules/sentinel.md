# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.

## 2025-02-15 - [Fix NoSQL Injection & IDOR in Push Notifications]
**Vulnerability:** The `/register`, `/send`, and `/unregister` endpoints in `server/routes/pushNotifications.js` were vulnerable to NoSQL injection because they passed `req.body` object parameters (`token`, `userId`, `topic`) directly into `Parse.Query.equalTo()` without string type-checking. Additionally, an IDOR existed in `/register` because `req.body.userId` could override the authenticated `req.userId`.
**Learning:** Route inputs parsed from `req.body` (often via Express JSON middleware) can be objects. These must be explicitly coerced or strictly type-checked as strings before being handed off to NoSQL queries (e.g., MongoDB/Parse). Furthermore, when resolving identity for mutable actions, the trusted server-provided context (like `req.userId`) must always supersede unverified client-provided data (`req.body.userId`).
**Prevention:** Always implement strict type checking (e.g. `typeof param !== 'string'`) on user inputs destined for database query predicates. When assigning ownership or updating data, prioritize authenticated session data (`req.userId`) over payload inputs (`userId`).
