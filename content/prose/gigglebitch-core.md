# gigglebitch-core

the python glitch engine, as an installable package: 29 effects, 20 blends,
4 detectors, 16 shipped ascii palettes, 77 shipped presets (69 `.glitch`
files + 8 builtins), and the dsl that ties them together — one line = one
layer, max 20 layers.

the api (gigglebitch repo) and the discord bot (gigglebitch-bot repo) both
consume this package; neither vendors it any more. this split is why the
engine can be documented on its own: the code reference below is generated
from the package's own docstrings (`tools/extract_docs.py` in the docs-site
repo), so it tracks the source instead of drifting from it.

## install

```bash
python3 -m venv .venv && .venv/bin/pip install -e .
```

## use

```python
from gigglebitch.dsl import compile_dsl
from PIL import Image

img = Image.open("tower.webp").convert("RGB")
pipeline = compile_dsl("layer scanline bands 12 blend screen 80%")
```

## where things live

- `gigglebitch/dsl.py` — the dsl compiler, the most heavily documented module
- `gigglebitch/filters/` — ascii, glitch and parity filter families
- `gigglebitch/presets.py` — shipped preset loading
- `gigglebitch/blend.py` — blend modes
- `gigglebitch/_rust.py` — the rust core bridge

seed prose, Dec 11 2026 — expand during the documentation pass.
