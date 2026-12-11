/**
 * @module _wiki
 * The living wiki section: branch index, per-branch entry listings, and
 * full entry pages, server-rendered from the migrated explorer dataset
 * (content/wiki.json, a copy — the explorer originals are untouched).
 * Entries render their markdown bodies; the json twin of every page is
 * the dumb-client route into the same content.
 */

'use strict';

const { esc, renderMarkdown, markdownToText } = require('./_lib');
const store = require('./_store');

/**
 * Build the wiki branch index page, including an honest account of what
 * the migration carried and what stayed behind in the explorer.
 * @returns {object} page object.
 */
const wikiIndexPage = () => {
  const wiki = store.wikiData();
  const readable = wiki.branches.reduce((n, b) => n + b.entries.length, 0);
  const cards = wiki.branches.map((b) => `<article class="card" data-search="${esc(b.name.toLowerCase())}">
<h3><a href="/wiki/${esc(b.slug)}/">${esc(b.name)}</a></h3>
<p>${b.entries.length} readable entries migrated${b.count > b.entries.length ? ` of ${esc(b.count)} in the branch` : ''}.</p>
<p class="small"><code>${esc(b.path)}</code></p>
</article>`).join('\n');
  const bodyHtml = `<p class="kicker"><a href="/">manual</a> / living wiki</p>
<h1>the living wiki</h1>
<p class="lede">the living wiki, all grown up and living inside the manual.
${wiki.branches.length} branches, ${readable} entries with full text,
migrated ${esc(wiki.generated || '')} from ${esc(wiki.source || 'the living wiki')}.</p>
<p class="small">migration extent: every entry whose body the explorer
dataset carries (${readable}) is here in full. the explorer also holds
${esc((wiki.stats && wiki.stats.readable) || '?')} static entry pages and
${esc((wiki.stats && wiki.stats.plates) || '?')} plates (images) that did
not migrate in this pass; the originals are untouched at
wiki.casuconsulto.click. machine-readable index:
<a href="/api/wiki.json">/api/wiki.json</a>.</p>
<label class="search">filter branches
<input id="section-search" type="search" placeholder="motifs, journal, identity…" autocomplete="section-search">
</label>
<div class="cards">
${cards}
</div>`;
  const text = ['the living wiki — /wiki/', '',
    ...wiki.branches.map((b) => `- ${b.name} (/wiki/${b.slug}/) ${b.entries.length} entries`)].join('\n');
  return {
    title: 'living wiki',
    description: 'the living wiki inside the operators manual — branches and entries, server-rendered.',
    path: '/wiki/', bodyHtml, text,
    json: { branches: wiki.branches.map((b) => ({ name: b.name, slug: b.slug, path: b.path, count: b.count, migrated: b.entries.length })) },
  };
};

/**
 * Build one branch's entry listing.
 * @param {string} slug - branch slug from the url.
 * @returns {object|null} page object, or null for an unknown branch.
 */
const wikiBranchPage = (slug) => {
  const branch = store.wikiBranch(slug);
  if (!branch) return null;
  const items = branch.entries.map((e) => `<article class="card" data-search="${esc((e.title + ' ' + e.excerpt).toLowerCase().slice(0, 300))}">
<h3><a href="/wiki/entry/${esc(e.id)}/">${esc(e.title)}</a></h3>
<p>${esc(e.excerpt.slice(0, 220))}</p>
<p class="small">${esc(e.path)}${e.modified ? ' · ' + esc(e.modified) : ''}</p>
</article>`).join('\n');
  const bodyHtml = `<p class="kicker"><a href="/">manual</a> / <a href="/wiki/">living wiki</a></p>
<h1>${esc(branch.name)}</h1>
<p class="lede">${branch.entries.length} readable entries migrated${branch.count > branch.entries.length ? ` of ${esc(branch.count)} in the branch — the rest live only in the explorer dataset's static pages` : ''}.</p>
<label class="search">filter entries
<input id="section-search" type="search" placeholder="filter…" autocomplete="section-search">
</label>
<div class="cards">
${items || '<p>no readable entries migrated for this branch yet.</p>'}
</div>`;
  const text = [`${branch.name} — /wiki/${slug}/`, '',
    ...branch.entries.map((e) => `- ${e.title} (/wiki/entry/${e.id}/)`)].join('\n');
  return {
    title: `${branch.name} — living wiki`,
    description: `living wiki branch: ${branch.name}, ${branch.entries.length} entries.`,
    path: `/wiki/${slug}/`, bodyHtml, text,
    json: { branch: { name: branch.name, slug: branch.slug, path: branch.path, count: branch.count },
      entries: branch.entries.map((e) => ({ id: e.id, title: e.title, path: e.path, modified: e.modified })) },
  };
};

/**
 * Build one entry's full-text page.
 * @param {string} id - entry id from the url.
 * @returns {object|null} page object, or null for an unknown id.
 */
const wikiEntryPage = (id) => {
  const found = store.wikiEntry(id);
  if (!found) return null;
  const { branch, entry } = found;
  const bodyHtml = `<p class="kicker"><a href="/">manual</a> / <a href="/wiki/">living wiki</a> / <a href="/wiki/${esc(branch.slug)}/">${esc(branch.name)}</a></p>
<h1>${esc(entry.title)}</h1>
<p class="small"><code>${esc(entry.path)}</code>${entry.modified ? ' · modified ' + esc(entry.modified) : ''}${entry.truncated ? ' · body truncated in source dataset' : ''}</p>
<section class="prose">${renderMarkdown(entry.body)}</section>`;
  return {
    title: `${entry.title} — living wiki`,
    description: entry.excerpt.slice(0, 200),
    path: `/wiki/entry/${id}/`, bodyHtml,
    text: `${entry.title}\n${entry.path}\n\n${markdownToText(entry.body)}`,
    json: { branch: branch.name, entry },
  };
};

module.exports = { wikiIndexPage, wikiBranchPage, wikiEntryPage };
