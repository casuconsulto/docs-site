/**
 * @module router
 * /api/router — the single serverless function of docs.casuconsulto.click.
 * Every url rewrites here (see vercel.json) with ?path=<original path>,
 * the same one-function router pattern the projects hub bouncer uses:
 * handlers live beside this file as underscore-prefixed modules (vercel
 * makes no functions out of _-prefixed files) and this file dispatches to
 * them. Tomorrow's ssr kit absorbs this as one more route table; the
 * public urls never change.
 *
 * Routes (all server-rendered, full content on arrival):
 *   /                              manual index, manifest-driven
 *   /projects/<slug>/              project section (prose + endpoints)
 *   /projects/<slug>/prose/<file>  one manual from a prose directory
 *   /projects/<slug>/code/         generated code reference
 * docs face (mode=docs):  /  /projects/<slug>/[/prose/<file>|/code/]
 *   /wiki/* is a signpost to the wiki face, deep links preserved.
 * wiki face (mode=wiki):  /  /<branch>/  /entry/<id>/
 *   the living wiki — personal documentation, vibes division.
 *   /api/manifest.json             projects manifest (dumb-client door)
 *   /api/projects/<slug>.json      one project
 *   /api/generated/<slug>.json     generated code docs, raw
 *   /api/wiki.json                 wiki index
 *   /api/wiki/entry/<id>.json      one wiki entry
 * Any html page also answers ?format=json and ?format=txt.
 *
 * The requires below are STATIC on purpose: vercel's bundler only
 * includes files it can see in literal require() calls.
 */

'use strict';

const { layout, send, queryOf, esc } = require('./_lib');
const { homePage } = require('./_home');
const { projectPage, codePage } = require('./_project');
const { wikiHomePage, wikiBranchPage, wikiEntryPage, wikiSignpostPage } = require('./_wiki');
const store = require('./_store');
const { dataPayload } = require('./_data');

/**
 * Resolve a url path to a page object via the handler modules.
 * @param {Array<string>} parts - decoded path segments, no empties.
 * @returns {object|null} page {title, description, path, bodyHtml, text, json}.
 */
const resolvePage = (parts) => {
  const cfg = store.siteConfig();
  if (cfg.mode === 'wiki') {
    if (parts.length === 0) return wikiHomePage();
    if (parts[0] === 'entry' && parts[1]) return wikiEntryPage(parts[1]);
    if (parts.length === 1) return wikiBranchPage(parts[0]);
    return null;
  }
  if (parts.length === 0) return homePage();
  if (parts[0] === 'projects' && parts[1]) {
    if (parts[2] === 'code') return codePage(parts[1]);
    if (parts[2] === 'prose' && parts[3]) return projectPage(parts[1], parts[3]);
    if (parts.length === 2) return projectPage(parts[1]);
    return null;
  }
  if (parts[0] === 'wiki') return wikiSignpostPage(parts.slice(1));
  return null;
};

/**
 * The 404 page — still a real page with json/txt twins, still glitch.
 * @param {string} path - the path that missed.
 * @returns {object} page object with status 404.
 */
const notFoundPage = (path) => ({
  title: 'not in the manual',
  description: 'no such page in the operators manual.',
  path,
  status: 404,
  bodyHtml: `<p class="kicker">404</p><h1>not in the manual</h1>
<p><code>${esc(path)}</code> isn't a section yet. the manual grows by
manifest entry — <a href="/">back to the index</a>, or read
<a href="/api/manifest.json">the manifest</a> to see what exists.</p>`,
  text: `404 not in the manual: ${path}\nindex: /  manifest: /api/manifest.json`,
  json: { error: 'not found', path },
});

/**
 * The function entry point. Reads ?path= from the rewrite (falling back
 * to the raw url path for local runs), dispatches to a handler, and
 * renders html, json or txt per ?format=. Read-only: non-GET/HEAD
 * methods get a 405, since the manual takes no writes over http.
 * @param {object} req - vercel/node request.
 * @param {object} res - vercel/node response.
 * @returns {void}
 */
const handler = (req, res) => {
  if (req.method && !['GET', 'HEAD'].includes(req.method)) {
    return send(res, 405, 'text/plain; charset=utf-8', 'the manual is read-only over http\n');
  }
  const query = queryOf(req);
  const rawPath = typeof query.path === 'string'
    ? query.path
    : String(req.url || '/').split('?')[0];
  const path = '/' + rawPath.split('/').filter(Boolean).join('/');
  const parts = path.split('/').filter(Boolean).map((s) => {
    try { return decodeURIComponent(s); } catch { return s; }
  });

  if (parts[0] === 'api') {
    const payload = dataPayload(parts.slice(1));
    if (!payload) {
      return send(res, 404, 'application/json; charset=utf-8',
        JSON.stringify({ error: 'unknown api route', path }) + '\n');
    }
    return send(res, 200, 'application/json; charset=utf-8',
      JSON.stringify(payload, null, 1) + '\n');
  }

  const page = resolvePage(parts) || notFoundPage(path);
  page.cfg = store.siteConfig();
  const status = page.status || 200;
  if (query.format === 'json') {
    return send(res, status, 'application/json; charset=utf-8',
      JSON.stringify(page.json, null, 1) + '\n');
  }
  if (query.format === 'txt') {
    return send(res, status, 'text/plain; charset=utf-8', page.text + '\n');
  }
  return send(res, status, 'text/html; charset=utf-8', layout(page));
};

module.exports = handler;
