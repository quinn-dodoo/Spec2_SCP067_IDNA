# WISHIFY sounds

Every sound the shop plays is in this folder, sorted by what it does. Each sound has an **edited** file (the one the game loads) and the **raw** file it was made from, at the same path inside `raw/`. File names are lower case with hyphens and say when the sound plays.

| Folder | What is in it |
| --- | --- |
| `music/` | `boutique-daydream.mp3`, the shop's background loop |
| `ambience/` | `intro-wind.wav`, the wind under the opening clouds |
| `voice/` | `shopkeeper-voice.wav`, the shopkeeper's murmur while she types |
| `ui/` | Interface sounds for buttons and panels |
| `scenes/` | One sound for each moment of the story: entering the temple, the purchase, bursts, the overload, the receipt |
| `wishes/` | Seven sounds for each of the seven wishes, one folder per wish (`wishes/<wish>/<wish>-<event>.wav`) |
| `raw/` | The raw files, in the same folders with the same names |

## Technical specification

| Requirement | How it is met |
| --- | --- |
| Format `.wav`, `.ogg` or `.mp3` | Edited files are WAV (PCM, 24-bit), except the music, which the game streams as a light MP3 (`music/boutique-daydream.mp3`, 192 kb/s) checked to the same spec after decoding. Raw files keep their original format (WAV or OGG); the interface sounds, wind and music are raw synth renders in 32-bit float WAV, so nothing in them is clipped even where they go over 0 dBFS. |
| 48 kHz sample rate | All edited and raw files are 48 kHz. |
| Mono or stereo | Mono, except `music/boutique-daydream.mp3` and `ambience/intro-wind.wav`, which are stereo. |
| Raw and edited files | `raw/` holds every original as received or rendered, in the same folders as the edited files. |
| Normalised to −3 dB | Every edited file peaks at −3.00 dBFS (sample peak; the decoded MP3 at −3.01). |
| Noise-free, proper envelopes | DC offset and rumble below 20 Hz removed. The quietest frames of every file were checked for broadband hiss (none found). The wind is shaped noise on purpose and fades out completely. Each file starts with a 0.5–10 ms raised-cosine fade-in and ends with a 10–80 ms fade-out, so nothing clicks. |
| No clipping | No clipped samples in any edited file. |
| No silence at the start or end | Trimmed at −60 dBFS. Digital silence (below −80 dBFS) is at most 3.4 ms at the start and 16.6 ms at the end, and only inside the fades. |
| Appropriate dynamics | No extra compression was added. Crest factor 7.3–24.4 dB. The short-term loudness range of each file is in the table below; it is widest for the short interface hits, which ring out and decay to nothing. |

The game plays each file at the level it was mixed at: `sketch.js` holds a small gain trim for the shop's original sounds and a set level for the sounds made later.

## Where each sound plays

| File | When it plays |
| --- | --- |
| `music/boutique-daydream.mp3` | "Boutique Daydream", the background loop in the shop (fades out in the temple) |
| `ambience/intro-wind.wav` | The opening clouds part: the first gust leans left with the west clouds, the second right with the east ones |
| `voice/shopkeeper-voice.wav` | Loops while the shopkeeper's words are typing (not while you hold a bottle) |
| `ui/ui-hover.wav` | The pointer moves onto a button (mouse only, at most every 70 ms) |
| `ui/ui-click.wav` | An ordinary press: menu items, replies, Order details, Back to shop, street links |
| `ui/ui-confirm.wav` | A choice that moves you on: Use camera, Use the orb instead, Double it for free, Keep playing, View receipt, Save PNG |
| `ui/ui-panel-open.wav` | A panel opens: menu, search, the ⓘ guide, the claim panel (after Purchase), the enlarged portrait |
| `ui/ui-panel-close.wav` | A panel closes: its close button, Esc, or a click outside the guide |
| `ui/ui-sound-on.wav` / `ui/ui-sound-off.wav` | **Sound on / off** in the menu (the off sound still plays once) |
| `scenes/shop-to-temple.wav` | The shop folds into the temple |
| `scenes/temple-ready.wav` | The temple is ready for your hands |
| `scenes/wish-purchase.wav` | You enter the temple, the wish is granted, or you take the free refill |
| `scenes/click-burst.wav` | A click bursts the scene or a notification window |
| `scenes/overload-glitch.wav` | The overload melt begins |
| `scenes/receipt-print.wav` | The noise stops and the receipt appears |
| `wishes/<wish>/<wish>-start.wav` | You start holding a bottle |
| `wishes/<wish>/<wish>-sample.wav` | The sample is full |
| `wishes/<wish>/<wish>-cast.wav` | The wish is cast |
| `wishes/<wish>/<wish>-multiply.wav` | A burst, a closed window, or a factory copy |
| `wishes/<wish>/<wish>-notify.wav` | Each notification window (at a random pitch) |
| `wishes/<wish>/<wish>-advert.wav` | Adverts during the overload |
| `wishes/<wish>/<wish>-overload.wav` | The system overload begins |

