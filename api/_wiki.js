/**
 * @module _wiki
 * The living wiki face of the system — wiki.casuconsulto.click, the
 * personal, vibes-oriented documentation of oz's life (the docs face is
 * the operational one; same repo, same router, mode decides). Branch
 * index, per-branch listings and full entry pages, server-rendered from
 * the migrated explorer dataset (content/wiki.json, a copy — originals
 * untouched). Branch pages cross-link their operational counterparts on
 * docs via the manifest's wiki_slug fields, and the docs face answers
 * /wiki/* with a signpost page pointing here, deep links preserved.
 */

'use strict';

const { esc, renderMarkdown, markdownToText } = require('./_lib');
const store = require('./_store');

/**
 * The "operational counterpart" cross-link block for a branch: projects
 * whose manifest wiki_slug points here get linked back to docs.
 * @param {string} branchSlug - wiki branch slug.
 * @returns {string} html, or '' when no project points at this branch.
 */
const docsCounterpartHtml = (branchSlug) => {
  const projects = store.projectsForWikiBranch(branchSlug);
  if (!projects.length) return '';
  const cfg = store.siteConfig();
  const items = projects.map((p) =>
    `<li><a href="${cfg.otherBaseUrl}/projects/${esc(p.docs_slug || p.slug)}/">${esc(p.name)}</a> — the operational version, over on docs</li>`).join('');
  return `<aside class="notice"><p class="kicker">meanwhile, in the engine room</p><ul>${items}</ul></aside>`;
};

/**
 * Build the wiki home page: what this place is (in the house voice —
 * seriously silly, maximally authentic), the branch index, and an honest
 * account of the migration extent.
 * @returns {object} page object.
 */
const wikiHomePage = () => {
  const wiki = store.wikiData();
  const readable = wiki.branches.reduce((n, b) => n + b.entries.length, 0);
  const cards = wiki.branches.map((b) => `<article class="card" data-search="${esc(b.name.toLowerCase())}">
<h3><a href="/${esc(b.slug)}/">${esc(b.name)}</a></h3>
<p>${b.entries.length} readable entries${b.count > b.entries.length ? ` of ${esc(b.count)} in the branch` : ''}.</p>
<p class="small"><code>${esc(b.path)}</code></p>
</article>`).join('\n');
  const bodyHtml = `<p class="kicker">personal documentation, vibes division</p>
<h1>the living wiki</h1>
<p class="lede">this is the part of the manual that is not a manual. docs
is where the ecosystem explains how it runs; this is where oz explains
oz — motifs, night packets, hypotheses, the whole beautiful mess of a
life being documented while it's still being lived. no runbooks here.
runbooks are next door, wearing a tie.</p>
<p>${wiki.branches.length} branches, ${readable} entries with full text,
migrated from the living-wiki explorer (dataset generated
${esc(wiki.generated || 'unknown')}, source: ${esc(wiki.source || 'the living wiki')}).
the wiki all grown up, moved into its own house, still leaving dishes in
the sink.</p>
<p class="small">migration honesty: every entry whose body the explorer
dataset carries (${readable}) is here in full. the explorer also holds
${esc((wiki.stats && wiki.stats.readable) || '?')} static entry pages and
${esc((wiki.stats && wiki.stats.plates) || '?')} plates (images) that did
not migrate in this pass — originals untouched. machine-readable index:
<a href="/api/wiki.json">/api/wiki.json</a>. operational counterpart:
<a href="https://docs.casuconsulto.click/">docs.casuconsulto.click</a>.</p>
<label class="search">filter branches
<input id="section-search" type="search" placeholder="motifs, journal, identity…" autocomplete="section-search">
</label>
<div class="cards">
${cards}
</div>`;
  const text = ['the living wiki — wiki.casuconsulto.click', '',
    ...wiki.branches.map((b) => `- ${b.name} (/${b.slug}/) ${b.entries.length} entries`)].join('\n');
  return {
    title: 'the living wiki',
    description: 'the living wiki — personal, vibes-oriented documentation of oz\'s life. motifs, night packets, hypotheses, the beautiful mess.',
    path: '/', bodyHtml, text,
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
<h3><a href="/entry/${esc(e.id)}/">${esc(e.title)}</a></h3>
<p>${esc(e.excerpt.slice(0, 220))}</p>
<p class="small">${esc(e.path)}${e.modified ? ' · ' + esc(e.modified) : ''}</p>
</article>`).join('\n');
  const bodyHtml = `<p class="kicker"><a href="/">the living wiki</a></p>
<h1>${esc(branch.name)}</h1>
<p class="lede">${branch.entries.length} readable entries${branch.count > branch.entries.length ? ` of ${esc(branch.count)} in the branch — the rest still live only in the explorer's static pages, they'll move in when they move in` : ''}.</p>
${docsCounterpartHtml(slug)}
<label class="search">filter entries
<input id="section-search" type="search" placeholder="filter…" autocomplete="section-search">
</label>
<div class="cards">
${items || '<p>no readable entries migrated for this branch yet. the branch exists, the words are just still in transit.</p>'}
</div>`;
  const text = [`${branch.name} — /${slug}/`, '',
    ...branch.entries.map((e) => `- ${e.title} (/entry/${e.id}/)`)].join('\n');
  return {
    title: `${branch.name} — the living wiki`,
    description: `living wiki branch: ${branch.name}, ${branch.entries.length} entries.`,
    path: `/${slug}/`, bodyHtml, text,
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
  const bodyHtml = `<p class="kicker"><a href="/">the living wiki</a> / <a href="/${esc(branch.slug)}/">${esc(branch.name)}</a></p>
<h1>${esc(entry.title)}</h1>
<p class="small"><code>${esc(entry.path)}</code>${entry.modified ? ' · modified ' + esc(entry.modified) : ''}${entry.truncated ? ' · body truncated in source dataset' : ''}</p>
<section class="prose">${renderMarkdown(entry.body)}</section>
${docsCounterpartHtml(branch.slug)}`;
  return {
    title: `${entry.title} — the living wiki`,
    description: entry.excerpt.slice(0, 200),
    path: `/entry/${id}/`, bodyHtml,
    text: `${entry.title}\n${entry.path}\n\n${markdownToText(entry.body)}`,
    json: { branch: branch.name, entry },
  };
};

/**
 * The docs-face signpost for /wiki/*: the wiki moved to its own house,
 * deep links translate (/wiki/entry/<id> -> wiki /entry/<id>,
 * /wiki/<branch> -> wiki /<branch>).
 * @param {Array<string>} parts - path segments after "wiki".
 * @returns {object} page object.
 */
const wikiSignpostPage = (parts) => {
  const target = 'https://wiki.casuconsulto.click/' + parts.join('/') + (parts.length ? '/' : '');
  return {
    title: 'the wiki moved out',
    description: 'the living wiki lives at wiki.casuconsulto.click now — personal documentation, vibes division.',
    path: '/wiki/' + parts.join('/'),
    bodyHtml: `<p class="kicker">two sites, one system</p>
<h1>the wiki moved out</h1>
<p class="lede">docs is the operational manual — how the ecosystem runs.
the living wiki is the personal documentation — how oz runs, roughly,
on a good day. it has its own house now:</p>
<p><a href="${esc(target)}">${esc(target)}</a></p>
<p>same repo, same router, same data underneath. the two faces
cross-link: project sections here point at their wiki counterparts,
wiki branches point back at their operational versions. family, just
not roommates anymore.</p>`,
    text: `the living wiki lives at ${target}`,
    json: { moved: target },
  };
};

module.exports = { wikiHomePage, wikiBranchPage, wikiEntryPage, wikiSignpostPage };
