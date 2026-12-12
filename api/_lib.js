/**
 * @module _lib
 * Shared rendering primitives for the operators manual: html escaping, a
 * small markdown renderer, the page layout (head + og set + chrome), and
 * response helpers. Everything here is pure string-in/string-out so the
 * handlers stay declarative: a handler returns a page object, the router
 * wraps it. No framework, no build step — the ssr kit absorbs this file
 * as-is tomorrow.
 */

'use strict';

/**
 * Escape a string for safe interpolation into html text or attributes.
 * Applied to every piece of manifest/prose/wiki content before any markup
 * transform runs, so source text can never inject tags into a page.
 * @param {*} value - anything stringifiable; null/undefined become ''.
 * @returns {string} the escaped text.
 */
const esc = (value) => String(value == null ? '' : value)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/**
 * Render inline markdown (code spans, bold, italic, links, evidence
 * footnotes) on already escaped text. Code spans are stashed first so
 * emphasis markers inside them stay literal. Links only render for
 * http(s), root-relative and fragment urls; anything else degrades to
 * its label text. Evidence footnotes are written [[01.2]](/path#anchor)
 * and render as a superscript bracketed marker linking to the evidence
 * entry — prose carries the claim, the appendix carries the receipts.
 * @param {string} text - escaped inline markdown.
 * @returns {string} html.
 */
const inline = (text) => {
  const stash = [];
  let out = text.replace(/`([^`]+)`/g, (_, code) => {
    stash.push(`<code>${code}</code>`);
    return `\u0000${stash.length - 1}\u0000`;
  });
  out = out
    .replace(/\[\[([0-9]+\.[0-9]+)\]\]\((\/[^)\s]*)\)/g,
      '<sup class="fn"><a href="$2">[$1]</a></sup>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+|\/[^)\s]*|#[^)\s]*)\)/g,
      '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[Number(i)]);
};

/**
 * Render the markdown subset the manual's prose actually uses: headings,
 * fenced code, tables, lists (flat), blockquotes, horizontal rules and
 * paragraphs. Deliberately small — prose is written to this subset, and a
 * full commonmark engine is a dependency the foundation does not need.
 * Unknown constructs render as literal paragraph text, never as raw html.
 * @param {string} md - markdown source.
 * @returns {string} html fragment.
 */
const renderMarkdown = (md) => {
  const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let i = 0;
  const isTableSep = (s) => /^\s*\|?[\s:|-]+\|?\s*$/.test(s) && s.includes('-');
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      const buf = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i])) { buf.push(lines[i]); i += 1; }
      i += 1;
      html.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`);
    } else if (/^#{1,6}\s/.test(line)) {
      const level = line.match(/^#+/)[0].length;
      const text = line.replace(/^#+\s*/, '');
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      html.push(`<h${level} id="${esc(id)}">${inline(esc(text))}</h${level}>`);
      i += 1;
    } else if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      html.push('<hr>'); i += 1;
    } else if (/^\s*\|/.test(line) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const cells = (s) => s.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(line);
      i += 2;
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(cells(lines[i])); i += 1; }
      html.push('<div class="tablewrap"><table><thead><tr>'
        + head.map((c) => `<th>${inline(esc(c))}</th>`).join('')
        + '</tr></thead><tbody>'
        + rows.map((r) => '<tr>' + r.map((c) => `<td>${inline(esc(c))}</td>`).join('') + '</tr>').join('')
        + '</tbody></table></div>');
    } else if (/^\s*([-*+]|\d+[.)])\s+/.test(line)) {
      const ordered = /^\s*\d/.test(line);
      const items = [];
      while (i < lines.length && /^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*+]|\d+[.)])\s+/, ''));
        i += 1;
      }
      const tag = ordered ? 'ol' : 'ul';
      html.push(`<${tag}>` + items.map((t) => `<li>${inline(esc(t))}</li>`).join('') + `</${tag}>`);
    } else if (/^\s*>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*>\s?/, '')); i += 1;
      }
      html.push(`<blockquote>${inline(esc(buf.join(' ')))}</blockquote>`);
    } else if (!line.trim()) {
      i += 1;
    } else {
      const buf = [line.trim()];
      i += 1;
      while (i < lines.length && lines[i].trim()
        && !/^(#{1,6}\s|```|\s*([-*+]|\d+[.)])\s+|\s*>|\s*\|)/.test(lines[i])) {
        buf.push(lines[i].trim()); i += 1;
      }
      html.push(`<p>${inline(esc(buf.join(' ')))}</p>`);
    }
  }
  return html.join('\n');
};

