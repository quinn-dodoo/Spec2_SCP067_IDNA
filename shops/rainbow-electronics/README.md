# Rainbow Electronics

Version 2.0 · 22 December 2026 · COMM2754 Assignment 2, Week 8  
Đặng Trí Nhân · s4012968 · RMIT University Vietnam

## Run the shop

Start a static web server at the repository root so the shop can load the shared IDNA controls. With Python 3 installed, run `python -m http.server 8000 --bind 127.0.0.1` and open [the street](http://127.0.0.1:8000/landing/index.html) or [Rainbow Electronics](http://127.0.0.1:8000/shops/rainbow-electronics/index.html). No build step is required.

Use a 1920 × 1080 display, 100% zoom and F11 for the intended presentation. The p5 canvas fits the viewport and targets 30 fps. Fast sequences of purchases may run slower on some systems. With reduced motion enabled, the counter skips the entrance and displays dialogue immediately.

## Controls

1. Select a reply or the TV. Click a line to complete it. The first click, tap or keypress unlocks browser audio.
2. Move the pointer, drag or use the arrow keys. Press, tap or hold Space to bend the index finger.
3. Wait for the number on the cart. Select the cart to accept an offer. Watch the fingertip, then the hand and arm.
4. Select Reception or press Escape. Re-enter to see the same purchases. Select the IDNA mark from either scene to return to the street. Opening the logo in a new tab uses the position passed in by the street.
5. Open Info for the concept and controls. The menu toggles sound, replays the dialogue and accepts local product images. Images stay on the device.

## Files and documentation

- [Design document](../design-documents/COMM2754-26t3-s4012968-A2w08-RainbowElectronics-DesignDocument.html) and [Markdown source](../design-documents/COMM2754-26t3-s4012968-A2w08-RainbowElectronics-DesignDocument.md) include the A1 record, A2 decisions, screen captures and test results. Keep the images beside both documents.
- `sketch.js` manages the pose, type, notifications and damaged display. `products.js` processes the nine original photographs. The JPEGs are listed in `products/catalog.json`. The file preview uses a second, embedded copy of the same photographs.
- `reception/` handles the shop, dialogue, scene transitions, bead curtain, signal and audio playback. `assets/` holds the editable illustrations. [Sound sources](SOUND-SOURCES.md) maps the six scene cues to their source material. The six scene WAVs match the masters in designed-sounds. The additional voice and control cues are part of the shared shop interface.
- The seven numbered frames in edited-media show the opening, TV focus, intact arm, first purchase, late purchases, return and Info panel in that order.

## Credits and licence

Original project code is released under GNU GPL version 3, covered by the group's [LICENSE](../../LICENSE) at the top of the repository. Third-party libraries, fonts, the IDNA identity and media retain their own terms. Contact Đặng Trí Nhân through RMIT Teams using s4012968.

- Đặng Trí Nhân directed the work and supplied the product photos, sound library and A1 source material. OpenAI Codex assisted with development, revisions, audio editing, documentation and testing. The receptionist voice and interface sounds are credited separately in [Sound sources](SOUND-SOURCES.md).
- The IDNA team supplied the logo, control artwork and typography through its Illustrator file and shared style guide. The shared type files are Commonsans Regular and Britti Sans Trial Regular and Bold. Confirm redistribution rights before public release. See the [team font notes](https://github.com/quinn-dodoo/Spec2_SCP067_IDNA/blob/main/THIRD_PARTY_NOTICES.md).
- Lauren Lee McCarthy, the p5.js contributors and the Processing Foundation. [p5.js 2.4.0 source](https://github.com/processing/p5.js/tree/v2.4.0) and [LGPL 2.1](licenses/LGPL-2.1-p5js.txt). Local browser library in vendor.
- Ma Shan Zheng Project Authors (2018). [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng) supplies the four glyph outlines in the artwork. [SIL OFL 1.1](licenses/OFL-MaShanZheng.txt).
- Renick Bell’s easyDesignDoc 0.5.1 (GPL-3.0-or-later) generated the HTML report. The embedded Roboto typeface is covered by the [Roboto licence](licenses/OFL-Roboto.txt).
