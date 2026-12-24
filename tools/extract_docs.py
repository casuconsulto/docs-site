#!/usr/bin/env python3
"""extract_docs.py — pull docstrings out of source code into JSON the site renders.

This is the autogen half of docs.casuconsulto.click. The rule (oz, Dec 11 2026):
code is written with future documentation in mind — docstrings per language
convention — and the manual generates its code reference from them on demand
instead of anyone hand-maintaining a copy that rots.

Supported sources:
  * Python (.py)  — real parsing via the stdlib ``ast`` module. Module, class,
    function and async-function docstrings, with signatures reconstructed from
    the AST. No imports of the target code happen, so extraction is safe on
    code with heavy or missing dependencies.
  * JavaScript (.js) — JSDoc block comments (``/** ... */``) paired with the
    declaration that follows them (function, const arrow, class, method-ish
    assignment, or module.exports). Regex-based on purpose: the docs site's
    own code is plain CommonJS with disciplined JSDoc, and a full JS parser
    dependency would be heavier than the problem.

Output shape (one JSON file per project, committed under content/generated/):

    {
      "project": "<slug>",
      "generated": "<iso date>",
      "sourceRoot": "<path as given>",
      "modules": [
        {"path": "api/router.js", "doc": "<module doc or null>",
         "symbols": [{"name": "...", "kind": "function|class|const|method",
                      "signature": "...", "doc": "...", "line": 12}]}
      ],
      "stats": {"modules": n, "symbols": n, "documented": n}
    }

Usage:
    python3 tools/extract_docs.py <slug> <source-dir> [--ext py,js] [--out path]

Examples:
    python3 tools/extract_docs.py docs-site . --ext js
    python3 tools/extract_docs.py gigglebitch-core ~/workspace/gigglebitch-core/gigglebitch --ext py

The extractor never writes into the source tree. Re-running it is the whole
regeneration workflow; the site renders whatever JSON is committed.
"""

import argparse
import ast
import datetime
import json
import os
import re
import sys

# Directories that never contain documentable first-party source.
SKIP_DIRS = {"node_modules", "__pycache__", ".git", ".vercel", "build",
             "dist", "assets", "content", "shipped_presets", ".venv",
             "tests"}


def iter_source_files(root, extensions):
    """Yield (absolute_path, relative_path) for source files under ``root``.

    Walks recursively, skipping SKIP_DIRS and hidden directories, and yields
    in sorted order so generated output is deterministic across runs (stable
    diffs in git when only one docstring changed).
    """
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(
            d for d in dirnames if d not in SKIP_DIRS and not d.startswith("."))
        for name in sorted(filenames):
            if os.path.splitext(name)[1].lstrip(".") in extensions:
                full = os.path.join(dirpath, name)
                yield full, os.path.relpath(full, root)


def python_signature(node):
    """Reconstruct a readable ``name(args) -> ret`` signature from an AST node.

    Uses ``ast.unparse`` on the arguments node (Python 3.9+) so defaults and
    annotations survive exactly as written. Falls back to ``name(...)`` if
    unparsing fails for any reason — a degraded signature beats a crash.
    """
    try:
        args = ast.unparse(node.args)
    except Exception:
        args = "..."
    sig = f"{node.name}({args})"
    if getattr(node, "returns", None) is not None:
        try:
            sig += f" -> {ast.unparse(node.returns)}"
        except Exception:
            pass
    return sig


def extract_python(path):
    """Extract module + symbol docstrings from one Python file via ``ast``.

    Returns {"doc": module_doc_or_None, "symbols": [...]}. Nested functions
    are included with dotted names (``outer.inner``, ``Class.method``) so the
    rendered page shows where a symbol lives. Symbols without docstrings are
    still listed (doc=None) — the coverage gap is information, and the site
    renders it as "undocumented" rather than hiding it.
    """
    with open(path, encoding="utf-8", errors="replace") as fh:
        tree = ast.parse(fh.read(), filename=path)
    symbols = []

    def visit(node, prefix):
        """Recursively collect class/function symbols under ``node``."""
        for child in ast.iter_child_nodes(node):
            if isinstance(child, (ast.FunctionDef, ast.AsyncFunctionDef)):
                symbols.append({
                    "name": prefix + child.name,
                    "kind": "method" if prefix and prefix[0].isupper() else "function",
                    "signature": python_signature(child),
                    "doc": ast.get_docstring(child),
                    "line": child.lineno,
                })
                visit(child, prefix + child.name + ".")
            elif isinstance(child, ast.ClassDef):
                bases = ", ".join(ast.unparse(b) for b in child.bases) or "object"
                symbols.append({
                    "name": prefix + child.name,
                    "kind": "class",
                    "signature": f"class {child.name}({bases})",
                    "doc": ast.get_docstring(child),
                    "line": child.lineno,
                })
                visit(child, prefix + child.name + ".")
            else:
                visit(child, prefix)

    visit(tree, "")
    return {"doc": ast.get_docstring(tree), "symbols": symbols}