/**
 * Strip markdown down to plain text for the .txt twin of a page. Keeps the
 * words and the structure cues (heading markers, list bullets, code fences)
 * so a no-js / terminal client loses nothing but styling.
 * @param {string} md - markdown source.
 * @returns {string} plain text.
 */
const markdownToText = (md) => String(md || '')
  .replace(/\[\[([0-9]+\.[0-9]+)\]\]\(([^)]+)\)/g, '[$1] ($2)')
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
  .replace(/\*\*([^*]+)\*\*/g, '$1')
  .replace(/`([^`]+)`/g, '$1');

/** The site's canonical base; og urls point here even before dns lands. */
const BASE_URL = 'https://docs.casuconsulto.click';

/**
 * Wrap a page object in the full html document: head with the complete og /
 * twitter meta set (per the standing opengraph rule), alternate-format
 * links for dumb clients, glitch chrome (scanlines + halftone via css),
 * nav, and a footer carrying visible json/txt twin links. System font
 * stack only — no google fonts, ever (they hang spaces and pages alike).
 * @param {object} page - {title, description, path, bodyHtml}.
 * @returns {string} the complete html document.
 */
const layout = (page) => {
  const cfg = page.cfg || { name: 'docs.casuconsulto.click', baseUrl: BASE_URL,
    otherBaseUrl: 'https://wiki.casuconsulto.click', otherName: 'wiki.casuconsulto.click',
    ogImage: '/assets/og-image.png', icon: '/assets/apple-touch-icon.png',
    ogAlt: 'docs.casuconsulto.click — operators manual, glitch halftone in neon green pink and cyan on black',
    tagline: 'the operators manual', mode: 'docs' };
  const title = page.title === cfg.tagline
    ? `${cfg.name} — ${cfg.tagline}`
    : `${page.title} — ${cfg.name}`;
  const desc = page.description
    || 'the operators manual for oz\'s cognitive/operational ecosystem.';
  const url = cfg.baseUrl + (page.path || '/');
  const sep = (page.path || '/').includes('?') ? '&' : '?';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(url)}">
<meta property="og:site_name" content="${esc(cfg.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${cfg.baseUrl}${cfg.ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(cfg.ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${cfg.baseUrl}${cfg.ogImage}">
<link rel="alternate" type="application/json" href="${esc(page.path || '/')}${sep}format=json" title="this page as json">
<link rel="alternate" type="text/plain" href="${esc(page.path || '/')}${sep}format=txt" title="this page as plain text">
<link rel="alternate" type="application/json" href="/api/manifest.json" title="projects manifest">
<link rel="apple-touch-icon" href="${cfg.icon}">
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
<div class="scanlines" aria-hidden="true"></div>
<header class="topbar">
<a class="brand" href="/">${esc(cfg.name).replace(/\./g, '<span class="dot">.</span>')}</a>
<nav>
<a href="/">${cfg.mode === 'wiki' ? 'the living wiki' : 'manual'}</a>
<a href="${cfg.otherBaseUrl}/">${esc(cfg.otherName)}</a>
<a href="/api/manifest.json">manifest.json</a>
</nav>
</header>
<main>
${page.bodyHtml}
</main>
<footer>
<p>${esc(cfg.tagline)} — server-rendered, js is only an enhancement.
this page as <a href="${esc(page.path || '/')}${sep}format=json">json</a> ·
<a href="${esc(page.path || '/')}${sep}format=txt">txt</a> ·
<a href="/api/manifest.json">manifest</a> · <a href="/api/wiki.json">wiki index</a></p>
</footer>
<script src="/assets/enhance.js" defer></script>
</body>
</html>`;
};

/**
 * Send a response with a content type and a modest edge-cache header.
 * Content is committed data, so a short shared cache is safe; writes are
 * deploys, which purge it.
 * @param {object} res - vercel/node response.
 * @param {number} status - http status code.
 * @param {string} type - content-type value.
 * @param {string} body - response body.
 * @returns {void}
 */
const send = (res, status, type, body) => {
  res.statusCode = status;
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400');
  res.end(body);
};

/**
 * Parse the query string of a request url into a plain object.
 * @param {object} req - vercel/node request.
 * @returns {object} query params (first value wins).
 */
const queryOf = (req) => {
  const out = {};
  const q = String(req.url || '').split('?')[1] || '';
  for (const pair of q.split('&')) {
    if (!pair) continue;
    const [k, v = ''] = pair.split('=');
    const key = decodeURIComponent(k);
    if (!(key in out)) out[key] = decodeURIComponent(v.replace(/\+/g, ' '));
  }
  return out;
};

module.exports = { esc, inline, renderMarkdown, markdownToText, layout, send, queryOf, BASE_URL };
