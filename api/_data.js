/**
 * @module _data
 * The machine-readable surfaces: /api/manifest.json (the front door for
 * dumb clients and tomorrow's dashboard sections), per-project json,
 * generated-docs json, and the wiki index/entry json. These are the
 * endpoints page source links to via rel=alternate — data accessible
 * without executing any javascript, per the dumb-client requirement.
 */

'use strict';

const store = require('./_store');

/**
 * Resolve an /api/* path to a JSON payload.
 * Routes: manifest.json, projects/<slug>.json, generated/<slug>.json,
 * wiki.json (index), wiki/entry/<id>.json.
 * @param {Array<string>} parts - url path segments after "api".
 * @returns {object|null} payload to serialize, or null for unknown routes.
 */
const dataPayload = (parts) => {
  const [head, arg] = parts;
  if (head === 'manifest.json') return store.manifest;
  if (head === 'projects' && arg) {
    const slug = arg.replace(/\.json$/, '');
    const project = store.projectBySlug(slug);
    return project ? { project, generated: (store.generatedDocs(slug) || {}).stats || null } : null;
  }
  if (head === 'generated' && arg) {
    return store.generatedDocs(arg.replace(/\.json$/, ''));
  }
  if (head === 'wiki.json') {
    const wiki = store.wikiData();
    return {
      generated: wiki.generated, source: wiki.source, stats: wiki.stats,
      branches: wiki.branches.map((b) => ({
        name: b.name, slug: b.slug, path: b.path, count: b.count,
        entries: b.entries.map((e) => ({ id: e.id, title: e.title, path: e.path, modified: e.modified })),
      })),
    };
  }
  if (head === 'wiki' && parts[1] === 'entry' && parts[2]) {
    const found = store.wikiEntry(parts[2].replace(/\.json$/, ''));
    return found ? { branch: found.branch.name, entry: found.entry } : null;
  }
  return null;
};

module.exports = { dataPayload };
