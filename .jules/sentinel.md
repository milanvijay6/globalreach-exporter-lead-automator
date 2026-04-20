# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.
## 2024-05-24 - [IDOR in push notification register]
**Vulnerability:** IDOR vulnerability in `/api/push-notifications/register` where `req.body.userId` took priority over the authenticated `req.userId`
**Learning:** `userId` priority in endpoints. For actions meant to apply to the authenticated user, always prioritize the authentication context (`req.userId` or headers). Do not blindly apply this to endpoints where `userId` represents a target/recipient (e.g., `/send`), as overriding the target with the sender ID causes functional regressions (users can only send to themselves).
**Prevention:** Verify if `userId` in the request body is meant to identify the actor (sender) or the subject (target). Prioritize auth context for actors; preserve request body input for subjects.
