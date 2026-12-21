# WISHIFY

Created by Trần Thanh Tâm for IDNA. The first storefront uses the ID `tam`.

From the repository root, run `python3 -m http.server 8000` and open [the street](http://localhost:8000/). Move right until Wishify glows, then press Space. The shop also opens [directly](http://localhost:8000/shops/wishify/).

Hold a bottle to sample it. Choose **Click to claim** and either join your palms with camera tracking enabled or hold the golden orb. A free refill starts the factory. Move to distort the scene, then pause or lower both hands to see the receipt. **Save PNG** downloads your portrait. The IDNA logo and **Back to the street** links restore your position.

This is a static site. It uses the team's shared fonts and the local MediaPipe files in [assets/vision](assets/vision/). Camera tracking needs HTTPS or localhost. The portrait uses gesture coordinates and shop artwork. It contains no webcam frames.

## Sound

Every sound is a WAV file in [sounds](sounds/), played through Web Audio. Each file is 48 kHz, trimmed, faded and peak-normalised to −3 dBFS, with its raw source in `sounds/raw/`. See [sounds/README.md](sounds/README.md) for the technical check of every file. The files load after the first click or key press. Buttons have their own glassy interface sounds, and a background loop made from code ("Boutique Daydream") plays in the shop, and a light wind blows as the opening clouds part; both are in [sounds/README.md](sounds/README.md#interface-sounds-and-background-music). **Sound on/off** in the menu mutes them all, music included.

| File | When it plays |
| --- | --- |
| `<wish>/wishify-<wish>-start.wav` | You start holding a bottle |
| `<wish>/wishify-<wish>-sample.wav` | The sample is full |
| `wishify-purchase.wav` | You enter the temple, the wish is granted, or you take the free refill |
| `<wish>/wishify-<wish>-cast.wav` | The wish is cast |
| `<wish>/wishify-<wish>-multiply.wav` | A burst, a closed window, or a factory copy |
| `<wish>/wishify-<wish>-notify.wav` | Each notification window (at a random pitch) |
| `<wish>/wishify-<wish>-advert.wav` | Adverts during the overload |
| `<wish>/wishify-<wish>-overload.wav` | The system overload begins |
| `transition.wav` | The shop folds into the temple |
| `game-start.wav` | The temple is ready for your hands |
| `pop.wav` | A click bursts the scene or a notification window |
| `datamosh.wav` | The overload melt |
| `notification_end.wav` | The noise stops and the receipt appears |
| `shopkeeper-voice.wav` | Loops while the shopkeeper's words are typing (not while you hold a bottle). The Serotonin Club's host voice, 18 semitones lower (about 980 Hz down to 345 Hz), slowed to 75%, compressed so it stays even, no reverb, peak normalised to −3 dBFS |
