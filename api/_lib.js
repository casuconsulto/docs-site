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
 * nav, and a footer carrying visible json/txt twin links. The casu
 * theme boot snippet + vendored themes-docs.css + hosted selector
 * ride along (dec 13 2026 rollout; CONTRACT.md in ozmos343/themes);
 * data-host follows cfg.mode so docs and wiki name themselves.
 * Self-hosted fonts only — no google fonts, ever (they hang spaces
 * and pages alike).
 * @param {object} page - {title, description, path, bodyHtml}.
 * @returns {string} the complete html document.
 */
const layout = (page) => {
  const cfg = page.cfg || { name: 'docs.casuconsulto.click', baseUrl: BASE_URL,
    otherBaseUrl: 'https://wiki.casuconsulto.click', otherName: 'wiki.casuconsulto.click',
    ogImage: '/assets/og-image.png', icon: '/assets/apple-touch-icon.png',
    manifest: '/assets/manifest.webmanifest',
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
<!-- casu themes boot snippet: paste inline in <head>, before theme css. contract: CONTRACT.md in ozmos343/themes. regenerate when definitions change. -->
<script data-host="${cfg.mode}" data-default-theme="playa" data-fonts="gohu,bigblueterm,shuretechmono,system,proggyclean,3270,lekton,daddytimemono,hack,fantasquesansm,mononoki,heavydata,departuremono,monoid">
/* casu themes — pre-paint boot snippet. paste inline in <head>,
 * before any stylesheet that cares about the theme. reads the
 * casu-theme cookie (CONTRACT.md, ozmos343/themes) and sets
 * data-theme / data-palette / data-font on <html> before first
 * paint. local and synchronous on purpose: it must never wait on
 * the network. it never writes the cookie.
 *
 * theme-enter (CONTRACT.md "animation slots"): if the resolved
 * theme has an enter slot, boot adds .theme-enter to <html>
 * right after data-theme, still pre-paint, so the saved theme
 * enters on load and the first frame (fill: backwards) is the
 * painted frame — no flash of un-entered page, then animation.
 * stillness themes get no class. the casu:theme-enter event and
 * the removal arming (body animationend, or duration+delay+50ms
 * timeout) wait for DOMContentLoaded: in <head> there is no body
 * to listen on and no page script has run yet, but deferred
 * scripts run before DOMContentLoaded, so listeners exist by
 * then. the timeout runs from DOMContentLoaded, so the class can
 * outlive the animation by the parse gap; fill backwards makes
 * that visually harmless. data-enter-boot marks this enter as
 * boot's: if the selector plays a newer enter first it deletes
 * the marker, and boot's removal then leaves the class alone.
 *
 * config rides on the script tag itself:
 *   <script data-host="dashboard" data-default-theme="hub"
 *           data-themes="hub,playa,terminal"
 *           data-fonts="gohu,mononoki"> ...this snippet...
 * (no closing tag in this comment on purpose: a literal one would
 * terminate the script element the snippet is pasted into.)
 * data-themes / data-fonts optional (default: whole catalogue).
 * the boot map below is injected at generation time; regenerate
 * when definitions change (build-vendored.mjs, or fetch
 * /boot-snippet.txt from themes.casuconsulto.click and paste).
 */
(function () {
  'use strict';
  var BOOT = {"hub":{"font":"gohu","palettes":[],"defaultPalette":null,"enter":{"durationMs":700,"delayMs":0}},"phosphor":{"font":"gohu","palettes":["green","amber","white"],"defaultPalette":"green","enter":{"durationMs":1100,"delayMs":0}},"terminal":{"font":"mononoki","palettes":["afterglow","argonaut","atom","ayu-dark","ayu-light","ayu-mirage","batman","catppuccin-frappe","catppuccin-latte","catppuccin-macchiato","catppuccin-mocha","dracula","everforest-dark","everforest-light","gruvbox-dark","gruvbox-light","kanagawa","kanagawa-lotus","monokai","night-owl","nord","one-dark","one-light","oxocarbon","rose-pine","rose-pine-dawn","rose-pine-moon","solarized-dark","solarized-light","tango-dark","tokyo-night","tomorrow-night","tomorrow-night-bright","ubuntu"],"defaultPalette":"solarized-dark","enter":{"durationMs":900,"delayMs":0}},"bbs":{"font":"bigblueterm","palettes":["ansi","teal","magenta","mono","amber","green","white","c64"],"defaultPalette":"ansi","enter":{"durationMs":1100,"delayMs":0}},"classic":{"font":"system","palettes":[],"defaultPalette":null,"enter":{"durationMs":560,"delayMs":0}},"gameboy":{"font":"proggyclean","palettes":[],"defaultPalette":null,"enter":{"durationMs":480,"delayMs":0}},"c64":{"font":"shuretechmono","palettes":[],"defaultPalette":null,"enter":{"durationMs":1000,"delayMs":0}},"vhs":{"font":"hack","palettes":[],"defaultPalette":null,"enter":{"durationMs":700,"delayMs":0}},"paper":{"font":"daddytimemono","palettes":[],"defaultPalette":null,"enter":{"durationMs":900,"delayMs":0}},"midnight":{"font":"lekton","palettes":[],"defaultPalette":null,"enter":null},"synthwave":{"font":"fantasquesansm","palettes":[],"defaultPalette":null,"enter":{"durationMs":900,"delayMs":0}},"studio":{"font":"hack","palettes":[],"defaultPalette":null,"enter":null},"helm":{"font":"3270","palettes":[],"defaultPalette":null,"enter":null},"playa":{"font":"gohu","palettes":[],"defaultPalette":null,"enter":{"durationMs":950,"delayMs":0}},"lsdj":{"font":"heavydata","palettes":[],"defaultPalette":null,"enter":{"durationMs":420,"delayMs":0}},"nanoloop":{"font":"gohu","palettes":[],"defaultPalette":null,"enter":null},"renoise":{"font":"gohu","palettes":[],"defaultPalette":null,"enter":{"durationMs":800,"delayMs":0}},"fasttracker2":{"font":"proggyclean","palettes":[],"defaultPalette":null,"enter":{"durationMs":760,"delayMs":0}},"impulse":{"font":"3270","palettes":[],"defaultPalette":null,"enter":{"durationMs":620,"delayMs":0}},"protracker":{"font":"bigblueterm","palettes":[],"defaultPalette":null,"enter":{"durationMs":640,"delayMs":0}},"milky":{"font":"mononoki","palettes":[],"defaultPalette":null,"enter":null},"famitracker":{"font":"departuremono","palettes":[],"defaultPalette":null,"enter":null},"deflemask":{"font":"hack","palettes":[],"defaultPalette":null,"enter":{"durationMs":700,"delayMs":0}},"sunvox":{"font":"monoid","palettes":[],"defaultPalette":null,"enter":null}};
  if (!BOOT) return;
  var script = document.currentScript;
  var cfg = (script && script.dataset) || {};
  var offered = cfg.themes
    ? cfg.themes.split(',').filter(function (id) { return BOOT[id]; })
    : Object.keys(BOOT);
  var fonts = cfg.fonts ? cfg.fonts.split(',') : null;
  var fallback = (cfg.defaultTheme && BOOT[cfg.defaultTheme])
    ? cfg.defaultTheme : offered[0];

  var cookiePresent = false;
  function readCookie() {
    var prefix = 'casu-theme=';
    var parts = document.cookie ? document.cookie.split(';') : [];
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      if (part.indexOf(prefix) === 0) {
        cookiePresent = true;
        try {
          var state = JSON.parse(
            decodeURIComponent(part.slice(prefix.length)));
          return (state && state.v === 1) ? state : null;
        } catch (e) {
          return null;
        }
      }
    }
    return null;
  }

  // legacy prefs, applied for paint only when no cookie exists
  // yet; the component adopts them into the cookie on mount. two
  // shapes exist in the wild: dashboard localStorage
  // muse-dash-prefs, and the older site-wide toggle key
  // casuconsulto-theme ("light" / "dark" — gigglebitch and the
  // hub-language properties; light maps to paper, dark to hub).
  // the host's own shape wins: dashboard reads its prefs first,
  // everyone else reads the toggle key first.
  function readLegacyDash() {
    try {
      var raw = window.localStorage &&
        window.localStorage.getItem('muse-dash-prefs');
      if (!raw) return null;
      var prefs = JSON.parse(raw);
      if (!prefs || typeof prefs !== 'object') return null;
      var state = { theme: null, palettes: {}, font: null,
                    fontLock: false };
      if (prefs.theme === 'random') {
        // legacy random has no recorded roll: roll one for paint.
        // the component adopts this same painted theme on mount,
        // so paint and adopted state agree (no flash, no switch).
        state.theme = offered[Math.floor(
          Math.random() * offered.length)];
      } else if (typeof prefs.theme === 'string' && BOOT[prefs.theme]) {
        state.theme = prefs.theme;
        if (typeof prefs.palette === 'string') {
          state.palettes[prefs.theme] = prefs.palette;
        }
      }
      if (prefs.fontOverride && typeof prefs.font === 'string') {
        state.font = prefs.font;
        state.fontLock = true;
      }
      return (state.theme || state.font) ? state : null;
    } catch (e) {
      return null;
    }
  }

  function readLegacyCasu() {
    try {
      var raw = window.localStorage &&
        window.localStorage.getItem('casuconsulto-theme');
      var theme = raw === 'light' ? 'paper'
        : raw === 'dark' ? 'hub' : null;
      if (!theme || offered.indexOf(theme) < 0) return null;
      return { theme: theme, palettes: {}, font: null,
               fontLock: false };
    } catch (e) {
      return null;
    }
  }

  function readLegacy() {
    return cfg.host === 'dashboard'
      ? (readLegacyDash() || readLegacyCasu())
      : (readLegacyCasu() || readLegacyDash());
  }

  var cookieState = readCookie();
  var state = cookieState ||
    (cookiePresent ? null : readLegacy()) ||
    { theme: null, palettes: {}, font: null, fontLock: false };

  var themeId = (state.theme && offered.indexOf(state.theme) >= 0)
    ? state.theme : fallback;
  var theme = BOOT[themeId];
  var root = document.documentElement;
  if (themeId) root.dataset.theme = themeId;

  if (theme && theme.palettes.length) {
    var wanted = state.palettes && state.palettes[themeId];
    root.dataset.palette =
      (theme.palettes.indexOf(wanted) >= 0)
        ? wanted : theme.defaultPalette;
  } else {
    delete root.dataset.palette;
  }

  var font = null;
  if (state.fontLock && state.font &&
      (!fonts || fonts.indexOf(state.font) >= 0)) {
    font = state.font;
  } else if (theme && (!fonts || fonts.indexOf(theme.font) >= 0)) {
    font = theme.font;
  }
  if (font) root.dataset.font = font;
  else delete root.dataset.font;

  if (theme && theme.enter) {
    root.classList.add('theme-enter');
    root.dataset.enterBoot = themeId;
    var enter = theme.enter;
    var arm = function () {
      document.dispatchEvent(new CustomEvent('casu:theme-enter', {
        detail: { theme: themeId },
      }));
      var done = function () {
        if (root.dataset.enterBoot !== themeId) return;
        delete root.dataset.enterBoot;
        root.classList.remove('theme-enter');
        if (document.body) {
          document.body.removeEventListener('animationend', onEnd);
        }
      };
      var onEnd = function (e) {
        if (e.target === document.body) done();
      };
      if (document.body) {
        document.body.addEventListener('animationend', onEnd);
      }
      setTimeout(done, enter.durationMs + enter.delayMs + 50);
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', arm);
    } else {
      arm();
    }
  }
})();
</script>
<!-- font preload: paste inline in <head> right after the boot
     snippet, before any stylesheet. generated by
     tools/subset-fonts.py (ozmos343/themes); regenerate variants
     with --print-preload --preload-base/--preload-extra. -->
<script>
(function(){var F={"gohu":"gohufont-uni-14.woff2","bigblueterm":"bigblueterm-regular-subset.woff2","shuretechmono":"shuretechmono-regular-subset.woff2","proggyclean":"proggyclean-regular-subset.woff2","3270":"3270-regular-subset.woff2","lekton":"lekton-regular-subset.woff2","daddytimemono":"daddytimemono-regular-subset.woff2","hack":"hack-regular-subset.woff2","fantasquesansm":"fantasquesansm-regular-subset.woff2","mononoki":"mononoki-regular-subset.woff2","heavydata":"heavydata-regular-subset.woff2","departuremono":"departuremono-regular-subset.woff2","monoid":"monoid-regular-subset.woff2"};
var files=[],f=F[document.documentElement.dataset.font];
if(f&&files.indexOf(f)<0)files.push(f);
files.forEach(function(f){var l=document.createElement("link");
l.rel="preload";l.as="font";l.type="font/woff2";l.crossOrigin="anonymous";
l.href="/assets/fonts/"+f;document.head.appendChild(l);});})();
</script>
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
<meta name="theme-color" content="#07080a">
<link rel="canonical" href="${esc(url)}">
<link rel="icon" type="image/png" href="${cfg.icon}">
<link rel="manifest" href="${cfg.manifest}">
<link rel="alternate" type="application/json" href="${esc(page.path || '/')}${sep}format=json" title="this page as json">
<link rel="alternate" type="text/plain" href="${esc(page.path || '/')}${sep}format=txt" title="this page as plain text">
<link rel="alternate" type="application/json" href="/api/manifest.json" title="projects manifest">
<link rel="apple-touch-icon" href="${cfg.icon}">
<link rel="stylesheet" href="/assets/site.css">
<!-- casu themes (dec 13 2026 rollout): vendored theme css after site.css so theme vars win; hosted selector is progressive enhancement. default playa = the face docs already wore. contract: CONTRACT.md in ozmos343/themes. -->
<link rel="stylesheet" href="/assets/themes-docs.css">
<link rel="stylesheet" href="https://themes.casuconsulto.click/selector.css">
<script src="https://themes.casuconsulto.click/selector.js" defer></script>
<script src="/assets/theme-selector.js" data-host="${cfg.mode}" data-default-theme="playa" defer></script>
</head>
<body>
<div class="scanlines" aria-hidden="true"></div>
<header class="topbar">
<a class="brand" href="/">${esc(cfg.name).replace(/\./g, '<span class="dot">.</span>')}</a>
<nav>
<a href="/">${cfg.mode === 'wiki' ? 'the living wiki' : 'manual'}</a>
<a href="${cfg.otherBaseUrl}/">${esc(cfg.otherName)}</a>
<a href="/api/manifest.json">manifest.json</a>
<button id="themeToggle" type="button" aria-label="open the theme selector">◐ theme</button>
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