# A JSDoc block: /** ... */ — captured non-greedily across lines.
JSDOC_RE = re.compile(r"/\*\*(.*?)\*/", re.S)
# The declaration shapes the docs-site codebase uses, matched against the
# first non-empty line after a JSDoc block.
JS_DECL_RES = [
    (re.compile(r"^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)"), "function"),
    (re.compile(r"^const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?\(([^)]*)\)\s*=>"), "function"),
    (re.compile(r"^const\s+([A-Za-z_$][\w$]*)\s*="), "const"),
    (re.compile(r"^class\s+([A-Za-z_$][\w$]*)"), "class"),
    (re.compile(r"^module\.exports\s*=\s*(?:async\s*)?\(([^)]*)\)\s*=>"), "exports"),
    (re.compile(r"^exports\.([A-Za-z_$][\w$]*)\s*="), "exports"),
]


def clean_jsdoc(raw):
    """Strip the leading ``*`` gutter from a JSDoc block body.

    Keeps @param/@returns lines verbatim — the renderer displays them as
    part of the doc text rather than trying to be cleverer than the author.
    """
    lines = []
    for line in raw.splitlines():
        line = re.sub(r"^\s*\*\s?", "", line).rstrip()
        lines.append(line)
    while lines and not lines[0].strip():
        lines.pop(0)
    while lines and not lines[-1].strip():
        lines.pop()
    return "\n".join(lines)


def extract_javascript(path):
    """Extract JSDoc blocks from one JavaScript file, paired with declarations.

    The first JSDoc block in a file, if it starts at the top and is followed
    by a ``@module`` tag or no declaration, is treated as the module doc.
    Every other block becomes a symbol named after the declaration on the
    next non-empty line; a block with no recognisable declaration is kept
    with kind "note" so prose never silently disappears from the manual.
    """
    with open(path, encoding="utf-8", errors="replace") as fh:
        text = fh.read()
    lines = text.splitlines()
    module_doc = None
    symbols = []
    for match in JSDOC_RE.finditer(text):
        doc = clean_jsdoc(match.group(1))
        end_line = text.count("\n", 0, match.end())  # 0-indexed line of */
        # First non-empty line after the block.
        decl, decl_idx = "", end_line + 1
        while decl_idx < len(lines) and not lines[decl_idx].strip():
            decl_idx += 1
        if decl_idx < len(lines):
            decl = lines[decl_idx].strip()
        is_module = "@module" in doc
        if is_module:
            module_doc = re.sub(r"\n?@module[^\n]*", "", doc).strip()
            continue
        name, kind, signature = None, "note", decl[:120]
        for regex, decl_kind in JS_DECL_RES:
            m = regex.match(decl)
            if m:
                kind = decl_kind
                if decl_kind == "exports" and m.lastindex == 1 and "(" in decl:
                    name, signature = "module.exports", f"module.exports({m.group(1)})"
                elif decl_kind == "function":
                    name = m.group(1)
                    signature = f"{name}({m.group(2)})" if m.lastindex >= 2 else name
                else:
                    name, signature = m.group(1), decl[:120]
                break
        symbols.append({
            "name": name or f"(note, line {end_line + 2})",
            "kind": kind,
            "signature": signature,
            "doc": doc,
            "line": end_line + 2,
        })
    return {"doc": module_doc, "symbols": symbols}


def extract_project(slug, root, extensions):
    """Run extraction over a whole source tree and build the output document.

    Files with neither a module doc nor any symbols are omitted (empty
    __init__.py files, re-export shims) — the manual lists what has content.
    """
    root = os.path.expanduser(root)
    modules = []
    for full, rel in iter_source_files(root, extensions):
        try:
            if rel.endswith(".py"):
                result = extract_python(full)
            else:
                result = extract_javascript(full)
        except SyntaxError as exc:
            print(f"warn: skipping {rel}: {exc}", file=sys.stderr)
            continue
        if result["doc"] or result["symbols"]:
            modules.append({"path": rel, "doc": result["doc"],
                            "symbols": result["symbols"]})
    total = sum(len(m["symbols"]) for m in modules)
    documented = sum(1 for m in modules for s in m["symbols"] if s["doc"])
    return {
        "project": slug,
        "generated": datetime.date.today().isoformat(),
        "sourceRoot": root,
        "modules": modules,
        "stats": {"modules": len(modules), "symbols": total,
                  "documented": documented},
    }


def main(argv=None):
    """CLI entry point: parse args, extract, write JSON, print a summary."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("slug", help="project slug, e.g. gigglebitch-core")
    parser.add_argument("root", help="source directory to extract from")
    parser.add_argument("--ext", default="py,js",
                        help="comma-separated extensions (default py,js)")
    parser.add_argument("--out", default=None,
                        help="output path (default content/generated/<slug>.json)")
    args = parser.parse_args(argv)
    doc = extract_project(args.slug, args.root,
                          {e.strip() for e in args.ext.split(",") if e.strip()})
    out = args.out or os.path.join("content", "generated", f"{args.slug}.json")
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(doc, fh, indent=1, ensure_ascii=False)
        fh.write("\n")
    s = doc["stats"]
    print(f"{args.slug}: {s['modules']} modules, {s['symbols']} symbols, "
          f"{s['documented']} documented -> {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
