/**
 * @module _project
 * Per-project sections, rendered entirely from the manifest entry: prose
 * (hand-written markdown, or a directory of manuals for tcpbot), declared
 * endpoints/surfaces, and the generated code reference extracted from
 * docstrings. A project with status "pending" renders its placeholder
 * honestly — what it is, where it lives, and that the documentation pass
 * hasn't reached it yet.
 */

'use strict';

const { esc, renderMarkdown, markdownToText } = require('./_lib');
const store = require('./_store');

/**
 * Render the endpoints/surfaces list declared in the manifest.
 * @param {object} p - manifest project entry.
 * @returns {string} html, or '' when nothing is declared.
 */
const endpointsHtml = (p) => {
  if (!p.endpoints || !p.endpoints.length) return '';
  const items = p.endpoints.map((e) =>
    `<li><a href="${esc(e.url)}">${esc(e.label)}</a> <code>${esc(e.url)}</code></li>`).join('');
  return `<h2>endpoints &amp; surfaces</h2><ul>${items}</ul>`;
};


/**
 * Render a manifest repo field with github links: every owner/repo
 * reference (oz, Dec 11 2026: repo listings link to github, local paths
 * are useless to a public reader) becomes an anchor; trailing notes in
 * parentheses stay as text.
 * @param {string} repo - manifest repo field, e.g. "ozmos343/taskitus (dashboard/)".
 * @returns {string} html.
 */
const repoHtml = (repo) => esc(repo).replace(
  /\b([a-z0-9-]+\/[a-z0-9._-]+)/gi,
  '<a href="https://github.com/$1"><code>$1</code></a>');

/**
 * Render the sibling-manuals nav for a prose directory (tcpbot's model
 * section: index + architecture + plugin development + …). Labels are
 * each file's h1 title from the store, never the filename slug — retitle
 * a chapter and the nav follows (oz, dec 11 2026: nav said
 * 01-directing-not-prompting over a chapter titled riff, verdict, repair).
 * @param {object} p - manifest project entry.
 * @param {object} prose - prose payload from the store.
 * @returns {string} html, or '' for single-file prose.
 */
const proseNavHtml = (p, prose) => {
  if (!prose.files || prose.files.length < 2) return '';
  const items = prose.files.map((f) => {
    const label = (prose.titles && prose.titles[f])
      || f.replace(/\.md$/, '').replace(/_/g, ' ').toLowerCase();
    const href = f === (p.proseIndex || prose.files[0])
      ? `/projects/${p.slug}/` : `/projects/${p.slug}/prose/${f}`;
    const current = f === prose.file ? ' aria-current="page"' : '';
    return `<li><a href="${esc(href)}"${current}>${esc(label)}</a></li>`;
  }).join('');
  return `<nav class="prose-nav"><p class="kicker">manuals in this section</p><ul>${items}</ul></nav>`;
};

/**
 * Build a project section page.
 * @param {string} slug - project slug from the url.
 * @param {string} [proseFile] - specific manual inside a prose directory.
 * @returns {object|null} page object, or null for an unknown slug.
 */
