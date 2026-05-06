# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.
## 2026-05-06 - [Syntax Error / DoS in Webhooks]
**Vulnerability:** A duplicate variable declaration (`appSecret`) and redundant code block from a previous patch resulted in a `SyntaxError: Identifier 'appSecret' has already been declared` in `server/routes/webhooks.js`. This prevented the file from being parsed and loaded by Node.js, effectively causing a Denial of Service for webhook endpoints.
**Learning:** Duplicate variable declarations in the same scope cause fatal syntax errors in Node.js, taking down routes during startup. This highlights the importance of checking syntax (e.g., using `node -c`) after applying patches to ensure server functionality is not broken.
**Prevention:** Always verify file syntax (`node -c <filename>`) after editing, especially when resolving merge conflicts, patching duplicate variables, or performing text replacements.
