const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { version } = require('../extension/manifest.json');

test('userscript, extension, and README share one release version', () => {
  for (const file of ['x-to-img.user.js', 'extension/x-to-img.user.js']) {
    const body = readFileSync(require.resolve(`../${file}`), 'utf8');
    assert.equal(body.match(/^\/\/ @version\s+(\S+)/m)?.[1], version, file);
    assert.equal(body.match(/^  const VERSION = "([^"]+)";$/m)?.[1], version, `${file} VERSION`);
  }
  const readme = readFileSync(require.resolve('../README.md'), 'utf8');
  assert.equal(readme.match(/^\*\*v([\d.]+)/m)?.[1], version);
});
