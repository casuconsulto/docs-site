/**
 * Handbook section tests: the how-i-talk-to-the-machine manifest entry,
 * its prose directory, markdown rendering (no literal link syntax leaks),
 * internal link integrity, index completeness, and a local router smoke
 * test (section + chapter + txt/json twins) on an ephemeral port.
 * Plain node, no dependencies: `node tests/test-handbook.js`.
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

const SLUG = 'how-i-talk-to-the-machine';
const entry = manifest.projects.find((p) => p.slug === SLUG);
assert(entry, 'manifest entry exists');
assert.strictEqual(entry.status, 'documented');
assert.strictEqual(entry.wiki_slug, 'methods');
assert.strictEqual(entry.docs_slug, SLUG);
assert.strictEqual(entry.prose, `content/prose/${SLUG}/`);
assert.strictEqual(entry.proseIndex, 'README.md');

const dir = path.join(root, entry.prose);
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
assert(files.includes('README.md'), 'index exists');
const chapters = files.filter((f) => f !== 'README.md');
assert.strictEqual(chapters.length, 17, '17 chapters');
chapters.forEach((f, i) => {
  assert(f.startsWith(String(i + 1).padStart(2, '0') + '-'),
    `chapter ${i + 1} numbered for sort order: ${f}`);
});

const slugs = new Set(manifest.projects.map((p) => p.slug));
const wiki = require(path.join(root, 'content', 'wiki.json'));
const branches = new Set(wiki.branches.map((b) => b.slug));
assert(branches.has(entry.wiki_slug), 'wiki cross-link branch exists');

let linkCount = 0;
for (const f of files) {
  const md = fs.readFileSync(path.join(dir, f), 'utf8');
  const html = renderMarkdown(md);
  assert(!html.includes(']('), `${f}: no literal markdown link syntax leaks`);
  assert(!/\*\*[^*]+\*\*/.test(html), `${f}: no literal bold syntax leaks`);
  for (const m of md.matchAll(/\]\(([^)\s]+)\)/g)) {
    linkCount += 1;
    const url = m[1];
    const chapter = url.match(new RegExp(`^/projects/${SLUG}/prose/([^/]+\\.md)(#.*)?$`));
    const section = url.match(/^\/projects\/([^/]+)\/$/);
    const wikiLink = url.match(/^https:\/\/wiki\.casuconsulto\.click\/([^/]+)\/$/);
    if (chapter) {
      assert(files.includes(chapter[1]), `${f}: chapter link target exists: ${url}`);
      if (chapter[2]) {
        const target = fs.readFileSync(path.join(dir, chapter[1]), 'utf8');
        const heading = chapter[2].slice(1).replace(/^evidence-([0-9]+)-([0-9]+)$/, 'evidence $1.$2');
        assert(target.includes(`### ${heading}`), `${f}: footnote anchor resolves: ${url}`);
      }
    }
    else if (section) assert(slugs.has(section[1]), `${f}: section link is a declared slug: ${url}`);
    else if (wikiLink) assert(branches.has(wikiLink[1]), `${f}: wiki link is a real branch: ${url}`);
    else assert.strictEqual(url, '/', `${f}: unexpected internal link shape: ${url}`);
  }
}
assert(linkCount >= 40, `interlinked: ${linkCount} links checked`);

const index = fs.readFileSync(path.join(dir, 'README.md'), 'utf8');
for (const f of chapters) {
  assert(index.includes(`/projects/${SLUG}/prose/${f}`), `index links ${f}`);
}

