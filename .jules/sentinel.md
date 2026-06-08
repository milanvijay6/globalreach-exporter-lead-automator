## 2024-06-08 - Reflected XSS in OAuth Callback

**Vulnerability:** Reflected Cross-Site Scripting (XSS) in `server/routes/oauth.js`. The endpoint directly interpolated `req.query` parameters, error strings, and full request URLs directly into HTML strings within `res.send` calls without sanitization. Express treats duplicate URL queries as an Array, which can bypass `typeof var !== 'string'` checks but still be implicitly cast to a comma-separated string when embedded in template literals, executing arbitrary scripts. Additionally, `JSON.stringify(url)` inside an inline `<script>` tag is vulnerable to tag breakout if it contains `</script>`.

**Learning:** When generating raw HTML using template literals and `res.send`, any user-controllable input (URLs, query properties, error messages) MUST be escaped. Specifically, `escapeHtml` implementations must explicitly coerce input to strings via `String(unsafe)` to mitigate array-based type confusion in Express. Furthermore, when injecting JSON inside inline `<script>` tags, escaping `<` characters to `\u003c` is mandatory to prevent tag breakouts.

**Prevention:** Use an explicitly string-coercing `escapeHtml` utility for all dynamic variables embedded into HTML responses. For JSON blobs injected directly into `<script>` elements, replace `<` with `\u003c`.
