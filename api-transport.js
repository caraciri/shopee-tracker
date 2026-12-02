(function (root, factory) {
  const buildAppsScriptRequest = factory();
  if (typeof module === 'object' && module.exports) module.exports = buildAppsScriptRequest;
  if (root) root.buildAppsScriptRequest = buildAppsScriptRequest;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  return function buildAppsScriptRequest(endpoint, data, token) {
    if (typeof endpoint !== 'string' || !endpoint) throw new TypeError('Apps Script endpoint is required');
    if (typeof token !== 'string' || !token.trim()) throw new TypeError('Apps Script token is required');

    return {
      url: endpoint,
      init: {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ ...data, token: token.trim() }),
        cache: 'no-store',
        referrerPolicy: 'no-referrer'
      }
    };
  };
});
