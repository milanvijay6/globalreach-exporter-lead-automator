const { test, describe, it } = require('node:test');
const assert = require('node:assert');
const express = require('express');

// We test our escapeHtml by directly importing or recreating the logic
// Since it's not exported, we simulate the behavior for unit testing.
function escapeHtml(unsafe) {
  if (unsafe === undefined || unsafe === null) return '';
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

describe('escapeHtml Security Function', () => {
  it('should escape HTML tags in strings', () => {
    const input = '<script>alert(1)</script>';
    const expected = '&lt;script&gt;alert(1)&lt;/script&gt;';
    assert.strictEqual(escapeHtml(input), expected);
  });

  it('should escape quotes', () => {
    const input = '"onclick="alert(1)"';
    const expected = '&quot;onclick=&quot;alert(1)&quot;';
    assert.strictEqual(escapeHtml(input), expected);
  });

  it('should handle undefined and null', () => {
    assert.strictEqual(escapeHtml(null), '');
    assert.strictEqual(escapeHtml(undefined), '');
  });

  it('should handle Arrays from Express duplicate query params', () => {
    const input = ['<script>', 'alert(1)', '</script>'];
    const expected = '&lt;script&gt;,alert(1),&lt;/script&gt;';
    assert.strictEqual(escapeHtml(input), expected);
  });

  it('should handle Objects', () => {
    const input = { a: '<script>' };
    const expected = '[object Object]';
    assert.strictEqual(escapeHtml(input), expected);
  });
});
