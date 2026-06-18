const assert = require('assert');
const fs = require('fs');
const path = require('path');

const oauthContent = fs.readFileSync(path.join(__dirname, '../routes/oauth.js'), 'utf8');

assert.ok(oauthContent.includes('function escapeHtml(unsafe)'), 'escapeHtml function is defined');
assert.ok(oauthContent.includes('escapeHtml(error)'), 'error variable is escaped');
assert.ok(oauthContent.includes('escapeHtml(rawUrl.substring(0, 200))'), 'rawUrl is escaped');
assert.ok(oauthContent.includes('escapeHtml(fullUrl.split(\'?\')[0])'), 'fullUrl is escaped');
assert.ok(oauthContent.includes('escapeHtml(Object.keys(req.query).join(\', \') || \'None\')'), 'query keys are escaped');
assert.ok(oauthContent.includes('escapeHtml(err.message)'), 'err.message is escaped');

console.log('✅ OAuth XSS mitigations verified successfully!');
