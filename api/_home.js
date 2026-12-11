/**
 * @module _home
 * The manual's front page: what this is, the manifest-driven project
 * index (documented sections first, documentation-pending placeholders
 * after), and the living-wiki doorway. The search box filters the index
 * client-side as pure enhancement — with js off, the full index is just
 * there, which is the correct failure mode for a manual.
 */

'use strict';

const { esc } = require('./_lib');
const store = require('./_store');

/**
 * Render one project card for the index. Cards carry data-search text so
 * the enhancement script can filter without a second data fetch.
 * @param {object} p - manifest project entry.
 * @returns {string} html for the card.
 */
const projectCard = (p) => {
  const pending = p.status !== 'documented';
  const badges = [
    pending ? '<span class="badge pending">documentation pass pending</span>'
      : '<span class="badge">documented</span>',
    p.generated ? '<span class="badge code">generated code docs</span>' : '',
    p.live ? `<a class="badge live" href="${esc(p.live)}">live ↗</a>` : '',
  ].join(' ');
  return `<article class="card" data-search="${esc((p.name + ' ' + p.description).toLowerCase())}">
<h3><a href="/projects/${esc(p.slug)}/">${esc(p.name)}</a></h3>
<p>${esc(p.description)}</p>
<p class="badges">${badges}</p>
</article>`;
};

/**
 * Build the home page object for the router to wrap.
 * @returns {object} page {title, description, path, bodyHtml, text, json}.
 */
const homePage = () => {
  const all = store.projects();
  const documented = all.filter((p) => p.status === 'documented');
  const pending = all.filter((p) => p.status !== 'documented');
  const wiki = store.wikiData();
  const readable = wiki.branches.reduce((n, b) => n + b.entries.length, 0);
  const bodyHtml = `<p class="kicker">an interactive hitchhiker's guide to oz's life and cognitive/operational ecosystem</p>
<h1>the operators manual</h1>
<p class="lede">${esc(store.site().description)}</p>
<p>mechanism chapters are written once; per-project reference is generated
from manifests and docstrings so it can't rot. prose is hand-written,
code docs are extracted, the wiki is migrated — all of it server-rendered
with json/txt twins for dumb clients.</p>
<label class="search">filter sections
<input id="section-search" type="search" placeholder="gigglebitch, wiki, irc…" autocomplete="section-search">
</label>
<h2>projects</h2>
<div class="cards" id="project-cards">
${documented.map(projectCard).join('\n')}
</div>
<h2>documentation pass pending</h2>
<div class="cards">
${pending.map(projectCard).join('\n')}
</div>
<h2>the living wiki</h2>
<article class="card" data-search="living wiki entries branches journal motifs identity">
<h3><a href="/wiki/">living wiki</a></h3>
<p>${wiki.branches.length} branches, ${readable} readable entries migrated
from the living-wiki explorer (dataset generated ${esc(wiki.generated || 'unknown')},
source: ${esc(wiki.source || 'the living wiki')}). the wiki all grown up,
living inside the manual now.</p>
<p class="badges"><a class="badge live" href="/wiki/">browse ↗</a>
<a class="badge" href="/api/wiki.json">wiki index json</a></p>
</article>
<p class="small">machine-readable front door: <a href="/api/manifest.json">/api/manifest.json</a>.
every page on this site answers <code>?format=json</code> and <code>?format=txt</code>.</p>`;
  const text = [
    'the operators manual — docs.casuconsulto.click',
    store.site().description, '',
    'projects:',
    ...all.map((p) => `- ${p.name} (/projects/${p.slug}/) [${p.status}] ${p.description}`),
    '', `living wiki: /wiki/ — ${wiki.branches.length} branches, ${readable} readable entries`,
    'manifest: /api/manifest.json',
  ].join('\n');
  return {
    title: 'operators manual', description: store.site().description,
    path: '/', bodyHtml, text,
    json: { site: store.site(), projects: all, wiki: { branches: wiki.branches.length, readableEntries: readable } },
  };
};

module.exports = { homePage };
