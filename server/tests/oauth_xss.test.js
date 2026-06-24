const assert = require('assert');
const test = require('node:test');

test('OAuth XSS fix verify via static string analysis', () => {
    const fs = require('fs');
    const content = fs.readFileSync('server/routes/oauth.js', 'utf8');

    assert.ok(content.includes('function escapeHtml(unsafe)'), 'Should have escapeHtml function');
    assert.ok(content.includes('escapeHtml(error)'), 'Should escape error');
    assert.ok(content.includes('escapeHtml(rawUrl.substring(0, 200))'), 'Should escape rawUrl');
    assert.ok(content.includes('escapeHtml(Object.keys'), 'Should escape Object.keys');
    assert.ok(content.includes('.replace(/</g, \'\\\\u003c\')'), 'Should escape < in script tag');
    assert.ok(content.includes('escapeHtml(err.message)'), 'Should escape err.message');
});
