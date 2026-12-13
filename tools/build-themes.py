#!/usr/bin/env python3
"""regenerate assets/themes-docs.css from the central themes.

docs + wiki adopted the global theme set (dec 13 2026 rollout,
batch b). the definitions live in ozmos343/themes (~/workspace/
themes); this script runs that repo's generate.py with the docs
adapter over the whole catalogue, in catalogue order, and appends
the canonical --theme-* aliases selector.css tints itself from,
the vendored font faces, the data-font stack mapping, and the
selector panel styles. vendored at build time, like the fonts:
first paint never waits on the network. the selector component is
the opposite — hosted, always fresh — see CONTRACT.md in the
themes repo for the whole arrangement. default theme is playa:
its black/green/pink/cyan is the face docs already wore, so a
no-cookie visitor sees no regression; flip data-default-theme in
api/_lib.js if that call changes.

usage: python3 tools/build-themes.py [--themes-repo PATH]
"""

import argparse
import os
import subprocess
import sys

# catalogue order (selector/catalogue.mjs ORDER in the themes repo:
# dashboard 13 in their settled order, then playa).
ORDER = [
    "hub", "phosphor", "terminal", "bbs", "classic", "gameboy",
    "c64", "vhs", "paper", "midnight", "synthwave", "studio",
    "helm", "playa",
    # trackist-origin themes extracted dec 13 2026 (material
    # pilot + batch); same ids everywhere (CONTRACT.md).
    "lsdj", "nanoloop", "renoise", "fasttracker2", "impulse",
    "protracker", "milky", "famitracker", "deflemask", "sunvox",
]

HEADER = """/* docs themes — vendored from ozmos343/themes (central repo
   ~/workspace/themes, github.com/ozmos343/themes). all 24
   catalogue themes, generated with the docs adapter; serves both
   faces (docs + wiki, one codebase). regenerate, don't hand-edit:
   python3 tools/build-themes.py   (in docs-site/)
   link AFTER assets/site.css so theme vars win. model: theme =
   reskin, palette = color scheme inside a theme, font follows
   theme. contract: CONTRACT.md in the themes repo. fonts are
   self-hosted woff2 in assets/fonts/; no external font loads. */

"""

