const { cp, mkdtemp, readFile, rm, writeFile } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright-core');

// The developer API belongs to the standalone preview, never an X origin.
// Point only a temporary manifest at the intercepted preview fixture.
const origin = 'https://xink.test';

async function previewContext(t, extension, viewport, inspect) {
  const args = [];
  let directory;
  let context;
  t.after(async () => {
    await context?.close();
    if (directory) await rm(directory, { force: true, recursive: true });
  });
  if (extension) {
    directory = await mkdtemp(path.join(tmpdir(), 'xink-preview-'));
    await cp(path.resolve(__dirname, '../extension'), directory, { recursive: true });
    const file = path.join(directory, 'manifest.json');
    const manifest = JSON.parse(await readFile(file, 'utf8'));
    for (const entry of manifest.content_scripts) entry.matches = [`${origin}/*`];
    await writeFile(file, JSON.stringify(manifest));
    if (inspect) await inspect(directory);
    args.push(`--load-extension=${directory}`, `--disable-extensions-except=${directory}`);
  }
  context = await chromium.launchPersistentContext('', {
    channel: 'chromium', executablePath: process.env.XINK_CHROMIUM, args, viewport,
  });
  return context;
}

module.exports = { origin, previewContext };