The seven wishes are `beauty`, `belong`, `body`, `fame`, `happy`, `love` and `peace`.

## How the newer sounds were made

The interface sounds, the wind and the music were made from code for WISHIFY with a Python synthesis script (numpy, scipy and soundfile). It wrote each raw render to `raw/` and each edited file to the matching folder, using the steps below.

The palette follows the shop: glassy perfume-bottle chimes and bubbles in A major. The music is a slow, glossy Y2K dream-pop loop at 84 BPM: a soft detuned pad over a bass line that walks down A–G♯–F♯–E–D–C♯–B (Amaj9, G♯m7, F♯m9, Emaj9, Dmaj7♯11, C♯m9, B9sus4, B), a glass-bell arpeggio with a ping-pong delay, finger snaps, soft swung hats, and a perfume spritz with a sparkle run at the end of each 8 bars. The drums come in at bar 5, so each pass starts quietly. The reverb and pad tails of the last bar are wrapped onto the first, so the loop has no seam. The file carries 200 ms of the loop's end before it and 300 ms of its start after it, so the loop points (0.200–45.914 s) stay seamless even if an MP3 decoder shifts the audio.

The music and the wind are fetched as the page opens, and the music is queued at once, so it starts the moment the browser lets sound play, with a 0.35 s fade-in. Browsers hold back sound until the visitor clicks or presses a key on the site; where they already allow it (for example after a click on the landing page in Chrome), the wind plays with the clouds and the music starts straight away. Otherwise the music starts on the first click and the wind is skipped, so it never plays late. It dips to 62% while the shopkeeper talks, fades out in the temple, comes back where it stopped when you return to the shop, and pauses while the tab is hidden. **Sound on/off** stops and restarts it.

Levels: the interface sounds sit about 3–10 LU under the wish sounds (around −34 to −37 LUFS momentary in game, hover −44), and the music about 10 LU under them (around −39 LUFS).

## Processing

1. Decode the raw file at 48 kHz (OGG sources decoded to PCM).
2. Remove DC offset; 20 Hz high-pass (2nd-order, zero-phase).
3. Trim the start and end where the level falls below −60 dBFS (relative to the final −3 dBFS peak).
4. Apply a raised-cosine fade-in and fade-out.
5. Normalise the sample peak to −3.00 dBFS and write 24-bit PCM WAV.

The per-wish sounds and `scenes/wish-purchase.wav` were rendered from the shop's original Web Audio synth code; those renders are in `raw/`. The shopkeeper voice comes from The Serotonin Club's host voice (`raw/voice/shopkeeper-voice-source.wav`). It was lowered 18 semitones (about 980 Hz to 345 Hz), slowed to 75%, compressed so it stays even, with no reverb (`raw/voice/shopkeeper-voice-pitched.wav`). The game loops the body between its fades (0.010–11.925 s).

## File check

Peak in dBFS. Silence is digital silence (below −80 dBFS) at the start / end, in ms. Dynamics are crest factor / loudness range, in dB.

