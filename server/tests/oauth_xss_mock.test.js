const fs = require('fs');

const content = fs.readFileSync('server/routes/oauth.js', 'utf8');

const checks = [
  { text: 'function escapeHtml(unsafe)', name: 'escapeHtml utility exists' },
  { text: '${escapeHtml(error)}', name: 'error is escaped' },
  { text: '${escapeHtml(rawUrl.substring(0, 200))}', name: 'rawUrl is escaped' },
  { text: "${escapeHtml(Object.keys(req.query).join(', ') || 'None')}", name: 'Query Keys are escaped' },
  { text: "${escapeHtml(fullUrl.split('?')[0])}", name: 'fullUrl is escaped' },
  { text: "${JSON.stringify(redirectUrl).replace(/</g, '\\\\u003c')}", name: 'redirectUrl script breakout prevented' },
  { text: '${escapeHtml(err.message)}', name: 'err.message is escaped' }
];

let allPassed = true;
checks.forEach(check => {
  if (content.includes(check.text)) {
    console.log(`✅ ${check.name}`);
  } else {
    console.error(`❌ ${check.name} failed!`);
    allPassed = false;
  }
});

if (!allPassed) process.exit(1);
console.log('All XSS checks passed!');
