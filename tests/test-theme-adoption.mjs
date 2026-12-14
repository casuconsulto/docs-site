
// casu themes adoption (dec 13 2026 rollout, batch b): the selector
// must actually reskin, not just mount. proof level: css-var level —
// every catalogue theme's rule in the vendored css sets the vars the
// site css consumes, light and dark themes genuinely differ, and the
// inline boot snippet resolves cookie/legacy/default correctly in a
// vm sandbox. browser/device proof is owed separately (preview +
// oz's phone). run: node tests/test-theme-adoption.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
let failures = 0, total = 0;
function check(name, cond, detail) {
  total++;
  console.log((cond ? 'PASS ' : 'FAIL ') + name + (!cond && detail ? ' — ' + detail : ''));
  if (!cond) failures++;
}
const THEMES = ['hub','phosphor','terminal','bbs','classic','gameboy','c64',
  'vhs','paper','midnight','synthwave','studio','helm','playa',
  'lsdj','nanoloop','renoise','fasttracker2','impulse','protracker',
  'milky','famitracker','deflemask','sunvox'];
const FONTS = ['gohu','bigblueterm','shuretechmono','system','proggyclean',
  '3270','lekton','daddytimemono','hack','fantasquesansm','mononoki',
  'heavydata','departuremono','monoid'];

