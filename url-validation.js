(function (root, factory) {
  const isValidAppsScriptUrl = factory();
  if (typeof module === 'object' && module.exports) module.exports = isValidAppsScriptUrl;
  if (root) root.isValidAppsScriptUrl = isValidAppsScriptUrl;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  return function isValidAppsScriptUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return false;

    try {
      const url = new URL(value.trim());
      return url.protocol === 'https:'
        && url.hostname === 'script.google.com'
        && url.port === ''
        && !url.username
        && !url.password
        && !url.search
        && !url.hash
        && /^\/macros\/s\/[^/]+\/(?:exec|dev)\/?$/.test(url.pathname);
    } catch {
      return false;
    }
  };
});
