# Project structure refactor

Branch: `refactor/project-structure`. Main is not modified by this change.

## Relocations

- `code/landing.html` → `landing/index.html`; the three landing scripts/styles move alongside it.
- Remaining tracked `code/` files → `shops/serotonin/`, including assets, scripts, tests, tools, vendor source and licenses.
- `code/fonts.css` and `code/fonts/` → `shared/` for both experiences.
- Existing SVG exports in `edited-media/assets/` and audio in `designed-sounds/` remain in place.
- Existing unfinished shop directories are reused, with short upload READMEs added; their `.gitkeep` files are preserved.

## Path changes

The root now redirects to `landing/index.html`. Landing's only active storefront link is `../shops/serotonin/index.html`. Serotonin returns to `../../landing/index.html` with the same x/camera hash. Its SVG/audio references gain one parent-directory level. Shared fonts are referenced from each entry's depth. The generated direct-file artwork bundle keys and its generation script follow the new asset paths. Existing algorithms and asset bytes are unchanged.

## Verification — 17 December 2026

Chromium was used against a local server under `/Spec2_SCP067_IDNA/` (the GitHub Pages project subpath). `docs/tests/project-structure.cjs` passed root redirection, all five storefront graphics, movement/coasting, active-shop highlighting, four Coming Soon panels, Serotonin entry, live canvas, shared fonts, decoding all three configured audio files, live/shop cart continuity, confirmed purchase counts, connection loss, blackout, CTA, receipt with ten units, receipt exit and group-logo return with exact street position/camera, and both landing panels. No browser JavaScript errors or HTTP failures occurred.

All 97 existing binary/vector artwork, audio, font and vendor-source archive files were compared to main and are byte-identical. HTML/CSS local-resource references were checked; the only regex false positive was an encoded fragment inside an inline SVG texture.

This is a local project-subpath verification, not a deployment of the refactor to the public main site. The four missing shops remain unimplemented by design. Historical tests may target superseded visual/interaction requirements; this does not claim that every historical test was run.

Additional direct-file verification passed: the live canvas renders, all 32 product images permit canvas pixel reads, and both relocated banner bundle keys resolve offline. The older full-street `landing.cjs` test was also attempted but timed out during its continuous traversal wait; it is not reported as passed. The focused HTTP regression above passed movement and individual storefront activation checks.
