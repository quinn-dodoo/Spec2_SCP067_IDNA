# Project structure refactor

Applied directly to `main` at the user’s request after checking a clean working tree. Pre-refactor rollback commit: `ebf495f3a920decfc099a08404309a60c7e88d29`. No new branch or pull request was created for this main update.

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

Browser verification runs locally under the GitHub Pages project subpath; the main commit is ready for the existing GitHub Pages deployment after push. The four missing shops remain unimplemented by design. Historical tests may target superseded visual/interaction requirements; this does not claim that every historical test was run.

Additional direct-file verification passed: the live canvas renders, all 32 product images permit canvas pixel reads, and both relocated banner bundle keys resolve offline. The earlier full-street test timeout was resolved by awaiting dialog dismissal before holding the next movement key. The website’s movement code is unchanged. The full direct-file `landing.cjs` test now passes all five shops, coast/bounds, reverse movement, street round trips, draggable panels, mobile layout and reduced motion. The purchase-threshold test passes 7 → 9 → 10 purchased units, removals and fresh-session reset. All seven generative background modes were rendered across three frames and exported to canvas successfully.

## Reverting this refactor

The pre-change main commit is `ebf495f3a920decfc099a08404309a60c7e88d29`. If rollback is needed after publishing, use `git revert <main-refactor-commit>` and push the resulting revert commit; do not force-push or reset the shared history.
