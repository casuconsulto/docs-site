/**
 * Deployment budget + ingest chapter tests: the manifest entry, its
 * prose file, coverage of the mechanism (channels, budget math,
 * reason vs justification, driver exit codes, shadow mode, ingest
 * bundles, reporting, runbook), spec links instead of forked spec
 * text, markdown rendering (no literal link/bold syntax leaks), and
 * a local router smoke test (section + txt/json twins).
 * Plain node, no dependencies: `node tests/test-deployment-budget.js`.
 */

'use strict';

const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');

const root = path.join(__dirname, '..');
const manifest = require(path.join(root, 'manifest.json'));
const { renderMarkdown } = require(path.join(root, 'api', '_lib'));
const handler = require(path.join(root, 'api', 'router'));

const SLUG = 'deployment-budget';
const entry = manifest.projects.find((p) => p.slug === SLUG);
assert(entry, 'manifest entry exists');
assert.strictEqual(entry.status, 'documented');
assert.strictEqual(entry.prose, `content/prose/${SLUG}.md`);
assert.strictEqual(entry.docs_slug, SLUG);
assert.strictEqual(entry.repo, 'ozmos343/deploy-budget');

const wiki = require(path.join(root, 'content', 'wiki.json'));
const branches = new Set(wiki.branches.map((b) => b.slug));
assert(branches.has(entry.wiki_slug), 'wiki cross-link branch exists');

const md = fs.readFileSync(path.join(root, entry.prose), 'utf8');
const html = renderMarkdown(md);
assert(!html.includes(']('), 'no literal markdown link syntax leaks');
assert(!/\*\*[^*]+\*\*/.test(html), 'no literal bold syntax leaks');
assert(html.includes('<table>'), 'channel/exit-code tables render');

// coverage: every mechanism the chapter exists to document
for (const needle of [
  'three channels', 'rolling 24', 'floor(90 / deployed projects)',
  'reserve', 'borrowing', 'reason_what', 'reason_why_prod',
  'reason_verified', 'justification', '--why-prod', '--dry-run',
  '--emergency', 'shadow mode', 'three consecutive days',
  'bundle', 'content-addressed', 'provenance', 'pointer flip',
  'auto-rollback', '/rollback', 'api.casuconsulto.click/budget',
  'api.casuconsulto.click/ingest', 'ledger is not',
  'next-slot-free', 'dashboard module', 'runbook',
]) {
  assert(md.includes(needle), `chapter covers: ${needle}`);
}
// exit codes 0/2/3/4/5/6 all in the table
for (const code of ['| 0 |', '| 2 |', '| 3 |', '| 4 |', '| 5 |', '| 6 |']) {
  assert(md.includes(code), `exit code documented: ${code}`);
}
// links to the specs rather than forking them
for (const url of [
  'https://github.com/ozmos343/deploy-budget/blob/main/SPEC.md',
  'https://github.com/ozmos343/deploy-budget/blob/main/INGEST-SPEC.md',
  'https://github.com/ozmos343/specs',
]) {
  assert(md.includes(url), `spec link present: ${url}`);
  assert(html.includes(`href="${url}"`), `spec link renders: ${url}`);
}
// lowercase typography: headings carry no title case
for (const m of md.matchAll(/^#{1,6}\s+(.+)$/gm)) {
  assert.strictEqual(m[1], m[1].toLowerCase(), `heading lowercase: ${m[1]}`);
}

/** Fetch a path from the local smoke server. */
const get = (port, p) => new Promise((resolve, reject) => {
  http.get({ host: '127.0.0.1', port, path: p }, (res) => {
    let body = '';
    res.on('data', (c) => { body += c; });
    res.on('end', () => resolve({ status: res.statusCode, body }));
  }).on('error', reject);
});

(async () => {
  const server = http.createServer(handler);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  try {
    const section = await get(port, `/projects/${SLUG}/`);
    assert.strictEqual(section.status, 200);
    assert(section.body.includes('deployment budget + ingest'));
    assert(section.body.includes(
      `https://wiki.casuconsulto.click/${entry.wiki_slug}/`),
      'wiki cross-link href rendered');
    assert(section.body.includes(
      'href="https://github.com/ozmos343/deploy-budget"'),
      'repo links to github');
    assert(!section.body.includes('documentation pass pending'),
      'documented, not a placeholder');

    const txt = await get(port, `/projects/${SLUG}/?format=txt`);
    assert.strictEqual(txt.status, 200);
    assert(txt.body.includes('shadow mode'), 'txt twin carries prose');

    const json = await get(port, `/projects/${SLUG}/?format=json`);
    assert.strictEqual(json.status, 200);
    const parsed = JSON.parse(json.body);
    assert.strictEqual(parsed.project.slug, SLUG);
    assert(parsed.proseMarkdown.includes('three channels'),
      'json twin carries prose');

    const home = await get(port, '/');
    assert.strictEqual(home.status, 200);
    assert(home.body.includes(`/projects/${SLUG}/`),
      'index lists the section');
  } finally {
    server.close();
  }
  console.log('test-deployment-budget: all assertions passed');
})().catch((err) => { console.error(err); process.exit(1); });
