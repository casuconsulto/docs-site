/**
 * Regenerate the committed rendered-home snapshots the casu
 * embed gate validates (casu.json embed.declarations
 * rendered_entry): one repo, two faces (docs + wiki), each
 * with its own identity, and the layout template's metadata
 * values are placeholders doctor cannot parse literally.
 * The snapshots are the rendered truth; tests/test-embed.js
 * pins their <head> against a fresh render so they cannot
 * go stale silently. Run after any layout/identity change:
 *   node tools/make-embed-snapshots.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const store = require(path.join(root, 'api/_store'));
const { layout } = require(path.join(root, 'api/_lib'));
const { homePage } = require(path.join(root, 'api/_home'));
const { wikiHomePage } = require(path.join(root, 'api/_wiki'));

/** Render one face's home page exactly as the router serves it. */
function renderHome(mode) {
  process.env.SITE_MODE = mode;
  const page = mode === 'wiki' ? wikiHomePage() : homePage();
  page.cfg = store.siteConfig();
  return layout(page);
}

if (require.main === module) {
  fs.mkdirSync(path.join(root, 'embed'), { recursive: true });
  for (const mode of ['docs', 'wiki']) {
    const out = path.join(root, 'embed', `${mode}-home.html`);
    fs.writeFileSync(out, renderHome(mode));
    console.log(`embed snapshot: ${path.relative(root, out)}`);
  }
}

module.exports = { renderHome };
