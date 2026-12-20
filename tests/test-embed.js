/**
 * Embed identity tests: casu.json declarations (docs + wiki,
 * one source tree, two identities) match the committed
 * rendered-home snapshots, and each snapshot's <head> equals
 * a fresh render's <head> so snapshots cannot go stale
 * silently. Plain node: `node tests/test-embed.js`.
 * Regenerate snapshots: `node tools/make-embed-snapshots.js`.
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const { renderHome } = require(path.join(root, 'tools/make-embed-snapshots'));
const casu = JSON.parse(fs.readFileSync(path.join(root, 'casu.json'), 'utf8'));
const declarations = casu.embed.declarations;
assert(Array.isArray(declarations), 'embed.declarations array present');

const headOf = (html) => html.slice(0, html.indexOf('</head>'));

for (const mode of ['docs', 'wiki']) {
  const decl = declarations.find((d) => d.applies_to.includes(mode));
  assert(decl, `declaration for ${mode}`);
  assert.strictEqual(decl.web, true, `${mode} declared web`);
  const snapshot = fs.readFileSync(path.join(root, decl.rendered_entry), 'utf8');
  assert.strictEqual(headOf(snapshot), headOf(renderHome(mode)),
    `${mode} snapshot head stale — run node tools/make-embed-snapshots.js`);
  const id = decl.identity;
  for (const needle of [
    `<title>${id.title}</title>`,
    `property="og:title" content="${id.title}"`,
    `property="og:description" content="${id.description}"`,
    `rel="canonical" href="${id.canonical_url}"`,
    `property="og:image" content="${id.image}"`,
    `property="og:image:alt" content="${id.image_alt}"`,
    `name="twitter:card" content="${id.twitter_card}"`,
    `name="theme-color" content="${id.theme_color}"`,
    `rel="icon" type="image/png" href="${id.favicon}"`,
    `rel="manifest" href="${id.manifest}"`,
  ]) {
    assert(snapshot.includes(needle), `${mode} snapshot missing ${needle}`);
  }
  for (const asset of [decl.image_asset, decl.favicon_asset, decl.manifest_asset]) {
    assert(fs.existsSync(path.join(root, asset)), `${mode} asset ${asset} exists`);
  }
  const manifest = JSON.parse(
    fs.readFileSync(path.join(root, decl.manifest_asset), 'utf8'));
  assert(manifest.name && manifest.icons.length, `${mode} webmanifest shape`);
  assert.strictEqual(manifest.theme_color, id.theme_color,
    `${mode} webmanifest theme matches identity`);
}

console.log('embed: docs + wiki declarations, snapshots, manifests ok');