| Edited file | Raw file | Format | Length | Peak | Clipped runs | Silence | Dynamics | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ambience/intro-wind.wav` | `raw/ambience/intro-wind.wav` (32-bit float render) | 48 kHz / 24-bit / stereo | 3.56 s | -3.00 | 0 | 3.4 / 16.6 | 15.2 / 30.2 | Wind under the opening clouds: two soft, warm gusts (mostly 180–600 Hz, rolled off above 1.5 kHz), the first leaning left, the second right. Shaped noise on purpose; no hiss floor. Played at 0.12. Normalised from 0.0 dBFS |
| `music/boutique-daydream.mp3` | `raw/music/boutique-daydream.wav` (32-bit float render) | 48 kHz / MP3 192 kb/s / stereo | 46.21 s | -3.01 | 0 | 0.0 / 0.6 | 12.6 / 5.7 | The copy the game streams (1.1 MB). Gain set so the decoded MP3 peaks at -3.00 dBFS; peak and silence measured on the decoded audio. Loop 0.200–45.914 s. Normalised from -6.6 dBFS |
| `scenes/click-burst.wav` | `raw/scenes/click-burst.wav` | 48 kHz / 24-bit / mono | 0.04 s | -3.00 | 0 | 0.1 / 1.7 | 10.8 / 0.0 | Abrupt start faded in |
| `scenes/overload-glitch.wav` | `raw/scenes/overload-glitch.wav` | 48 kHz / 24-bit / mono | 4.27 s | -3.00 | 0 | 2.0 / 5.5 | 7.3 / 24.5 | Normalised from -3.8 dBFS |
| `scenes/receipt-print.wav` | `raw/scenes/receipt-print.wav` | 48 kHz / 24-bit / mono | 1.29 s | -3.00 | 0 | 0.8 / 5.9 | 10.4 / 23.8 | Abrupt ending faded out |
| `scenes/shop-to-temple.wav` | `raw/scenes/shop-to-temple.wav` | 48 kHz / 24-bit / mono | 1.79 s | -3.00 | 0 | 0.5 / 5.1 | 15.2 / 13.1 | Abrupt start faded in |
| `scenes/temple-ready.wav` | `raw/scenes/temple-ready.ogg` | 48 kHz / 24-bit / mono | 0.88 s | -3.00 | 0 | 0.4 / 8.1 | 24.4 / 20.8 | Normalised from -3.6 dBFS |
| `scenes/wish-purchase.wav` | `raw/scenes/wish-purchase.wav` | 48 kHz / 24-bit / mono | 1.62 s | -3.00 | 0 | 0.7 / 6.0 | 15.4 / 29.0 | Normalised from -3.5 dBFS |
| `ui/ui-click.wav` | `raw/ui/ui-click.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 0.28 s | -3.00 | 0 | 0.1 / 10.5 | 17.3 / 38.8 | Press bubble. Played at 0.155. Normalised from 2.6 dBFS |
| `ui/ui-confirm.wav` | `raw/ui/ui-confirm.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.1 / 7.8 | 15.8 / 37.6 | Two bells, A6 then E7. Played at 0.094. Normalised from 5.9 dBFS |
| `ui/ui-hover.wav` | `raw/ui/ui-hover.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 0.18 s | -3.00 | 0 | 0.1 / 6.2 | 16.8 / 28.0 | Hover tink (E7). Played at 0.065. Normalised from 1.5 dBFS |
| `ui/ui-panel-close.wav` | `raw/ui/ui-panel-close.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 0.78 s | -3.00 | 0 | 0.4 / 7.4 | 15.2 / 41.8 | Falling sparkle. Played at 0.087. Normalised from 2.2 dBFS |
| `ui/ui-panel-open.wav` | `raw/ui/ui-panel-open.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 1.00 s | -3.00 | 0 | 0.5 / 8.0 | 13.8 / 43.1 | Rising A-major sparkle and spritz. Played at 0.076. Normalised from 6.7 dBFS |
| `ui/ui-sound-off.wav` | `raw/ui/ui-sound-off.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 0.39 s | -3.00 | 0 | 0.1 / 6.8 | 15.1 / 36.6 | Sound off, B6 slides to E6. Played at 0.119. Normalised from 0.6 dBFS |
| `ui/ui-sound-on.wav` | `raw/ui/ui-sound-on.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 0.39 s | -3.00 | 0 | 0.1 / 8.1 | 14.1 / 40.6 | Sound on, E6 slides to B6. Played at 0.122. Normalised from 0.0 dBFS |
| `voice/shopkeeper-voice.wav` | `raw/voice/shopkeeper-voice-source.wav (source), raw/voice/shopkeeper-voice-pitched.wav (pitch and tempo edit)` | 48 kHz / 24-bit / mono | 11.94 s | -3.00 | 0 | 0.2 / 0.2 | 13.3 / 11.8 | Looping voice: 10 ms fade in/out around a seamless loop body |
| `wishes/beauty/beauty-advert.wav` | `raw/wishes/beauty/beauty-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 6.6 | 14.3 / 21.4 | Normalised from -9.9 dBFS |
| `wishes/beauty/beauty-cast.wav` | `raw/wishes/beauty/beauty-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.5 / 6.0 | 11.5 / 24.0 | Normalised from -9.8 dBFS |
| `wishes/beauty/beauty-multiply.wav` | `raw/wishes/beauty/beauty-multiply.wav` | 48 kHz / 24-bit / mono | 0.37 s | -3.00 | 0 | 0.5 / 5.8 | 15.8 / 21.4 | Normalised from -6.5 dBFS |
| `wishes/beauty/beauty-notify.wav` | `raw/wishes/beauty/beauty-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.7 / 5.0 | 15.3 / 24.3 | Normalised from -12.7 dBFS |
| `wishes/beauty/beauty-overload.wav` | `raw/wishes/beauty/beauty-overload.wav` | 48 kHz / 24-bit / mono | 2.01 s | -3.00 | 0 | 0.6 / 10.1 | 20.4 / 21.3 | Normalised from -8.9 dBFS |
| `wishes/beauty/beauty-sample.wav` | `raw/wishes/beauty/beauty-sample.wav` | 48 kHz / 24-bit / mono | 1.72 s | -3.00 | 0 | 0.5 / 5.7 | 16.0 / 25.9 | Normalised from -4.0 dBFS |
| `wishes/beauty/beauty-start.wav` | `raw/wishes/beauty/beauty-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.5 / 6.2 | 20.7 / 17.2 | Trimmed and faded |
| `wishes/belong/belong-advert.wav` | `raw/wishes/belong/belong-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 7.0 | 12.8 / 23.6 | Normalised from -11.3 dBFS |
| `wishes/belong/belong-cast.wav` | `raw/wishes/belong/belong-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.4 / 6.0 | 11.7 / 23.7 | Normalised from -9.6 dBFS |
| `wishes/belong/belong-multiply.wav` | `raw/wishes/belong/belong-multiply.wav` | 48 kHz / 24-bit / mono | 0.37 s | -3.00 | 0 | 0.5 / 6.1 | 15.7 / 21.8 | Normalised from -6.7 dBFS |
| `wishes/belong/belong-notify.wav` | `raw/wishes/belong/belong-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.7 / 5.3 | 15.3 / 24.3 | Normalised from -12.7 dBFS |
| `wishes/belong/belong-overload.wav` | `raw/wishes/belong/belong-overload.wav` | 48 kHz / 24-bit / mono | 2.00 s | -3.00 | 0 | 0.6 / 10.1 | 20.7 / 19.4 | Normalised from -8.6 dBFS |
| `wishes/belong/belong-sample.wav` | `raw/wishes/belong/belong-sample.wav` | 48 kHz / 24-bit / mono | 1.73 s | -3.00 | 0 | 1.0 / 6.0 | 14.7 / 26.9 | Normalised from -5.4 dBFS |
| `wishes/belong/belong-start.wav` | `raw/wishes/belong/belong-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.5 / 6.1 | 20.4 / 18.4 | Normalised from -3.4 dBFS |
| `wishes/body/body-advert.wav` | `raw/wishes/body/body-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 6.3 | 13.5 / 24.0 | Normalised from -10.7 dBFS |
| `wishes/body/body-cast.wav` | `raw/wishes/body/body-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.5 / 6.0 | 11.8 / 23.8 | Normalised from -9.5 dBFS |
| `wishes/body/body-multiply.wav` | `raw/wishes/body/body-multiply.wav` | 48 kHz / 24-bit / mono | 0.38 s | -3.00 | 0 | 0.5 / 6.4 | 14.7 / 25.1 | Normalised from -7.9 dBFS |
| `wishes/body/body-notify.wav` | `raw/wishes/body/body-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.8 / 5.1 | 15.4 / 24.3 | Normalised from -12.6 dBFS |
| `wishes/body/body-overload.wav` | `raw/wishes/body/body-overload.wav` | 48 kHz / 24-bit / mono | 2.01 s | -3.00 | 0 | 0.5 / 10.2 | 20.7 / 19.3 | Normalised from -8.6 dBFS |
| `wishes/body/body-sample.wav` | `raw/wishes/body/body-sample.wav` | 48 kHz / 24-bit / mono | 1.72 s | -3.00 | 0 | 0.6 / 7.8 | 16.1 / 26.2 | Normalised from -4.0 dBFS |
| `wishes/body/body-start.wav` | `raw/wishes/body/body-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.4 / 6.1 | 20.2 / 17.6 | Normalised from -3.4 dBFS |
| `wishes/fame/fame-advert.wav` | `raw/wishes/fame/fame-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 5.6 | 13.3 / 23.8 | Normalised from -10.9 dBFS |
| `wishes/fame/fame-cast.wav` | `raw/wishes/fame/fame-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.5 / 5.9 | 11.3 / 24.3 | Normalised from -10.0 dBFS |
| `wishes/fame/fame-multiply.wav` | `raw/wishes/fame/fame-multiply.wav` | 48 kHz / 24-bit / mono | 0.37 s | -3.00 | 0 | 0.5 / 6.4 | 15.8 / 21.6 | Normalised from -6.5 dBFS |
| `wishes/fame/fame-notify.wav` | `raw/wishes/fame/fame-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.8 / 5.1 | 15.4 / 24.4 | Normalised from -12.6 dBFS |
| `wishes/fame/fame-overload.wav` | `raw/wishes/fame/fame-overload.wav` | 48 kHz / 24-bit / mono | 2.01 s | -3.00 | 0 | 1.4 / 10.1 | 20.5 / 18.7 | Normalised from -8.7 dBFS |
| `wishes/fame/fame-sample.wav` | `raw/wishes/fame/fame-sample.wav` | 48 kHz / 24-bit / mono | 1.73 s | -3.00 | 0 | 0.9 / 6.3 | 14.5 / 27.0 | Normalised from -5.6 dBFS |
| `wishes/fame/fame-start.wav` | `raw/wishes/fame/fame-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.3 / 6.0 | 20.2 / 18.4 | Normalised from -3.6 dBFS |
| `wishes/happy/happy-advert.wav` | `raw/wishes/happy/happy-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 6.1 | 13.6 / 23.6 | Normalised from -10.6 dBFS |
| `wishes/happy/happy-cast.wav` | `raw/wishes/happy/happy-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.5 / 6.0 | 11.4 / 23.8 | Normalised from -9.9 dBFS |
| `wishes/happy/happy-multiply.wav` | `raw/wishes/happy/happy-multiply.wav` | 48 kHz / 24-bit / mono | 0.37 s | -3.00 | 0 | 0.4 / 6.1 | 15.3 / 25.1 | Normalised from -7.2 dBFS |
| `wishes/happy/happy-notify.wav` | `raw/wishes/happy/happy-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.6 / 5.2 | 15.4 / 24.3 | Normalised from -12.6 dBFS |
| `wishes/happy/happy-overload.wav` | `raw/wishes/happy/happy-overload.wav` | 48 kHz / 24-bit / mono | 1.98 s | -3.00 | 0 | 1.5 / 10.0 | 21.5 / 19.2 | Normalised from -7.7 dBFS |
| `wishes/happy/happy-sample.wav` | `raw/wishes/happy/happy-sample.wav` | 48 kHz / 24-bit / mono | 1.72 s | -3.00 | 0 | 0.5 / 5.6 | 15.2 / 26.4 | Normalised from -4.8 dBFS |
| `wishes/happy/happy-start.wav` | `raw/wishes/happy/happy-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.4 / 6.1 | 20.4 / 17.5 | Normalised from -3.4 dBFS |
| `wishes/love/love-advert.wav` | `raw/wishes/love/love-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 5.7 | 13.0 / 23.5 | Normalised from -11.2 dBFS |
| `wishes/love/love-cast.wav` | `raw/wishes/love/love-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.5 / 6.3 | 11.9 / 23.3 | Normalised from -9.4 dBFS |
| `wishes/love/love-multiply.wav` | `raw/wishes/love/love-multiply.wav` | 48 kHz / 24-bit / mono | 0.37 s | -3.00 | 0 | 0.4 / 6.2 | 15.4 / 25.3 | Normalised from -7.1 dBFS |
| `wishes/love/love-notify.wav` | `raw/wishes/love/love-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.7 / 5.1 | 15.4 / 24.4 | Normalised from -12.6 dBFS |
| `wishes/love/love-overload.wav` | `raw/wishes/love/love-overload.wav` | 48 kHz / 24-bit / mono | 2.01 s | -3.00 | 0 | 0.6 / 10.1 | 20.9 / 18.2 | Normalised from -8.4 dBFS |
| `wishes/love/love-sample.wav` | `raw/wishes/love/love-sample.wav` | 48 kHz / 24-bit / mono | 1.73 s | -3.00 | 0 | 0.6 / 6.7 | 14.2 / 27.5 | Normalised from -5.8 dBFS |
| `wishes/love/love-start.wav` | `raw/wishes/love/love-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.3 / 6.0 | 20.4 / 18.5 | Normalised from -3.3 dBFS |
| `wishes/peace/peace-advert.wav` | `raw/wishes/peace/peace-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 6.1 | 13.1 / 23.9 | Normalised from -11.0 dBFS |
| `wishes/peace/peace-cast.wav` | `raw/wishes/peace/peace-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.5 / 6.1 | 11.4 / 23.8 | Normalised from -10.0 dBFS |
| `wishes/peace/peace-multiply.wav` | `raw/wishes/peace/peace-multiply.wav` | 48 kHz / 24-bit / mono | 0.37 s | -3.00 | 0 | 0.9 / 6.1 | 14.8 / 25.4 | Normalised from -7.6 dBFS |
| `wishes/peace/peace-notify.wav` | `raw/wishes/peace/peace-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.7 / 5.2 | 15.4 / 24.3 | Normalised from -12.6 dBFS |
| `wishes/peace/peace-overload.wav` | `raw/wishes/peace/peace-overload.wav` | 48 kHz / 24-bit / mono | 1.97 s | -3.00 | 0 | 0.6 / 10.1 | 21.7 / 18.8 | Normalised from -7.5 dBFS |
| `wishes/peace/peace-sample.wav` | `raw/wishes/peace/peace-sample.wav` | 48 kHz / 24-bit / mono | 1.72 s | -3.00 | 0 | 0.5 / 7.5 | 15.3 / 27.0 | Normalised from -4.8 dBFS |
| `wishes/peace/peace-start.wav` | `raw/wishes/peace/peace-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.4 / 6.0 | 20.0 / 18.1 | Normalised from -3.7 dBFS |
