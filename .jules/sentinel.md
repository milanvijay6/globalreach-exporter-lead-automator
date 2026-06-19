# Sentinel Security Journal

## 2024-05-22 - Unprotected Sensitive Routes & NoSQL Injection
**Vulnerability:** The `/api/leads` endpoint was completely public (missing authentication) and susceptible to NoSQL injection via `req.query` (nested objects parsed by Express/qs).
**Learning:** `express.urlencoded({ extended: true })` and `req.query` allow nested objects by default. Passing these directly to MongoDB/Parse queries (`query.status = req.query.status`) allows attackers to inject operators like `{ $ne: null }`. Also, non-blocking `authenticateUser` middleware does not prevent access if auth fails or is missing.
**Prevention:**
1. Always use a blocking `requireAuth` middleware for sensitive routes.
2. Sanitize `req.query` parameters to ensure they are primitives (strings/numbers) before passing to DB queries.
3. Use `typeof` checks to reject object inputs for fields expected to be scalars.
## 2024-05-23 - Hardcoded Webhook Verify Token\n**Vulnerability:** The application used a hardcoded string ('globalreach_secret_token') as a fallback when verifying WhatsApp and WeChat webhooks if the 'webhookVerifyToken' config was missing.\n**Learning:** Default fallback strings for cryptographic verification entirely bypass the verification process if discovered by an attacker, allowing them to forge webhook events.\n**Prevention:** Never use hardcoded strings for security tokens. If a required security configuration is missing, the application should fail closed (e.g., return a 500 or 401 error) rather than using an insecure fallback.
