> Historical Serotonin implementation notes. Current repository layout and team workflow are in README.md and CONTRIBUTING.md; old test-result references describe earlier local runs. The root now opens landing/index.html.

# The Serotonin Club — Serotonin A2

Current build: 15 December 2026. An inside-the-shop experience based on the student's four Illustrator references. The group street and storefronts are intentionally outside this build.

## Run

You can open `shops/serotonin/index.html` directly in the browser. Livestream, generative receipt, bundled fonts and PNG export support `file://` without changing browser security settings. Keep the A2 folders together.

Alternatively, serve the **A2 root**, because code loads original artwork and audio from sibling folders:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/`. The root index opens `landing/index.html`. The project is buildless and uses the existing local p5.js library. The design composition is 1920 × 1080 and fits the available viewport proportionally. It is designed for desktop viewing; smaller screens show the same composition rather than rearranging the Illustrator layouts.

## Pixel controls, project window and laptop reflection — current UI

The reward meter uses a pixel heart, blue palette outline and a continuous pink fill sweeping through five decorative cells. Its 180 ms rise and interpolated decay replace discrete level jumps. It still peaks on successful adds and decays on the live session clock; the visible SEROTONIN LEVEL title is removed. The original Info.svg, Search.svg, Setting.svg and Shopping cart.svg are used directly. The Search icon sits inside the Shop search field and focuses/filters it. Header controls run left to right: cart, Info, Settings, X. Settings controls the existing sound and reduced-motion preferences. Info is also available from Reception and the ending. In the laptop CTA, Info/Settings and sound/motion controls sit together at the top right. Escape closes an open panel without triggering the underlying shop navigation.

The complete supplied project/SDG/quote/concept text is in a native dialog styled with the shop palette. It lives outside the scaled artwork so it remains readable at narrow viewport widths, scrolls internally, and can be dragged by its title bar or moved with arrow keys while the title bar is focused. It stays within the viewport; Escape and the close button dismiss it. The SDG reference opens the supplied UN link in a new tab.

Confirmed purchases still accumulate to the 10-unit ending threshold. Connection Lost now holds for 2,950 ms, followed by a fully black 650 ms beat (`failureMs:3600`, `blackoutMs:650`), then the typed reflection inside the original pink Laptop.svg. See receipt and Back to the street remain manual choices. The receipt adds its own direct Back to the street button. Its original tongue photo uses abrupt alternating angles, brief overshoots and uneven holds; yellow tracker anchors follow that same rotation. Pause and reduced motion still work.

Latest meter/header/search/CTA-position verification: `shops/serotonin/tests/meter-polish.cjs` and `shops/serotonin/tests/meter-polish-results.json`; images in `design-documents/images/meter-polish/`. Earlier UI verification: `shops/serotonin/tests/ui-update.cjs`, results `shops/serotonin/tests/ui-update-results.json`; screenshots/export in `design-documents/images/ui-update/`. Coverage includes desktop/mobile panel layout, pointer/keyboard dragging, content, settings, search, meter peak/decay, 7+3 confirmed-unit ending, longer failure/blackout, laptop text fit, held CTA, stepped tongue motion, pause/reduced motion, receipt export and direct exit. Earlier test results describe earlier UI/timing iterations.

## Reception assets and entrance — 15 December update

The updated `edited-media/assets/Table.svg` supplies the counter and its left-hand logo. `Bubble chat.svg` is the reception dialogue surface on the bottom right. Existing lime buttons use `button.svg`, switching to `hover.svg` on hover; purple and other controls keep their previous treatment. CHOT DON! uses the student's `Sale banner.svg` with centred live text and the existing star burst.

On entry, only the striped wallpaper is visible. Shelves slide in after 350 ms; six wall stickers slap in separately from 1,000 ms, then sway with individually seeded durations and angles. The counter rises, then the receptionist walks in over 2.3 seconds with a shared bob for both mouth poses. The bubble appears after arrival, at 4.3 seconds. The CRT slides in when the typed message reaches “livestream”; Show full message also reveals it. Times start after reception images decode. Scene changes cancel animations; reduced motion immediately shows the completed reception.

The CTA no longer displays the SDG 12 line and still holds for See receipt / Back to the street. The original receipt tongue gently tilts left and right, with its yellow tracker anchors following the same rotation. Pause freezes that motion; reduced motion holds the tongue still. Receipt colour/background selection and confirmed-purchase data remain unchanged.

Offline verification: `shops/serotonin/tests/reception-assets.cjs`, results `shops/serotonin/tests/reception-assets-results.json`; screenshots and an exported receipt in `design-documents/images/reception-assets/`. Checks cover the entrance order, dialogue fit, all new assets, hover, six distinct sticker sway timings, banner/stars cleanup, 10-add whole-screen glitch, immediate checkout failure, held CTA, tongue pause/reduced motion, PNG export and fresh-entry reset. No browser errors or failed requests were observed.

## Current flow

Reception, the shared Live/Shop canvas, fictional chat, catalogue and cart retain their existing layouts and navigation. Buy now and plus buttons add units to the shared cart; See more opens Shop and highlights that item. X returns to Reception; the group logo exits to the group landing page through the shared navigation integration. Every successful add immediately fills the SEROTONIN LEVEL meter, increases cumulative glitch pressure and displays a large centred CHOT DON! impact with 20 outward-flying stars, then clears it. At 10 cumulative adds, stepped distortion and scan bands extend across the whole shopping interface, including header, chat, catalogue and cart. This is a visual simulation; controls remain responsive. Removing products does not rewind pressure. Cart edits alone do not create a confirmed purchase.

Checkout review → **CHỐT ĐƠN!** confirms a fictional order and retains its product names/images, quantities, prices, voucher allocation and totals before clearing the cart. The pixel heart meter jumps to 100 on each successful Buy now or plus click, then immediately decays at 11 points per second toward 18. Checkout does not trigger it. The two visible subtitle lines have been removed. It is a satirical excitement indicator, not a biological reading or a score.

**Connection Lost triggers only when a confirmed order brings cumulative purchased quantity to 10 or more** (`purchaseThreshold:10`). Seven confirmed items, then two more, still allow continued shopping. Confirming one more reaches ten and immediately triggers the failure, blackout and typed CTA. Quantities count, including repeats of the same product. Unconfirmed cart additions and removed units do not count toward this threshold. Orders below ten show their confirmation with Continue watching; a new visit resets the purchase count. The pink Signal Lost reflection appears first and types its question and overnight message. It stays on screen with **See receipt** and **Back to the street**. Only See receipt opens **Your receipt**, with a 750 ms crossfade; there is no timed advance. Reduced motion reveals the complete text immediately.

Each receipt chooses **one background mode and one colour family for that entire visit**. Its generative pattern, products and tracking squares keep moving, but neither mode nor palette changes over time, after pausing, or when returning from Take a moment. A new play or refresh selects a different mode and colour from the preceding visit. All seven generative effects use white marks/text over the selected pink, purple or blue ground. Product prints use exactly white plus one ink: green on purple, blue on pink, yellow on blue. Some purchased products retain their original photographs. The tongue is the unaltered original photograph, and all connecting lines/tracking squares are yellow. No giant foreground typography is drawn, and the old footer tagline is removed.

The receipt remains visible until the viewer chooses an action. Take a moment revisits the reflection manually; See receipt returns to the same artwork. Pause, reduced motion and complete 1920 × 1080 PNG export remain available. Queries such as `?background=receipts&seed=12345&palette=pink` pin a deterministic review session and intentionally override the normal random selection.

Sound remains opt-in; chat and checkout stay entirely local. Direct-file opening and PNG export work offline without changing browser security settings. See the [TASTE restoration report](design-documents/COMM2754-26t3-s4184957-A2w08-TASTE-Restoration.md) for the original source comparison. Current purchase-threshold verification: `shops/serotonin/tests/purchase-threshold.cjs` and `shops/serotonin/tests/purchase-threshold-results.json`. Earlier impact/flow evidence (its unconditional checkout-ending assertions are superseded): `shops/serotonin/tests/impact-flow-results.json` and `design-documents/images/impact-flow/`. The prior held CTA, add-triggered glitch/banner, white effects, product ink pixels, original tongue, yellow connectors and exports are checked in `shops/serotonin/tests/cta-white-results.json`, with visual evidence in `design-documents/images/cta-white/`. The shelf artwork has also been shifted left by 24 design pixels to fully crop its 17.21px rounded end. The preceding ending-session results describe the superseded automatic CTA advance. Meter verification remains in `shops/serotonin/tests/halftone-update-results.json`; its colour-cycle checks describe the preceding iteration. The older restoration/contrast tests describe the superseded checkout meter and five-family treatment.

## Street integration point

The shared group route is now **`landing/index.html`**. `SEROTONIN_CONFIG.streetUrl` points to it; this route is used by the header group logo and all Back to the street buttons. When Serotonin is entered from the street, its `streetX` and `streetCamera` query parameters restore the character and camera on return. The header uses the supplied `edited-media/assets/Logo group.svg`. Do not substitute a guessed URL.

For a same-document group shell, the existing API remains available:

```js
window.Serotonin.enter({
  returnPosition: 42,
  soundEnabled: false,
  reducedMotion: false,
  onReturn(detail) {
    // Show the real group street and restore its position.
    // detail: { shopId, completed, adds, orders, returnPosition }
  }
});
```

Every exit dispatches `serotonin:return`. If an onReturn callback is provided it owns navigation; otherwise streetUrl is used. With neither configured, a neutral departure screen confirms the visit ended and offers Return to Reception. It does not invent a street. The optional `serotonin:enter` event calls the same entry API. A cross-origin iframe adapter is not assumed.

## Main files

| File | Role |
| --- | --- |
| shops/serotonin/index.html | Reception, common header, live/shop layouts, shared broadcast mount, cart drawer, typed reflection and receipt ending |
| shops/serotonin/style.css | 1920 × 1080 layout, exact artwork placement, fonts and scaled viewport |
| shops/serotonin/config.js | Products, consistent fictional VND prices, glitch intensity scale, 10-add whole-interface stutter, ending timing, original audio paths and streetUrl |
| shops/serotonin/artwork.js | Shared p5 stage, rotating rays/halftone, sequin gutters, TASTE-inspired collage and progressive glitch |
| shops/serotonin/print-treatment.js | Cached alpha-masked halftone, tracking marks, stretched type, seeded stamp/layout helpers |
| shops/serotonin/receipt.js | Full-screen purchased-item receipt, original tongue, two-colour product halftones, yellow movement/pointers and PNG export |
| shops/serotonin/taste-backgrounds.js | Seven original TASTE algorithms with palette and purchase-text hooks |
| shops/serotonin/ending-palette.js | One CSS colour family selected per visit |
| shops/serotonin/satisfaction.js | Successful-add peak and immediate decay |
| shops/serotonin/catalogue.js | Appended shuffled catalogue batches with virtual rows, search and canonical product IDs |
| shops/serotonin/app.js | Typed speech, chat, session continuity, cart/checkout, lifecycle, navigation and integration API |
| shops/serotonin/assets/redesign/ | Optimized WebP derivatives; original Illustrator SVGs remain unchanged |
| shared/fonts/ | Installed Commonsans and Britti Sans files copied for the local project |
| shops/serotonin/tests/experience.cjs | Browser interaction verification |
| shops/serotonin/tests/taste-restoration.cjs | Offline verification of original modes, purchases, meter and final CTA |
| shops/serotonin/tests/taste-restoration-results.json | Historical restoration verification before the latest meter/palette change |
| shops/serotonin/tests/halftone-update.cjs | Current meter, palette, purchase-data, export and cleanup checks |
| shops/serotonin/tests/halftone-update-results.json | Earlier meter and cycling-colour verification |
| shops/serotonin/tests/ending-session.cjs | Current ending order, fixed sessions, colour mapping and refresh checks |
| shops/serotonin/tests/ending-session-results.json | Previous automatic-CTA verification |
| shops/serotonin/tests/cta-white.cjs | Current manual CTA, add feedback and all seven white-effect backgrounds |
| shops/serotonin/tests/cta-white-results.json | Earlier colour/CTA verification |
| shops/serotonin/tests/purchase-threshold.cjs | Current cumulative confirmed-purchase ending boundary and reset checks |
| shops/serotonin/tests/impact-flow.cjs | Earlier impact/stutter checks; unconditional checkout-ending assertions are superseded |
| shops/serotonin/tests/impact-flow-results.json | Latest focused verification result |
| edited-media/…Asset-Map.md | Exact source-to-screen mapping and remaining gaps |

The supplied image layers are retained in `edited-media/assets/`; source product photographs are in `edited-media/images/`. The old shops/serotonin/assets PNGs remain for provenance and compatibility. A1 design material is untouched under `design-documents/A1-preserved/`. The 12 December A2 document is preserved in `design-documents/archive/`.

## Assets and decisions

Both green and purple character pose pairs exist and share identical canvas dimensions. The wallpaper SVG contained large transparent vertical padding; its runtime copy is cropped to the visible artwork. The logo, CRT and counter use optimized copies without changing the supplied sources. Original photo cutouts are resized for runtime use.

The latest user-provided Reference A/B sketches are adapted into the p5 renderer. Rays and halftone share one face-relative pivot and rotation. The gutters use cached fine grain, reflective round sequins and animated glints. The supplied Shopfront.svg is intentionally unused because the group owns the street.

The reference prices differ between the live and grid mockups. The current catalog uses one price per product in both views; Fishy clipsy is 23,000 VND against 50,000 VND, so its mathematically consistent discount label is 54%. All prices are fictional and editable in config.js. The repeating sold-out reference tiles are assigned accessible product labels in that catalog.

Commonsans-Regular and Britti Sans Regular/Bold are now bundled from the installed local files. The supplied Britti files identify themselves as Trial editions; keep that provenance when preparing any later publication.

Three improved A1 sounds remain integrated at 48 kHz and −3 dB peak. No new original A2 recordings were found. The three new A2 sound slots, final sound selection/provenance and lecturer's WAV plus OGG/MP3 preference remain pending. The student's individual reflection and peer evaluation remain separate.

## Validation

Run `node shops/serotonin/tests/taste-restoration.cjs` with Playwright installed. It defaults to the actual HTML file with networking offline. Optional variables: PLAYWRIGHT_MODULE, BROWSER_EXECUTABLE, A2_ROOT, OUTPUT_DIR and TASTE_BACKGROUND_SOURCE. The bundled original background fixture supports algorithm comparison without a network request. `palette-contrast.cjs` checks the final green-background product treatment. Current results/screenshots are listed in the restoration report. Older test files/results below refer to earlier iterations, including the superseded add-triggered ending.

## Authorship

Receptionist, host, logo, CRT, shelves, counter, wallpaper, sale components and product media were supplied by the student. Codex assisted with the runtime optimization, procedural backgrounds, interface code and tests. It did not replace the supplied characters with generated artwork. Original files and A1 documentation remain preserved. See THIRD_PARTY_NOTICES.md and the design document.

## Earlier focused verification

The five Livestream/Shop fixes were checked in the browser: 44 appended catalogue cycles, changing orders without immediate boundary duplicates, stable scroll position, two cycles updating one cart item, actual serrated artwork, matching plus controls and visible first-row ribbons. The test rendered at most 28 product cards and measured about 30 fps on this machine. The existing 15 interaction check groups also passed. Results are in `shops/serotonin/tests/shop-visuals-results.json` and `shops/serotonin/tests/results.json`; current screenshots are in `design-documents/images/shop-fixes/`. The existing shared-street integration and audio behavior are unchanged.

## Generative livestream update — 14 December, late evening

The stage uses one rotating texture for rays and dots. Dot diameter now follows a smooth exponential radial curve instead of a capped linear ramp; the independent stage glint overlay has been removed. The Shop sequin renderer remains separate in the gutters.

`livePacing` in `shops/serotonin/config.js` controls:

- Fictional chat (`chatRhythm`): sampled bursts of 220–480 ms, normal replies of 700–1,300 ms, and lulls of 1,900–3,200 ms.
- Featured products: 6,500–8,500 ms per deal.
- Host captions and aligned mouth animation: 3,000–4,200 ms per line, with 220–480 ms rests plus short mouth pauses.
- Collage regeneration: now 850–1,400 ms initially, up to 30% faster as cumulative adds increase. Promotional labels have a 170 ms scale/rotation impact entrance and faster sway; livestream item connectors are removed.

The collage has its own visit-seeded random generator. It samples continuous positions, rotations, scales and timing within safe zones; chooses different hooks, label styles and secondary cutouts; and increases decorative density with cumulative adds. Main price and name remain fixed. Reduced motion holds each composition until the featured product changes. All animations use the same session clock across full Live and Shop.

Verification: 17 viewer messages, 10 distinct collage plans and 94% host-speaking time observed over 19.2 seconds, at about 30 fps. Shared preview, typed chat, reduced motion, cart, checkout and 15-add ending passed with no browser or resource errors. See `shops/serotonin/tests/live-generative-results.json`. The host uses animated mouth poses and captions; no new voice recording or synthesized speech was added.

## Earlier TASTE adaptation — superseded ending layout

The student's selected TASTE source (`objects.js`, `typography.js`, `pointers.js`) and 11-second screen recording informed this update. Its luminance-based halftone cutouts, tracking squares/lines, stepped object changes and accumulated stretched typography are adapted to Serotonin's purple, lime and pink. TASTE source files remain unchanged. The dominant host, legible featured price, product name, buttons and caption keep their existing roles; decorative treatments stay in the right-hand promotion area.

- Price-burst supporting text now sits inside the solid centre. The yellow input focus outline is replaced by a pale-pink composer focus ring.
- Chat bubbles vary with message length and seeded width, including short reactions and longer thoughts. Old messages leave as complete bubbles; bursts alternate with lulls. The host makes a small speaking-only shake, disabled by reduced motion.
- Every successful add, including quantity increases, appends an immutable stamp containing the actual canonical product, its price at that moment, a seeded slogan and its sequence number. Removing items and completing the demo checkout do not erase it. Sold-out attempts add nothing.
- At the configured threshold (default 15), the live session stops and a separate p5 canvas prints every stamp in sequence. Purchase order and the visit seed determine layout, angles, ink treatment and slogans. Tracking lines connect additions; stepped cutout/ink changes and layered words echo TASTE without animating the CRT question or exit control.
- The pink CRT retains the original Signal Lost question, overnight reflection and street exit. The ending holds until exit. Pause print freezes a complete readable composition; Reduce motion shows the complete static poster. Save your print downloads a 1100 × 850 PNG with all stamps. This is an artwork recording cumulative adds, not a checkout bill.
- The print suspends in a hidden tab and stops on exit/pagehide. A new visit creates a fresh seed and empty add ledger. `Serotonin.getState()` exposes copied `imprints` and receipt diagnostics, without allowing callers to mutate internal stamps.

Focused verification: `shops/serotonin/tests/taste-receipt.cjs` covers input focus/send, varied chat timing and dimensions, speaking shake/reduced motion, shared preview/cart, removal/checkout persistence, 15-add ending, seeded composition, pause/resume, PNG export, held navigation and reset. Results: `shops/serotonin/tests/taste-receipt-results.json`. Screenshots and an example exported print: `design-documents/images/taste-receipt/`. Earlier result files are historical checks from earlier iterations, not fresh claims about this update.

## Direct-file rendering fix — retained in the current build

Opening local image files tainted the halftone canvas and threw on `getImageData`, preventing both the live stage and ending print from starting. `asset-loader.js` now uses `assets/file-assets.js` only for direct-file previews; it contains data-URL copies of the existing canvas images and three fonts. HTTP previews continue loading normal image files and `fonts.css`. The generated bundle keeps pixel sampling and PNG export origin-clean; it does not disable browser security. Regenerate it after changing the source assets/fonts with `python3 shops/serotonin/tools/build-file-assets.py`. p5's built-in diagnostic text is used in direct-file mode through its translation cache, avoiding an optional offline translation fetch.

Chat bubbles now draw one continuous SVG shape behind the text, replacing the separate white tail patch that covered the bottom-left characters. Width and height variation remain.

Verification: `shops/serotonin/tests/file-preview.cjs` runs with networking offline, opens the actual HTML file, checks all 32 product images for readable pixels, loads the three fonts, verifies live pixels, reaches the 15-stamp ending and saves a PNG. The full `taste-receipt.cjs` flow was also rerun using a file URL. Results and screenshots are saved under `shops/serotonin/tests/` and `design-documents/images/file-preview/`.

## Previous TASTE ending — superseded by the restoration above

The current ending replaces the earlier side-by-side poster/CRT layout. `config.js` exposes `ending.typeMs` (24 ms per character), `holdMs` (3,000 ms after the complete message), `transitionMs` (750 ms) and `backgroundMs` (6,500 ms per mode). Reduced motion shows the complete reflection immediately and keeps the 3-second hold, then displays all additions as a static composition. Time pauses in a hidden tab.

The original transparent `Tongue.PNG` is centred in the 1920 × 1080 receipt. Up to eight selected-item impressions jump around it at once; the renderer cycles through every add, including repeats. Numbered square trackers move on the tongue and connect to solid pixels of the items. Actual prices and seeded slogans accompany the cutouts. Original TASTE background modes are redaction, mosaic, shards, receipts, scatter, automata and rain, cycling in a visit-seeded order. Commonsans/Britti and purple/lime framing connect this scene to the shop. Save all items exports a separate complete arrangement containing every recorded addition.

The TASTE source folder remains unchanged. `shops/serotonin/taste-backgrounds.js` reuses its background algorithms with only the font family adjusted. The tongue was already present in A2's edited-media and is copied to runtime assets unchanged. It is included in the regenerated direct-file bundle, preserving offline rendering and PNG export.

Current verification: `node shops/serotonin/tests/ending-sequence.cjs` with Playwright installed; optional `PLAYWRIGHT_MODULE`, `BROWSER_EXECUTABLE`, `A2_URL` and `OUTPUT_DIR`. By default it opens the actual HTML file with networking offline. The successful run checked blackout, typing, a measured 3,000.6 ms hold, smooth transition, all 15 additions, tongue pointers, seven distinct background algorithms, pause/reduced motion, full PNG export, exit/reset and faster banners without live connectors. No browser errors or failed requests. Results: `shops/serotonin/tests/ending-sequence-results.json`; screenshots/export: `design-documents/images/taste-ending/`. Earlier test result files describe their own earlier iterations.

## Shared layout grid — 16 December 2026

`shops/serotonin/grid.css` defines the 1920 × 1080 composition with 12 columns, 72 px outer margins, 24 px gutters and 126 px columns. It loads after the existing visual styles. The composition scales proportionally with the window; these dimensions are design-space values.

- Header: group logo columns 1–2; Live/Shop columns 3–5; meter columns 6–8; controls columns 10–12.
- Live: stage and deals span columns 1–9, chat and composer columns 10–12. The artwork bleeds left to the canvas edge, and the chat background bleeds right. Deal cards use a nested two-column grid with a 24 px gap.
- Shop: centered content spans columns 2–11. Preview and vouchers span columns 2–4; catalogue spans columns 5–11. Three equal product columns share 24 px gaps; the catalogue alone scrolls.
- Reception dialogue spans columns 7–12. CTA copy spans the central four columns within the laptop. Receipt header/footer, scene tools and drawer controls share the outer alignment.
- Original artwork, animated backgrounds and receipt collage stay full bleed. No grid guide is shown in the visitor interface.

Verified offline in Chromium: Reception, Live, Shop, cart, CTA and Receipt; chat send, search, shared cart and ten-unit confirmation flow.

## IDNA team landing page — 16 December 2026

Open `index.html` at the A2 root (now opens the team street), or open `landing/index.html` directly. The existing Serotonin interior remains at `shops/serotonin/index.html`. All supplied SVGs are used directly, without replacing or modifying the original artwork.

The viewport is 1920 × 1080 and scales to the browser window. The world is 6051 × 1080. Layer order: Sky; Tam, Hleo, Nhan, Qa and Nabi storefronts; Street; Girl. Shop bottoms sit at world y=953. Girl enters from offscreen and settles at x=250 with feet at y=1040, matching the reference.

Hold Left/Right arrow keys (or on-screen arrow buttons) to accelerate. Releasing coasts a short distance with exponential friction, then stops. The camera tracks horizontally and is clamped to both street ends. Passing a shop lights that storefront; Space or the named bottom button enters it. Information and instructions pause movement; focus loss clears held inputs. Reduced motion removes decorative sway and skips the introductory glide.

The Info window contains the supplied IDNA / SCP 067 project information, SDG 12 copy, selected quote and concept/CTA. The hamburger opens play instructions. Both windows can be dragged or moved with arrow keys while their titlebar is focused, scroll on small screens, and close with Escape.

### Team integration

Edit the five `url` entries in `landing/landing-config.js` when team experiences are ready. Qa is connected to `index.html` (Serotonin); the other four routes remain `null` because no working experience paths were supplied. Their doors show a Coming soon window and return to the same street position. No placeholder interior is presented as a completed team experience.

The landing page appends `returnTo` (the street URL with position), `streetX`, and `streetCamera` to an experience URL. Other team shops can link their exit to `returnTo`; validate the destination against the team's own site before using it. Serotonin uses only the bounded numeric coordinates to construct its local landing route. The pre-existing `onReturn` integration callback still takes precedence when provided.

Files: `landing/index.html` (scene and panels), `landing/landing.css` (layout and styles), `landing/landing.js` (movement/camera/input/panels), `landing/landing-config.js` (world geometry and shop routes).

Verification: `shops/serotonin/tests/landing-results.json` records the completed five-shop traversal, acceleration/coasting, world/camera bounds, modal input handling, Serotonin entry and both return paths, and a 390 px information panel. Browser errors and failed local requests: none. Screenshots are in `design-documents/images/landing/`.