# canonical aliases + font faces/stacks + selector panel. font
# files live in assets/fonts/ (copied from gigglebitch's set;
# provenance there in FONTS.md). data-font remaps --font only
# (headings/code/chrome); body --sans stays the readable system
# stack in every theme.
TAIL = """
/* canonical --theme-* aliases: selector.css tints itself from
   canonical tokens only; the docs adapter speaks docs var names,
   so alias (dashboard-adoption lesson, CONTRACT.md). */
:root{
  --theme-background:var(--bg); --theme-surface:var(--panel);
  --theme-surface-raised:var(--panel2); --theme-separator:var(--line);
  --theme-border:var(--line); --theme-border-strong:var(--line-strong);
  --theme-dim:var(--dim); --theme-text:var(--ink);
  --theme-muted:var(--muted); --theme-positive:var(--green);
  --theme-warning:var(--amber); --theme-attention:var(--attention-bg);
  --theme-highlight:var(--pink); --theme-info:var(--cyan);
  --theme-danger:var(--red); --theme-tint:var(--tint-bg);
  --theme-tint-active:var(--tint-active);
  --theme-on-positive:var(--on-green); --theme-on-info:var(--on-cyan);
  --theme-on-highlight:var(--on-pink);
}
/* vendored font faces (each theme's preferred slug). */
@font-face{font-family:"GohuFont";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/gohufont-uni-14.woff2") format("woff2");}
@font-face{font-family:"BigBlueTerm437 Nerd Font Mono";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/bigblueterm-regular.woff2") format("woff2");}
@font-face{font-family:"ShureTechMono Nerd Font Mono";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/shuretechmono-regular.woff2") format("woff2");}
@font-face{font-family:"ProggyClean Nerd Font Mono";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/proggyclean-regular.woff2") format("woff2");}
@font-face{font-family:"3270 Nerd Font Mono";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/3270-regular.woff2") format("woff2");}
@font-face{font-family:"Lekton Nerd Font Mono";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/lekton-regular.woff2") format("woff2");}
@font-face{font-family:"Lekton Nerd Font Mono";font-style:normal;font-weight:700;font-display:swap;src:url("fonts/lekton-bold.woff2") format("woff2");}
@font-face{font-family:"DaddyTimeMono Nerd Font Mono";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/daddytimemono-regular.woff2") format("woff2");}
@font-face{font-family:"Hack Nerd Font Mono";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/hack-regular.woff2") format("woff2");}
@font-face{font-family:"Hack Nerd Font Mono";font-style:normal;font-weight:700;font-display:swap;src:url("fonts/hack-bold.woff2") format("woff2");}
@font-face{font-family:"FantasqueSansM Nerd Font Mono";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/fantasquesansm-regular.woff2") format("woff2");}
@font-face{font-family:"FantasqueSansM Nerd Font Mono";font-style:normal;font-weight:700;font-display:swap;src:url("fonts/fantasquesansm-bold.woff2") format("woff2");}
@font-face{font-family:"HeavyData Nerd Font";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/heavydata-regular.woff2") format("woff2");}
@font-face{font-family:"DepartureMono Nerd Font Mono";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/departuremono-regular.woff2") format("woff2");}
@font-face{font-family:"Monoid Nerd Font Mono";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/monoid-regular.woff2") format("woff2");}
@font-face{font-family:"Monoid Nerd Font Mono";font-style:normal;font-weight:700;font-display:swap;src:url("fonts/monoid-bold.woff2") format("woff2");}
@font-face{font-family:"Mononoki Nerd Font Mono";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/mononoki-regular.woff2") format("woff2");}
@font-face{font-family:"Mononoki Nerd Font Mono";font-style:normal;font-weight:700;font-display:swap;src:url("fonts/mononoki-bold.woff2") format("woff2");}
@font-face{font-family:"Symbols Nerd Font Mono";font-style:normal;font-weight:400;font-display:swap;src:url("fonts/symbols-regular.woff2") format("woff2");}
/* font follows theme: data-font is the resolved slug (locked
   cookie font, else theme-preferred). symbols fallback-only.
   --font is headings/code/chrome; --sans body text is untouched. */
:root[data-font="gohu"]{--font:"GohuFont","Symbols Nerd Font Mono",ui-monospace,Menlo,Consolas,monospace;}
:root[data-font="bigblueterm"]{--font:"BigBlueTerm437 Nerd Font Mono","Symbols Nerd Font Mono",ui-monospace,Menlo,Consolas,monospace;}
:root[data-font="shuretechmono"]{--font:"ShureTechMono Nerd Font Mono","Symbols Nerd Font Mono",ui-monospace,Menlo,Consolas,monospace;}
:root[data-font="proggyclean"]{--font:"ProggyClean Nerd Font Mono","Symbols Nerd Font Mono",ui-monospace,Menlo,Consolas,monospace;}
:root[data-font="3270"]{--font:"3270 Nerd Font Mono","Symbols Nerd Font Mono",ui-monospace,Menlo,Consolas,monospace;}
:root[data-font="lekton"]{--font:"Lekton Nerd Font Mono","Symbols Nerd Font Mono",ui-monospace,Menlo,Consolas,monospace;}
:root[data-font="daddytimemono"]{--font:"DaddyTimeMono Nerd Font Mono","Symbols Nerd Font Mono",ui-monospace,Menlo,Consolas,monospace;}
:root[data-font="hack"]{--font:"Hack Nerd Font Mono","Symbols Nerd Font Mono",ui-monospace,Menlo,Consolas,monospace;}
:root[data-font="fantasquesansm"]{--font:"FantasqueSansM Nerd Font Mono","Symbols Nerd Font Mono",ui-monospace,Menlo,Consolas,monospace;}
:root[data-font="heavydata"]{--font:"HeavyData Nerd Font","Symbols Nerd Font Mono",ui-monospace,Menlo,Consolas,monospace;}
:root[data-font="departuremono"]{--font:"DepartureMono Nerd Font Mono","Symbols Nerd Font Mono",ui-monospace,Menlo,Consolas,monospace;}
:root[data-font="monoid"]{--font:"Monoid Nerd Font Mono","Symbols Nerd Font Mono",ui-monospace,Menlo,Consolas,monospace;}
:root[data-font="mononoki"]{--font:"Mononoki Nerd Font Mono","Symbols Nerd Font Mono",ui-monospace,Menlo,Consolas,monospace;}
:root[data-font="system"]{--font:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;}
::selection{background:var(--theme-selection-background,var(--pink));color:var(--theme-selection-color,var(--bg));}
/* selector panel (assets/theme-selector.js builds it). */
.casu-theme-panel{position:fixed;inset:auto 0 0 0;z-index:9999;max-height:92dvh;overflow:auto;background:var(--panel);color:var(--ink);border-top:var(--theme-border-width,2px) var(--theme-border-style,solid) var(--line-strong);box-shadow:var(--theme-shadow-value,6px 6px 0 rgba(0,0,0,.9));padding:1rem;font-family:var(--sans);}
@media (min-width:720px){.casu-theme-panel{inset:4dvh auto auto 50%;transform:translateX(-50%);width:min(46rem,94vw);max-height:92dvh;border:var(--theme-border-width,2px) var(--theme-border-style,solid) var(--line-strong);}}
.casu-theme-panel[hidden]{display:none;}
.casu-theme-panel .casu-theme-head{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:.75rem;}
.casu-theme-panel .casu-theme-head h2{margin:0;font-size:1rem;text-transform:lowercase;color:var(--ink);}
.casu-theme-panel button{min-height:2.75rem;}
.casu-theme-panel .casu-unavailable{color:var(--muted);font-size:.9rem;}
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--themes-repo",
        default=os.path.expanduser("~/workspace/themes"),
        help="path to the ozmos343/themes checkout")
    args = parser.parse_args()

    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_path = os.path.join(here, "assets", "themes-docs.css")
    chunks = [HEADER]
    for theme_id in ORDER:
        definition = os.path.join(
            args.themes_repo, "themes", f"{theme_id}.json")
        result = subprocess.run(
            [sys.executable,
             os.path.join(args.themes_repo, "generate.py"),
             definition, "--adapter", "docs"],
            capture_output=True, text=True)
        if result.returncode != 0:
            print(f"error: {theme_id}: {result.stderr.strip()}",
                  file=sys.stderr)
            return 1
        chunks.append(result.stdout)
    chunks.append(TAIL)

    # material layer (dec 13 2026 batch): material.css from the
    # themes repo, appended verbatim — binds the --theme-*
    # material vars to panels/controls/separators/headings/
    # texture so themes feel different, not palette swaps.
    with open(os.path.join(args.themes_repo, "material.css")) as f:
        chunks.append(
            "\n/* ==== material layer: material.css from "
            "ozmos343/themes, verbatim ==== */\n" + f.read())

    # role binding (dec 13 2026 batch): this project's panels take
    # the material panel role. material.css (above) binds generic
    # roles; these selectors are the project-specific panels.
    chunks.append(
        "\n/* material role binding: project panels */\n"
        ".card,.module,.notice,.tablewrap{border-width:var(--theme-card-border-width,1px);"
        "border-style:var(--theme-border-panel-style,solid);"
        "border-color:var(--theme-card-border-color,currentColor);"
        "border-radius:var(--theme-radius-card,8px);"
        "box-shadow:var(--theme-card-shadow,none);"
        "backdrop-filter:var(--theme-card-backdrop-filter,none);"
        "-webkit-backdrop-filter:var(--theme-card-backdrop-filter,none);}\n")
    with open(out_path, "w") as f:
        f.write("\n".join(chunks))
    print(f"wrote {out_path} ({len(ORDER)} themes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
