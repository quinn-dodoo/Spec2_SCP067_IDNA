# WISHIFY

Created by Trần Thanh Tâm for IDNA. The first storefront uses the ID `tam`.

From the repository root, run `python3 -m http.server 8000` and open [the street](http://localhost:8000/). Move right until Wishify glows, then press Space. The shop also opens [directly](http://localhost:8000/shops/wishify/).

Hold a bottle to sample it. Choose **Click to claim** and either join your palms with camera tracking enabled or hold the golden orb. A free refill starts the factory. Move to distort the scene, then pause or lower both hands to see the receipt. **Save PNG** downloads your portrait. The IDNA logo and **Back to the street** links restore your position.

This is a static site. It uses the team's shared fonts and the local MediaPipe files in [assets/vision](assets/vision/). Camera tracking needs HTTPS or localhost. The portrait uses gesture coordinates and shop artwork. It contains no webcam frames.

## Code

All of WISHIFY's code is in [sketch.js](sketch.js), which `index.html` loads. The file runs in twelve parts, in this order. Each part keeps its state inside a single module, and the work is done by small named functions, generally under 15 lines.

| Part | What it does |
| --- | --- |
| 1 | Wish colours and motifs, all sound playback, music and the shopkeeper's voice (`wishEffects`) |
| 2 | The perfume spray and the pieces that follow the pointer (`wishSpray`) |
| 3 | The charms that orbit the hands and the bloom when a wish is granted (`desire`) |
| 4 | The desire portrait printed on the receipt (`wishPrint`) |
| 5 | The temple's generative paths and web, and the pop-up offers (`createRitualArt`, `notificationRush`) |
| 6 | The blessing factory that copies the character (`createFactory`) |
| 7 | The temple canvas: transition, sky, shrine, casting, melt and bursts (`ritual`) |
| 8 | The receipt, its hidden costs and the promise (`createReflection`) |
| 9 | The overload timer and lowering both hands to finish (`createOverload`) |
| 10 | The camera, hand tracking, the golden orb and the free refill (`prayer`) |
| 11 | The shop: bottles, dialogue, menu and the opening |
| 12 | Interface sounds for every button |

The stage is 16:9 and fills the window; its layout follows the IDNA grid at 1920 × 1080. Animation runs with `requestAnimationFrame`.

## License

WISHIFY's code is free software under the GNU General Public License 3.0, covered by the group's [LICENSE](../../LICENSE) at the top of the repository. The MediaPipe Tasks Vision files in [assets/vision](assets/vision/) are unmodified and released under the Apache License 2.0 ([LICENSE](assets/vision/LICENSE), [NOTICE](assets/vision/NOTICE)). The code was written with AI assistance (Claude) for code, mathematics and physics; all AI output was reviewed and edited by Tran Thanh Tam.

## Sound

Every sound is a WAV file in [sounds](sounds/), played through Web Audio. Each file is 48 kHz, trimmed, faded and peak-normalised to −3 dBFS, with its raw source in `sounds/raw/`. See [sounds/README.md](sounds/README.md) for the technical check of every file. The files load after the first click or key press. Buttons have their own glassy interface sounds, and a background loop made from code ("Boutique Daydream") plays in the shop, and a light wind blows as the opening clouds part; both are in [sounds/README.md](sounds/README.md#interface-sounds-and-background-music). **Sound on/off** in the menu mutes them all, music included.

| File | When it plays |
| --- | --- |
| `wishes/<wish>/<wish>-start.wav` | You start holding a bottle |
| `wishes/<wish>/<wish>-sample.wav` | The sample is full |
| `scenes/wish-purchase.wav` | You enter the temple, the wish is granted, or you take the free refill |
| `wishes/<wish>/<wish>-cast.wav` | The wish is cast |
| `wishes/<wish>/<wish>-multiply.wav` | A burst, a closed window, or a factory copy |
| `wishes/<wish>/<wish>-notify.wav` | Each notification window (at a random pitch) |
| `wishes/<wish>/<wish>-advert.wav` | Adverts during the overload |
| `wishes/<wish>/<wish>-overload.wav` | The system overload begins |
| `scenes/shop-to-temple.wav` | The shop folds into the temple |
| `scenes/temple-ready.wav` | The temple is ready for your hands |
| `scenes/click-burst.wav` | A click bursts the scene or a notification window |
| `scenes/overload-glitch.wav` | The overload melt |
| `scenes/receipt-print.wav` | The noise stops and the receipt appears |
| `voice/shopkeeper-voice.wav` | Loops while the shopkeeper's words are typing (not while you hold a bottle). The Serotonin Club's host voice, 18 semitones lower (about 980 Hz down to 345 Hz), slowed to 75%, compressed so it stays even, no reverb, peak normalised to −3 dBFS |
