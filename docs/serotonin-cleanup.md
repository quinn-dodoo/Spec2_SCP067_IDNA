# Serotonin cleanup, 19 December 2026

Starting commit: `8dc870d6e49fc3af854901a4e748162140e6d85b`. The working tree was clean on `main`, with no incoming changes when work began.

## Changes

- Removed 146 overridden CSS declarations and unused rules from earlier CTA and info-panel layouts. Both stylesheets now total 40,888 bytes, down from 44,455 bytes (8%). Rules remain in cascade order, one per line, with section comments.
- Shortened the concept and instructions. Removed the nested invitation box, decorative panel gradient and blurred modal shadow. The invitation now sits directly in the text. Artwork, branded buttons and sale effects retain the supplied design.
- Removed repetitive checkout wording and the vague settings introduction. “View item” names the featured-product action; “Confirm order” now matches the instructions.
- Reused number formatters and product lookup maps. Grouped static button bindings and added short comments at the scene, audio, chat, cart and ending boundaries.
- Corrected view-button state semantics to `aria-pressed`. Kept all existing assets, routes, original background algorithms and attribution files.

## Verification

PASS for the changed scope:

- 4,248 element/pseudo-element computed-style comparisons against the starting commit across reception, live, shop and ending. No artwork-layout differences; utility-panel changes reviewed separately.
- `tests/shop-cleanup.cjs`: desktop and 390px-wide info panel; drag and keyboard movement; settings; chat; view switching; search; bounded catalogue rows; voucher totals; order confirmation; CTA; downloadable receipt; return callback. No browser errors or missing HTTP resources.
- `tests/cart-reminder.cjs`: hidden at nine additions, shown at ten, dismiss/reset, reduced motion, view switching and failure cleanup.
- `tests/purchase-threshold.cjs`: seven then two confirmed units keep the shop active; the tenth confirmed unit triggers failure. Removed items do not count. Receipt and reset checks passed.
- All seven TASTE backgrounds rendered multiple frames on exportable canvases.
- Screenshots of info, mobile info, shop, checkout, CTA and receipt reviewed locally. JavaScript syntax and whitespace checks passed.

These checks cover the current experience. Earlier test scripts that describe superseded automatic-ending behavior were not treated as the current specification. No field performance scores are claimed.

The anti-slop guidance was applied as a filter, using the supplied artwork as the design reference. Intentional neon, animated sale graphics and fictional chat remain. Code changes follow the user's explicit cleanup request; the reference's comment-only default was not used to limit that request.
