const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const appSource = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');

test('does not persist or reload the Apps Script token from localStorage', () => {
  assert.match(appSource, /localStorage\.removeItem\(LEGACY_TOKEN_KEY\)/);
  assert.match(appSource, /let secret = ''/);
  assert.doesNotMatch(appSource, /localStorage\.getItem\([^)]*(?:TOKEN_KEY|secret_token)/i);
  assert.doesNotMatch(appSource, /localStorage\.setItem\([^)]*(?:TOKEN_KEY|secret_token)/i);
});

test('loads Sheets through the POST request helper, not a tokenized GET URL', () => {
  assert.match(appSource, /if \(!validScriptUrl\(scriptUrl\)\) throw new Error/);
  assert.match(appSource, /window\.buildAppsScriptRequest\(scriptUrl, data, currentToken\)/);
  assert.match(appSource, /post\(\{ action: 'load', startDate: start, endDate: end \}\)/);
  assert.doesNotMatch(appSource, /fetch\(`\$\{scriptUrl\}[^`]*token=/i);
});
