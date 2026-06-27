# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.

## 2024-06-03 - NoSQL Injection in /api/bundle/lead-list
**Vulnerability:** The `/lead-list` endpoint extracted `status` and `country` parameters directly from `req.query` without verifying their types, making the endpoint vulnerable to NoSQL injection (e.g. via nested query objects parsed by Express).
**Learning:** Destructuring query parameters without type enforcement is dangerous when those parameters are subsequently used in NoSQL queries (e.g. `Parse.Query.equalTo()`). Express query parser creates nested objects when it encounters bracket notation in URLs.
**Prevention:**
1. Avoid destructuring directly from `req.query` into query filter objects.
2. Implement explicit string type checks (`typeof req.query.field === 'string'`) to sanitize user input prior to query usage, rejecting or ignoring objects and arrays.
