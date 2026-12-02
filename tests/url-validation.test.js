const test = require('node:test');
const assert = require('node:assert/strict');
const isValidAppsScriptUrl = require('../url-validation.js');

test('accepts valid HTTPS Apps Script deployment URLs', () => {
  assert.equal(isValidAppsScriptUrl('https://script.google.com/macros/s/AKfycbx_123-abc/exec'), true);
  assert.equal(isValidAppsScriptUrl('https://script.google.com/macros/s/deployment-id/dev'), true);
  assert.equal(isValidAppsScriptUrl(' https://script.google.com/macros/s/deployment-id/exec/ '), true);
});

test('rejects lookalike hosts, insecure schemes, and arbitrary endpoints', () => {
  const invalidUrls = [
    'http://script.google.com/macros/s/deployment-id/exec',
    'https://script.google.com.attacker.example/macros/s/deployment-id/exec',
    'https://attacker.example/script.google.com/macros/s/deployment-id/exec',
    'https://script.google.com@attacker.example/macros/s/deployment-id/exec',
    'https://user:pass@script.google.com/macros/s/deployment-id/exec',
    'https://script.google.com:8443/macros/s/deployment-id/exec',
    'https://script.google.com/macros/s/deployment-id/exec?redirect=https://attacker.example',
    'https://script.google.com/macros/s/deployment-id/exec#fragment',
    'https://script.google.com/other/path',
    'not a URL',
    '',
  ];

  for (const url of invalidUrls) {
    assert.equal(isValidAppsScriptUrl(url), false, `expected rejection for ${url}`);
  }
});
