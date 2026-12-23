# THE SEROTONIN CLUB

Created by Nguyen Hoang Quynh Anh · s4184957 for IDNA. COMM2754 · 26t3 · A2w09. Version 1.2 · 23 December 2026. The storefront uses the ID `qa`.

From the repository root, run `python3 -m http.server 8000` and open [the street](http://localhost:8000/). Move until Serotonin glows, then press Space. The shop also opens [directly](http://localhost:8000/shops/serotonin/). No installation or build step is required.

Choose **Watch livestream**, browse **Shop**, and add things with **+** or **Buy now**. Open your cart and **Confirm order**. Buy as much as you want. See what happens. All purchases are fictional; no payment or personal details are collected.

After the connection ends, read the message and choose **See receipt**. Click an item to dissolve it into pixels and let it reappear somewhere else. **Pause artwork** holds the composition; **Save receipt** downloads it. The menu controls sound, reduced motion and a new session. The IDNA logo and **Back to the street** restore your street position.

This is a static site using the team's shared fonts and artwork. The IDNA loading screen stays until the pictures, sounds and fonts are ready. If a file fails, choose **Retry**. Sound starts enabled, though the browser may need your first click or key press before it can play.

## Code

[sketch.js](sketch.js) contains eleven parts in their execution order. Each drawing or interaction module keeps its own state. Small named functions handle individual steps; drawing sequences and scene controllers sometimes remain longer.

| Part | What it does |
| --- | --- |
| 1 | Product prices, timings, session seed and return position |
| 2 | Product rows and images in the shop |
| 3 | Receipt printing and halftone treatment |
| 4 | Seven generative backgrounds adapted from TASTE |
| 5 | Receipt colour palettes |
| 6 | The shopping excitement meter |
| 7 | Receipt composition, square pointers, pixel dissolution, relocation and PNG export |
| 8 | The livestream host and changing product collage |
| 9 | The list of pictures needed before reception opens |
| 10 | Reception, dialogue, music, voices, shopping, checkout, glitch and the ending |
| 11 | The information panel and settings menu |

[index.html](index.html) loads the page, [assets/loader.js](assets/loader.js) prepares media, and [assets/vendor/p5.min.js](assets/vendor/p5.min.js) draws the animated canvases. [styles.css](styles.css) styles the scenes and [layout.css](layout.css) sets the grid and panel placement. The `assets` folder also holds artwork, direct file preview bundles and library notices. `tools` rebuilds the preview bundles; `tests` contains optional browser checks used during development.

The stage is 1920 × 1080 and scales to fit the window without stretching. Use the browser's fullscreen command for presentation. The grid has 12 columns, 24 px gutters and 72 px margins. Canvas animation targets 30 fps; actual delivery depends on the browser and device.

The receipt adapts my earlier [TASTE](https://github.com/quinn-dodoo/TASTE) project: tongue composition, object placement, square pointers, halftone treatment and background modes. Serotonin connects these to confirmed purchases, changing palettes, clickable dissolution and relocation.

## License

Serotonin's code is free software under the GNU General Public License 3.0, covered by the group's [LICENSE](../../LICENSE) at the top of the repository. p5.js retains its [LGPL 2.1 license](assets/licenses/p5-LGPL-2.1.txt), [dependency notices](assets/licenses/p5-dependencies.txt) and [source archive](assets/vendor/p5-2.4.0-source.tar.gz). The TASTE background code retains Tommy Ettinger's [CC0](assets/licenses/CC0-1.0.txt) attribution. See [credits](assets/CREDITS.md) for sources and media licensing notes.

Code development and cleanup used OpenAI Codex for JavaScript, CSS, calculations, audio handling and testing. AI assisted sections were edited during development and this refactor; short comments identify selected calculations and complex behavior. The artwork, concept and Serotonin sound exports were supplied by Nguyen Hoang Quynh Anh. Font and media permissions remain separate from the code license.

## Sound

WAV recordings are grouped by use in [sounds](sounds/). They are decoded before the loading screen clears. **Sound on/off** mutes music, voices and effects together. Music plays in reception and the livestream; the CTA has no background music. Receipt ambience loops while its artwork is open.

| File | When it plays |
| --- | --- |
| `music/serotonin-reception-bgm.wav` | Reception background music |
| `music/serotonin-bgm.wav` | Livestream and online shop background music |
| `voice/host-barking.wav` | While reception dialogue types; a higher pitched loop for the livestream host |
| `scenes/swoosh.wav` | The reception shelves slide in |
| `scenes/pop.wav` | Each reception sale banner lands |
| `scenes/walking.wav` | The receptionist walks in; stops when she stops |
| `scenes/add-to-cart.wav` | An item enters the cart |
| `scenes/chot-don.wav` | An order is confirmed below ten cumulative items |
| `scenes/noise.wav` | Shopping distortion grows from the fourth addition |
| `scenes/beep.wav` and `scenes/connection-lost.wav` | Connection failure at ten confirmed items; replaces the order sound |
| `scenes/words-typing.wav` | The CTA message types |
| `receipt/receipt-ambience.wav` | Continuous receipt ambience |
| `receipt/receipt-blip.wav` | Clicking a receipt item, with pitch variation |
| `ui/*.wav` | Button, hover, panel and navigation sounds shared with Tran Thanh Tam's Wishify |

The source noise recording is preserved in the personal backup; this site uses its ten second loop excerpt. Interface recordings are copied into this shop so Serotonin can run in the individual submission without the Wishify folder.

Contact and project updates: [quinn-dodoo on GitHub](https://github.com/quinn-dodoo) · [IDNA repository](https://github.com/quinn-dodoo/Spec2_SCP067_IDNA).
