# gigglebitch-core

the engine room of the glitch. a python package that takes images and
ruins them on purpose, beautifully: 29 effects, 20 blends, 4 detectors,
16 shipped ascii palettes, 77 shipped presets (69 `.glitch` files + 8
builtins), and a dsl (a small language for stacking effects) to
conduct the destruction — one line = one layer,
max 20 layers, because even chaos needs a budget.

the api (live at glitch.casuconsulto.click) and the discord bot both
consume this package; neither vendors it anymore. that split is the whole point: the engine documents itself
(the code reference below is generated from its own docstrings), the
surfaces just serve it. if the docs and the code ever disagree, the
code is right and the docs get regenerated, not argued with.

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

- `gigglebitch/dsl.py` — the dsl compiler, the most heavily documented module, as it should be: it's the language
- `gigglebitch/filters/` — ascii, glitch and parity filter families
- `gigglebitch/presets.py` — shipped preset loading
- `gigglebitch/blend.py` — blend modes, where two wrongs make a texture
- `gigglebitch/_rust.py` — the rust core bridge, for when python needs to go fast and slightly feral. the core also runs as a rust extension (`GIGGLE_RUST_CORE=1`, with 8 extra parity effects) or a standalone renderer sidecar (`GIGGLE_RENDERER_URL`); python is the default when neither flag is set
