/**
 * @module _store
 * The data layer of the operators manual: the projects manifest, the
 * migrated living-wiki dataset, the generated code-docs JSON, and the
 * prose files. JSON is required statically (literal paths only) so
 * vercel's bundler ships it inside the function; prose markdown is read
 * from content/ via fs, which vercel.json pulls in with includeFiles.
 *
 * This module is the seam the database-backed future swaps: handlers ask
 * the store for projects/entries/docs and never touch the filesystem or
 * the raw JSON shapes themselves.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const manifest = require('../manifest.json');
const wiki = require('../content/wiki.json');

// Static requires, one per generated project — a dynamic require would
// look fine locally and ship an empty bundle (the hub router learned this
// the hard way, Dec 9 2026). Add a line here when a project gains
// generated docs, alongside its manifest entry.
const GENERATED = {
  'gigglebitch-core': require('../content/generated/gigglebitch-core.json'),
  'docs-site': require('../content/generated/docs-site.json'),
};

const CONTENT_ROOT = path.join(__dirname, '..', 'content');

/**
 * All projects declared in the manifest, in manifest order.
 * @returns {Array<object>} project entries.
 */
const projects = () => manifest.projects;

/**
 * Look up one project by slug.
 * @param {string} slug - manifest slug, e.g. "tcpbot".
 * @returns {object|null} the project entry, or null if undeclared.
 */
const projectBySlug = (slug) =>
  manifest.projects.find((p) => p.slug === slug) || null;

/**
 * The site block of the manifest (name, title, description, base url).
 * @returns {object} site metadata.
 */
const site = () => manifest.site;

/**
 * Generated code documentation for a project, if the extractor has run.
 * @param {string} slug - project slug.
 * @returns {object|null} the generated-docs document, or null.
 */
const generatedDocs = (slug) => GENERATED[slug] || null;

/**
 * Read a prose file declared in the manifest. A prose path ending in "/"
 * is a directory of markdown manuals (tcpbot's model section): the index
 * file renders as the section front page and siblings are listed.
 * @param {object} project - manifest project entry.
 * @param {string} [file] - specific file inside a prose directory.
 * @returns {{markdown: string, files: Array<string>}|null} prose payload,
 *   or null when the project has no prose yet (documentation pending).
 */
const proseFor = (project, file) => {
  if (!project.prose) return null;
  const rel = project.prose.replace(/^content\//, '');
  try {
    if (rel.endsWith('/')) {
      const dir = path.join(CONTENT_ROOT, rel);
      const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
      const wanted = file && files.includes(file) ? file : (project.proseIndex || files[0]);
      return { markdown: fs.readFileSync(path.join(dir, wanted), 'utf8'), files, file: wanted };
    }
    return { markdown: fs.readFileSync(path.join(CONTENT_ROOT, rel), 'utf8'), files: [], file: null };
  } catch (err) {
    return { markdown: `prose declared at \`${project.prose}\` but unreadable: ${err.message}`, files: [], file: null };
  }
};

/**
 * The migrated living-wiki dataset (branches with full entry bodies).
 * @returns {object} wiki document as written by tools/migrate_wiki.py.
 */
const wikiData = () => wiki;

/**
 * Look up a wiki branch by its url slug.
 * @param {string} slug - branch slug, e.g. "agent-projects".
 * @returns {object|null} branch with entries, or null.
 */
const wikiBranch = (slug) => wiki.branches.find((b) => b.slug === slug) || null;

/**
 * Look up one wiki entry by id across all branches.
 * @param {string} id - entry id from the explorer dataset.
 * @returns {{branch: object, entry: object}|null} entry plus its branch.
 */
const wikiEntry = (id) => {
  for (const branch of wiki.branches) {
    const entry = branch.entries.find((e) => e.id === id);
    if (entry) return { branch, entry };
  }
  return null;
};

module.exports = {
  manifest, site, projects, projectBySlug, generatedDocs, proseFor,
  wikiData, wikiBranch, wikiEntry,
};
