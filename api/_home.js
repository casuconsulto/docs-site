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
<p>here's the deal: oz builds an unreasonable number of systems, and
every one of them eventually needs explaining to somebody — future oz,
a collaborator, an agent waking up cold at 3am. this is where the
explaining lives, so nobody has to reverse-engineer a deploy script
from vibes and git blame. mechanism chapters written once, per-project
reference generated from manifests and docstrings so it can't rot,
prose hand-written in the house voice: seriously silly, because the
serious stuff goes down easier that way and because boring
documentation is documentation nobody reads, which is just a diary
with extra steps.</p>
<p>two sites, one system: this face (docs) is the operational story —
how the ecosystem runs. the personal story — motifs, night packets,
how oz runs — lives next door at
<a href="https://wiki.casuconsulto.click/">wiki.casuconsulto.click</a>.
sections cross-link both ways. family, not roommates.</p>
<label class="search">filter sections
<input id="section-search" type="search" placeholder="gigglebitch, irc, wake…" autocomplete="section-search">
</label>
<h2>projects</h2>
<div class="cards" id="project-cards">
${documented.map(projectCard).join('\n')}
</div>
<h2>documentation pass pending</h2>
<p>declared in the manifest, awaiting their documentation pass. the
placeholder is honest: here's what it is, here's where it lives, the
manual just hasn't gotten to it yet. a to-do list you can browse.</p>
<div class="cards">
${pending.map(projectCard).join('\n')}
</div>
<h2>the other house</h2>
<article class="card" data-search="living wiki entries branches journal motifs identity personal vibes">
<h3><a href="https://wiki.casuconsulto.click/">the living wiki ↗</a></h3>
<p>${wiki.branches.length} branches, ${readable} readable entries of
personal documentation — the vibes division. if docs is the engine
room, the wiki is the captain's log, except the captain keeps
rewriting the log while the ship is moving and occasionally documents
the documenting.</p>
<p class="badges"><a class="badge live" href="https://wiki.casuconsulto.click/">browse ↗</a>
<a class="badge" href="/api/wiki.json">wiki index json</a></p>
</article>
<p class="small">machine-readable front door: <a href="/api/manifest.json">/api/manifest.json</a>.
every page on this site answers <code>?format=json</code> and <code>?format=txt</code>,
because dumb clients are clients too.</p>`;
  const text = [
    'the operators manual — docs.casuconsulto.click',
    store.site().description, '',
    'projects:',
    ...all.map((p) => `- ${p.name} (/projects/${p.slug}/) [${p.status}] ${p.description}`),
    '', `living wiki: /wiki/ — ${wiki.branches.length} branches, ${readable} readable entries`,
    'manifest: /api/manifest.json',
  ].join('\n');
  return {
    title: 'the operators manual', description: store.site().description,
    path: '/', bodyHtml, text,
    json: { site: store.site(), projects: all, wiki: { branches: wiki.branches.length, readableEntries: readable } },
  };
};

module.exports = { homePage };