const projectPage = (slug, proseFile) => {
  const p = store.projectBySlug(slug);
  if (!p) return null;
  const prose = store.proseFor(p, proseFile);
  const generated = store.generatedDocs(slug);
  const pending = p.status !== 'documented';
  const meta = [
    p.repo ? `<li>repo: ${repoHtml(p.repo)}</li>` : '',
    p.live ? `<li>live: <a href="${esc(p.live)}">${esc(p.live)}</a></li>` : '',
    p.generated ? `<li>generated docs: <code>${esc(p.generated)}</code> — <a href="/projects/${esc(slug)}/code/">browse</a> · <a href="/api/generated/${esc(slug)}.json">json</a></li>` : '',
  ].join('');
  const bodyHtml = `<p class="kicker"><a href="/">manual</a> / projects</p>
<h1>${esc(p.name)}</h1>
<p class="lede">${esc(p.description)}</p>
${pending ? '<p class="notice">documentation pass pending — this section is a placeholder declaring the project in the manifest. prose and generated code docs land when the pass reaches it.</p>' : ''}
<ul class="meta">${meta}</ul>
${p.wiki_slug ? `<aside class="notice"><p class="kicker">the vibes version</p><p>this section is the operational story. the personal one lives in the <a href="https://wiki.casuconsulto.click/${esc(p.wiki_slug)}/">${esc(p.wiki_slug.replace(/-/g, ' '))}</a> branch of the living wiki.</p></aside>` : ''}
${endpointsHtml(p)}
${prose ? proseNavHtml(p, prose) + '<section class="prose">' + renderMarkdown(prose.markdown) + '</section>' : ''}
${generated ? `<p class="notice">code reference generated from docstrings: ${generated.stats.modules} modules, ${generated.stats.symbols} symbols, ${generated.stats.documented} documented — <a href="/projects/${esc(slug)}/code/">read it</a>.</p>` : ''}`;
  const text = [
    `${p.name} — /projects/${slug}/`, p.description, '',
    prose ? markdownToText(prose.markdown) : '(documentation pass pending)',
  ].join('\n');
  return {
    title: p.name, description: p.description,
    path: proseFile ? `/projects/${slug}/prose/${proseFile}` : `/projects/${slug}/`,
    bodyHtml, text,
    json: { project: p, proseFile: prose ? prose.file : null,
      proseMarkdown: prose ? prose.markdown : null,
      generated: generated ? generated.stats : null },
  };
};

/**
 * Render one module of generated code documentation: module docstring,
 * then each symbol with signature and doc. Undocumented symbols are shown
 * as such — the coverage gap is part of the manual's honesty.
 * @param {object} mod - generated module {path, doc, symbols}.
 * @returns {string} html.
 */
const moduleHtml = (mod) => {
  const symbols = mod.symbols.map((s) => `<div class="symbol">
<h4><code>${esc(s.signature || s.name)}</code> <span class="badge">${esc(s.kind)}</span> <span class="small">line ${esc(s.line)}</span></h4>
${s.doc ? renderMarkdown(s.doc) : '<p class="small undocumented">undocumented — no docstring in source.</p>'}
</div>`).join('\n');
  return `<section class="module"><h3><code>${esc(mod.path)}</code></h3>
${mod.doc ? renderMarkdown(mod.doc) : ''}
${symbols}</section>`;
};

/**
 * Build the generated code-reference page for a project.
 * @param {string} slug - project slug from the url.
 * @returns {object|null} page object, or null when no docs are generated.
 */
const codePage = (slug) => {
  const p = store.projectBySlug(slug);
  const generated = store.generatedDocs(slug);
  if (!p || !generated) return null;
  const bodyHtml = `<p class="kicker"><a href="/">manual</a> / <a href="/projects/${esc(slug)}/">${esc(p.name)}</a> / code</p>
<h1>${esc(p.name)} — code reference</h1>
<p class="lede">generated ${esc(generated.generated)} from docstrings in
<code>${esc(generated.sourceRoot)}</code> by <code>tools/extract_docs.py</code>:
${generated.stats.modules} modules, ${generated.stats.symbols} symbols,
${generated.stats.documented} documented. regenerate, don't hand-edit —
the source is the document.</p>
<p class="small">raw: <a href="/api/generated/${esc(slug)}.json">/api/generated/${esc(slug)}.json</a></p>
${generated.modules.map(moduleHtml).join('\n')}`;
  const text = [
    `${p.name} code reference (generated ${generated.generated})`, '',
    ...generated.modules.flatMap((m) => [
      `## ${m.path}`, m.doc || '',
      ...m.symbols.flatMap((s) => [`### ${s.signature || s.name}`, s.doc || '(undocumented)', '']),
    ]),
  ].join('\n');
  return {
    title: `${p.name} code reference`,
    description: `generated code documentation for ${p.name}, extracted from docstrings.`,
    path: `/projects/${slug}/code/`, bodyHtml, text, json: generated,
  };
};

module.exports = { projectPage, codePage };
