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
const siteFile = require('../site.json');

/**
 * The two sites of the one system (oz, Dec 11 2026): docs is the
 * technical/operational manual, wiki is the personal, vibes-oriented
 * documentation of oz's life. Same repo, same router, same data layer —
 * the deployment's mode (site.json, SITE_MODE env wins) decides which
 * face renders. Cross-links between the faces come from each manifest
 * entry's wiki_slug / docs_slug and render both ways.
 */
const SITE_CONFIGS = {
  docs: {
    mode: 'docs', name: 'docs.casuconsulto.click',
    baseUrl: 'https://docs.casuconsulto.click',
    otherBaseUrl: 'https://wiki.casuconsulto.click',
    otherName: 'wiki.casuconsulto.click',
    ogImage: '/assets/og-image.png', icon: '/assets/apple-touch-icon.png',
    manifest: '/assets/manifest.webmanifest',
    ogAlt: 'docs.casuconsulto.click — operators manual, glitch halftone in neon green pink and cyan on black',
    tagline: 'the operators manual',
  },
  wiki: {
    mode: 'wiki', name: 'wiki.casuconsulto.click',
    baseUrl: 'https://wiki.casuconsulto.click',
    otherBaseUrl: 'https://docs.casuconsulto.click',
    otherName: 'docs.casuconsulto.click',
    ogImage: '/assets/og-wiki.png', icon: '/assets/apple-touch-icon-wiki.png',
    manifest: '/assets/manifest-wiki.webmanifest',
    ogAlt: 'wiki.casuconsulto.click — the living wiki, glitch halftone in neon green pink and cyan on black',
    tagline: 'the living wiki',
  },
};

/**
 * Which site this deployment serves, with its full config.
 * @returns {object} the active site config (docs unless mode says wiki).
 */
const siteConfig = () => {
  const mode = process.env.SITE_MODE || siteFile.mode;
  return SITE_CONFIGS[mode] || SITE_CONFIGS.docs;
};

/**
 * Projects whose wiki counterpart is a given branch — the reverse
 * cross-link, rendered on wiki branch pages ("the operational version
 * of this lives over on docs").
 * @param {string} branchSlug - wiki branch slug.
 * @returns {Array<object>} manifest projects pointing at that branch.
 */
const projectsForWikiBranch = (branchSlug) =>
  manifest.projects.filter((p) => p.wiki_slug === branchSlug);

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
 * @returns {{markdown: string, files: Array<string>,
 *   titles: Object<string,string>}|null} prose payload (titles maps each
 *   sibling file to its h1, so nav labels track chapter titles, not
 *   filenames), or null when the project has no prose yet.
 */
const proseFor = (project, file) => {
  if (!project.prose) return null;
  const rel = project.prose.replace(/^content\//, '');
  try {
    if (rel.endsWith('/')) {
      const dir = path.join(CONTENT_ROOT, rel);
      const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
      const wanted = file && files.includes(file) ? file : (project.proseIndex || files[0]);
      const titles = {};
      for (const f of files) {
        const head = fs.readFileSync(path.join(dir, f), 'utf8').slice(0, 512);
        const h1 = head.match(/^#\s+(.+)$/m);
        if (h1) titles[f] = h1[1].trim();
      }
      return { markdown: fs.readFileSync(path.join(dir, wanted), 'utf8'), files, titles, file: wanted };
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
  manifest, site, siteConfig, projects, projectBySlug, generatedDocs,
  proseFor, wikiData, wikiBranch, wikiEntry, projectsForWikiBranch,
};