// Shadow patterns: every pattern + worked-example chapter (01-13) carries
// a counter-example section; the definition lives in the index only;
// the starter kit carries the compact one-line shadow list.
const SHADOW_DEF = 'looks like the pattern and feels like the work but quietly inverts it';
assert(index.includes(SHADOW_DEF), 'index defines shadow pattern');
for (const f of chapters.slice(0, 13)) {
  const md = fs.readFileSync(path.join(dir, f), 'utf8');
  assert(md.includes('## the shadow pattern'), `${f}: shadow pattern section`);
  assert(/the tell/i.test(md), `${f}: shadow names the tell`);
  assert(/the exit/i.test(md), `${f}: shadow names the exit`);
}
const ch01 = fs.readFileSync(path.join(dir, chapters[0]), 'utf8');
assert(!ch01.includes(SHADOW_DEF), 'chapter 01 uses shadow pattern without re-defining it (README defines it)');
assert(index.includes('not authoritative or canonical'), 'index non-canonical framing');
const fieldNotes = fs.readFileSync(path.join(dir, chapters[14]), 'utf8');
for (const needle of ['one experiment, unproven: tallies', 'explicitly not as a recommendation', 'side chats are rooms', 'quiet when nothing',
  'standing rules live in files', 'connectors and the browser', '-- tacitus',
  'not the correct way', 'works for you']) {
  assert(fieldNotes.includes(needle), `chapter 15 covers: ${needle}`);
}
// Realistic edition (dec 11, 2026 audit): main text is the record,
// aspirational material lives in the appendix as actionable trials.
assert(index.includes('how this manual is layered'), 'index explains the layers');
assert(!index.includes('6.5 out of 10'), 'index carries no audit scores; provenance chapter does');
const appendix = fs.readFileSync(path.join(dir, chapters[15]), 'utf8');
for (const needle of ['aspirational, actionable, unproven', 'who:', 'trial:', 'worked if:', 'cost:',
  'five-part directing grammar', 'staged-autonomy ladder', 'metadata-dump',
  'promotion', 'only one of them is evidence']) {
  assert(appendix.includes(needle), `appendix covers: ${needle}`);
}
for (const f of chapters.slice(0, 11)) {
  const md = fs.readFileSync(path.join(dir, f), 'utf8');
  assert(md.includes('## what actually happens'), `${f}: realistic structure`);
  assert(md.includes('## where oz breaks it'), `${f}: breaks-it section`);
}
// Provenance lives in its own chapter at the end (oz, dec 11 2026):
// main chapters carry no audit scores or provenance labels.
for (const f of chapters.slice(0, 15)) {
  const md = fs.readFileSync(path.join(dir, f), 'utf8');
  assert(!/fit \d+\/10/.test(md), `${f}: no audit fit score in main text`);
  assert(!md.replace(/17-provenance\.md/g, '').toLowerCase().includes('provenance'),
    `${f}: no provenance label in main text (footnote urls excepted)`);
}
const provenance = fs.readFileSync(path.join(dir, chapters[16]), 'utf8');
for (const needle of ['provenance and evidence: where this manual came from', 'how the audit worked',
  '6.5 out of 10', '7.3', 'counterexample', 'where tacitus\'s voice was attributed to oz',
  'where oz\'s voice is verbatim', 'evidence first, manual second']) {
  assert(provenance.includes(needle), `provenance chapter covers: ${needle}`);
}
assert(index.includes('first intended reader is Thomas'), 'index: Thomas is first reader, not only reader');
assert(index.includes('YouTube'), 'index: series derivation noted');
assert(provenance.includes('wider dissemination'), 'provenance: wider dissemination noted');
// evidence lives in chapter 17; prose footnotes it, numbered by chapter
const anchors = [];
for (const f of chapters.slice(0, 16)) {
  const body = fs.readFileSync(path.join(dir, f), 'utf8');
  anchors.push(...[...body.matchAll(/17-provenance\.md#(evidence-[0-9]+-[0-9]+)/g)].map((m) => m[1]));
  assert(!/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec) [0-9]{1,2}\b/i.test(body),
    `${f}: dated evidence belongs in chapter 17, footnoted from prose`);
}
const entries = [...provenance.matchAll(/^### evidence ([0-9]+)\.([0-9]+)/gm)]
  .map((m) => `evidence-${m[1]}-${m[2]}`);
assert(entries.length === new Set(entries).size, 'provenance: evidence entries unique');
assert(JSON.stringify([...new Set(anchors)].sort()) === JSON.stringify([...entries].sort()),
  'every prose footnote has exactly one evidence entry, no orphans');
assert(provenance.includes('provenance and evidence'), 'provenance chapter retitled');
assert(renderMarkdown('claim [[01.2]](/x#evidence-01-2).')
  .includes('<sup class="fn"><a href="/x#evidence-01-2">[01.2]</a></sup>'),
  'evidence footnote renders as superscript marker');
// nav labels are chapter h1 titles, never filename slugs (oz, dec 11 2026)
for (const f of chapters) {
  const h1 = fs.readFileSync(path.join(dir, f), 'utf8').split('\n')[0].replace(/^#\s+/, '').trim();
  assert(index.includes(h1), `index contents title synced with ${f} h1: ${h1}`);
}
const starter = fs.readFileSync(path.join(dir, chapters[13]), 'utf8');
assert(starter.includes('## the shadows, one line each'), 'starter kit shadow list');
assert(starter.includes('dictation:'), 'starter kit dictation phrasing');

/** Fetch a path from the local smoke server. */
const get = (port, p) => new Promise((resolve, reject) => {
  http.get({ host: '127.0.0.1', port, path: p }, (res) => {
    let body = '';
    res.on('data', (c) => { body += c; });
    res.on('end', () => resolve({ status: res.statusCode, type: res.headers['content-type'], body }));
  }).on('error', reject);
});

(async () => {
  const server = http.createServer(handler);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  try {
    const section = await get(port, `/projects/${SLUG}/`);
    assert.strictEqual(section.status, 200);
    assert(section.body.includes('how i talk to the machine'));
    assert(section.body.includes('https://wiki.casuconsulto.click/methods/'),
      'wiki cross-link href rendered');
    assert(section.body.includes('property="og:title"'), 'og tags present');
    // repo listings link to github; no local paths in the manifest
    // (oz, Dec 11 2026: only tacitus has access to the local repo).
    const manifestRaw = fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8');
    assert(!manifestRaw.includes('local:') && !manifestRaw.includes('~/workspace')
      && !manifestRaw.includes('vercel-apps/'), 'no local paths in manifest');
    assert(section.body.includes('href="https://github.com/ozmos343/docs-site"'),
      'handbook repo links to github');
    assert(!section.body.includes('~/workspace'), 'no local path rendered');

    const chapter = await get(port, `/projects/${SLUG}/prose/05-staged-autonomy.md`);
    assert.strictEqual(chapter.status, 200);
    assert(chapter.body.includes('autopsy, not a control'));

    const txt = await get(port, `/projects/${SLUG}/?format=txt`);
    assert.strictEqual(txt.status, 200);
    assert(txt.type.includes('text/plain'));
    assert(txt.body.includes('field manual'));

    const json = await get(port, `/projects/${SLUG}/?format=json`);
    assert.strictEqual(json.status, 200);
    assert.strictEqual(JSON.parse(json.body).project.slug, SLUG);
  } finally {
    server.close();
  }
  
// history test (oz, dec 12 2026): framings the record punctured must not
// return. each was caught by oz or the phrasing audit against the record;
// a hit means the tidy version ate the true one again.
const BANNED_FRAMINGS = [
  'instead of by specification',
  'no facts bank',
  'no voice-sample pile',
  'gate never relaxed',
  'nobody prunes',
  'oz never says what to keep',
  'spec discovered by building',
  'imposed once]',
  'chapters 01 to 15 are the realistic method',
  'two-word verdict',
];
for (const f of ['README.md', ...chapters]) {
  const md = fs.readFileSync(path.join(dir, f), 'utf8');
  for (const banned of BANNED_FRAMINGS) {
    assert(!md.includes(banned), `${f} revives banned framing: ${banned}`);
  }
}

console.log(`test-handbook: ok (${files.length} files, ${linkCount} links, router smoke green)`);
})().catch((err) => { console.error(err); process.exit(1); });