function themeVars(css, id) {
  const m = css.match(new RegExp(
    ':root\\[data-theme="' + id + '"\\] \\{([^}]*)\\}'));
  if (!m) return null;
  const vars = {};
  for (const d of m[1].matchAll(/(--[\w-]+):\s*([^;]+);/g)) vars[d[1]] = d[2].trim();
  return vars;
}
function reskinChecks(css, bgVar, inkVar, darkId) {
  for (const id of THEMES) {
    const v = themeVars(css, id);
    check('theme rule sets ' + bgVar + '/' + inkVar + ': ' + id,
      !!v && !!v[bgVar] && !!v[inkVar]);
  }
  const dark = themeVars(css, darkId), paper = themeVars(css, 'paper');
  check('reskin: ' + darkId + ' vs paper ' + bgVar + ' differ',
    dark[bgVar] !== paper[bgVar], dark[bgVar] + ' vs ' + paper[bgVar]);
  check('reskin: ' + darkId + ' vs paper ' + inkVar + ' differ',
    dark[inkVar] !== paper[inkVar], dark[inkVar] + ' vs ' + paper[inkVar]);
  check('palette rules present (terminal)',
    /:root\[data-theme="terminal"\]\[data-palette="[^"]+"\]/.test(css));
  check('canonical --theme-* aliases for selector.css',
    css.includes('--theme-background:var(' + bgVar + ')') &&
    css.includes('--theme-text:var(' + inkVar + ')'));
  for (const slug of FONTS) {
    check('data-font stack: ' + slug,
      css.includes(':root[data-font="' + slug + '"]'));
  }
  const faces = [...css.matchAll(/@font-face\{[^}]*url\("([^"]+)"\)/g)]
    .map((m) => m[1]);
  check('font faces declared', faces.length >= 14, String(faces.length));
  return faces;
}
function bootChecks(html, host, defaultTheme) {
  check('boot snippet host/default/fonts',
    html.includes('data-host="' + host + '"') &&
    html.includes('data-default-theme="' + defaultTheme + '"') &&
    html.includes('data-fonts="' + FONTS.join(',') + '"'));
  const m = html.match(/<script data-host="[^"]*"[^>]*>([\s\S]*?)<\/script>/);
  check('boot snippet extractable', !!m);
  if (!m) return;
  const attrs = (html.match(/<script (data-host="[^"]*"[^>]*)>/) || [])[1] || '';
  const dataset = {};
  for (const a of attrs.matchAll(/data-([\w-]+)="([^"]*)"/g)) {
    dataset[a[1].replace(/-(\w)/g, (_, c) => c.toUpperCase())] = a[2];
  }
  function run({ cookie = '', legacy = null } = {}) {
    const classes = new Set();
    const root = { dataset: {}, classes,
      classList: { add: (c) => classes.add(c),
        remove: (c) => classes.delete(c),
        contains: (c) => classes.has(c) } };
    const sandbox = {
      document: {
        documentElement: root,
        currentScript: { dataset },
        cookie,
        readyState: 'loading',
        addEventListener: () => {},
        dispatchEvent: () => {},
        body: null,
      },
      window: { localStorage: { getItem: (k) =>
        k === 'casuconsulto-theme' ? legacy : null } },
      CustomEvent: class { constructor(type, opts) {
        this.type = type; this.detail = opts && opts.detail; } },
      setTimeout: () => 0,
    };
    sandbox.window.document = sandbox.document;
    vm.runInNewContext(m[1], sandbox);
    root.dataset.classes = [...classes];
    return root.dataset;
  }
  const cookieFor = (theme) => 'casu-theme=' + encodeURIComponent(
    JSON.stringify({ v: 1, theme, random: false, palettes: {},
      font: null, fontLock: false }));
  check('boot: no pref -> default ' + defaultTheme,
    run().theme === defaultTheme, JSON.stringify(run()));
  check('boot: cookie paper -> paper + font resolves',
    run({ cookie: cookieFor('paper') }).theme === 'paper' &&
    !!run({ cookie: cookieFor('paper') }).font);
  check('boot: legacy light -> paper',
    run({ legacy: 'light' }).theme === 'paper');
  check('boot: legacy dark -> hub',
    run({ legacy: 'dark' }).theme === 'hub');
  check('boot: cookie wins over legacy',
    run({ cookie: cookieFor('bbs'), legacy: 'light' }).theme === 'bbs');
  check('boot: hub enter class (animation batch glyph-settle)',
    run({ cookie: cookieFor('hub') }).classes.includes('theme-enter'));
  check('boot: milky stillness, no enter class',
    !run({ cookie: cookieFor('milky') }).classes.includes('theme-enter'));
  check('boot: unknown cookie theme -> default, no crash',
    run({ cookie: cookieFor('nope-not-a-theme') }).theme === defaultTheme);
}
function wiringChecks(html, themesCssHref, host, defaultTheme) {
  check('themes css linked after site.css',
    html.indexOf('/assets/site.css') > -1 &&
    html.indexOf(themesCssHref) > html.indexOf('/assets/site.css'));
  check('hosted selector css + js',
    html.includes('https://themes.casuconsulto.click/selector.css') &&
    html.includes('https://themes.casuconsulto.click/selector.js'));
  check('selector helper wired for ' + host,
    html.includes('theme-selector.js" data-host="' + host +
      '" data-default-theme="' + defaultTheme + '"'));
  check('theme button present, lowercase',
    html.includes('id="themeToggle"') && html.includes('◐ theme'));
  check('no autocomplete="off"', !html.includes('autocomplete="off"'));
}

import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { layout } = require(path.join(ROOT, 'api/_lib.js'));
const cfgFor = (mode) => ({
  name: mode + '.casuconsulto.click',
  baseUrl: 'https://' + mode + '.casuconsulto.click',
  otherBaseUrl: 'https://docs.casuconsulto.click',
  otherName: 'docs.casuconsulto.click',
  ogImage: '/assets/og-image.png', icon: '/assets/apple-touch-icon.png',
  ogAlt: mode, tagline: mode === 'wiki' ? 'the living wiki' : 'the operators manual',
  mode,
});
const docs = layout({ title: 'x', path: '/', bodyHtml: '<p>hi</p>', cfg: cfgFor('docs') });
const wiki = layout({ title: 'x', path: '/', bodyHtml: '<p>hi</p>', cfg: cfgFor('wiki') });
const css = read('assets/themes-docs.css');
const faces = reskinChecks(css, '--bg', '--ink', 'playa');
for (const f of faces) {
  const rel = path.normalize(path.join('assets', f));
  check('font file on disk: ' + rel, fs.existsSync(path.join(ROOT, rel)));
}
bootChecks(docs, 'docs', 'playa');
wiringChecks(docs, '/assets/themes-docs.css', 'docs', 'playa');
check('wiki face names itself host', wiki.includes('data-host="wiki"'));
check('wiki face has theme button + themes css',
  wiki.includes('◐ theme') && wiki.includes('/assets/themes-docs.css'));
check('site.css consumes theme vars incl derived',
  read('assets/site.css').includes('var(--bg)') &&
  read('assets/site.css').includes('var(--dot') &&
  read('assets/site.css').includes('var(--topbar-bg'));
check('build script present', fs.existsSync(path.join(ROOT, 'tools/build-themes.py')));
check('helper vendored with provenance',
  read('assets/theme-selector.js').includes('vendored copy for docs-site'));
check('cancel reverts and closes panel',
  read('assets/theme-selector.js')
    .includes('opts.onCancel = closePanel'));
console.log(total - failures + '/' + total + ' passed');
process.exit(failures ? 1 : 0);
