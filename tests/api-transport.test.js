const test = require('node:test');
const assert = require('node:assert/strict');
const buildAppsScriptRequest = require('../api-transport.js');

test('puts the token in a no-store POST body, never in the request URL', () => {
  const endpoint = 'https://script.google.com/macros/s/deployment-id/exec';
  const secret = 'test-secret-value';
  const request = buildAppsScriptRequest(endpoint, {
    action: 'load',
    startDate: '2026-12-01',
    endDate: '2026-12-02'
  }, secret);

  assert.equal(request.url, endpoint);
  assert.equal(request.init.method, 'POST');
  assert.equal(request.init.cache, 'no-store');
  assert.equal(request.init.referrerPolicy, 'no-referrer');
  assert.equal(request.url.includes(secret), false);
  assert.equal(new URL(request.url).searchParams.has('token'), false);
  assert.deepEqual(JSON.parse(request.init.body), {
    action: 'load',
    startDate: '2026-12-01',
    endDate: '2026-12-02',
    token: secret
  });
});

test('rejects missing endpoint or token', () => {
  assert.throws(() => buildAppsScriptRequest('', {}, 'secret'), /endpoint is required/);
  assert.throws(() => buildAppsScriptRequest('https://script.google.com/macros/s/id/exec', {}, ''), /token is required/);
});
