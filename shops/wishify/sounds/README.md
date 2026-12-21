# WISHIFY sounds

Every sound the shop plays is a WAV file in this folder. Each one has an **edited** version (this folder, the file the game loads) and the **raw** file it was made from (`raw/`).

## Technical specification

| Requirement | How it is met |
| --- | --- |
| Format `.wav`, `.ogg` or `.mp3` | Edited files are WAV (PCM, 24-bit). The game streams the music from a light MP3 copy of its WAV (`wishify-music.mp3`, 192 kb/s), checked to the same spec after decoding. Raw files keep their original format (WAV or OGG); the interface sounds and music are raw synth renders in 32-bit float WAV, so nothing in them is clipped even where they go over 0 dBFS. |
| 48 kHz sample rate | All edited and raw files are 48 kHz. |
| Mono or stereo | Mono, except `challenge_click.wav`, which stays stereo like its source, and `wishify-music.wav` / `.mp3` and `intro-wind.wav`, which are stereo. |
| Raw and edited files | `raw/` holds every original as received or rendered. Edited files keep the names the game loads. |
| Normalised to −3 dB | Every edited file peaks at exactly −3.00 dBFS (sample peak). |
| Noise-free, proper envelopes | DC offset and rumble below 20 Hz removed. The quietest frames of every file were checked for broadband hiss (spectral flatness 0.00–0.09, so none). Each file starts with a 0.5–10 ms raised-cosine fade-in and ends with a 10–60 ms fade-out, so nothing clicks. |
| No clipping | No clipped samples. `challenge_click.wav` was clipped at 0 dBFS in its source and was repaired before normalising. |
| No silence at the start or end | Trimmed at −60 dBFS. Digital silence (below −80 dBFS) is at most 3.4 ms at the start and 16.6 ms at the end, and only inside the fades. |
| Appropriate dynamics | No extra compression was added. Crest factor 7–24 dB and short-term loudness range 10–29 dB, as in the sources. |

The game plays each file at the level it was mixed at before normalising: `effects.js` holds a small gain trim for each file. In-game levels changed by at most 0.01 dB.

## Interface sounds and background music

These were made from code for WISHIFY: [`source/make_ui_and_music.py`](source/make_ui_and_music.py) renders every one of them (`python3 make_ui_and_music.py ..` from `source/`, with numpy, scipy and soundfile). The script writes the raw render to `raw/` and the edited file here, using the same steps as below.

| Sound | Where it plays |
| --- | --- |
| `ui-hover.wav` | The pointer moves onto a button (mouse only, at most every 70 ms) |
| `ui-click.wav` | An ordinary press: menu items, replies, Order details, Back to shop, street links |
| `ui-confirm.wav` | A choice that moves you on: Use camera, Use the orb instead, Double it for free, Keep playing, View receipt, Save PNG |
| `ui-open.wav` | A panel opens: menu, search, the ⓘ guide, the claim panel (after Purchase), the enlarged portrait |
| `ui-close.wav` | A panel closes: its close button, Esc, or a click outside the guide |
| `ui-toggle-on.wav` / `ui-toggle-off.wav` | **Sound on / off** in the menu (the off sound still plays once) |
| `intro-wind.wav` | A soft, warm wind while the opening clouds part: the first gust leans left with the west clouds, the second right with the east ones |
| `wishify-music.wav` / `.mp3` | "Boutique Daydream", the shop's background loop (the game plays the MP3) |

The palette follows the shop: glassy perfume-bottle chimes and bubbles in A major. The music is a slow, glossy Y2K dream-pop loop at 84 BPM: a soft detuned pad over a bass line that walks down A–G♯–F♯–E–D–C♯–B (Amaj9, G♯m7, F♯m9, Emaj9, Dmaj7♯11, C♯m9, B9sus4, B), a glass-bell arpeggio with a ping-pong delay, finger snaps, soft swung hats, and a perfume spritz with a sparkle run at the end of each 8 bars. The drums come in at bar 5, so each pass starts quietly. The reverb and pad tails of the last bar are wrapped onto the first, so the loop has no seam. The file carries 200 ms of the loop's end before it and 300 ms of its start after it, so the loop points (0.200–45.914 s) stay seamless even if an MP3 decoder shifts the audio.

The music and the wind are fetched as the page opens, and the music is queued at once, so it starts the moment the browser lets sound play, with a 0.35 s fade-in. Browsers hold back sound until the visitor clicks or presses a key on the site; where they already allow it (for example after a click on the landing page in Chrome), the wind plays with the clouds and the music starts straight away. Otherwise the music starts on the first click and the wind is skipped, so it never plays late. It dips to 62% while the shopkeeper talks, fades out in the temple, comes back where it stopped when you return to the shop, and pauses while the tab is hidden. **Sound on/off** stops and restarts it.

Levels: the interface sounds sit about 3–10 LU under the wish sounds (around −34 to −37 LUFS momentary in game, hover −44), and the music about 10 LU under them (around −39 LUFS).

## Processing

1. Decode the raw file at 48 kHz (OGG sources decoded to PCM).
2. Remove DC offset; 20 Hz high-pass (2nd-order, zero-phase).
3. Repair clipped peaks where needed (`challenge_click.wav`).
4. Trim the start and end where the level falls below −60 dBFS (relative to the final −3 dBFS peak).
5. Apply a raised-cosine fade-in and fade-out.
6. Normalise the sample peak to −3.00 dBFS and write 24-bit PCM WAV.

The per-wish sounds and `wishify-purchase.wav` were rendered from the shop's original Web Audio synth code; those renders are in `raw/`. The shopkeeper voice comes from The Serotonin Club's host voice (`raw/shopkeeper-voice-source-serotonin-host-barking.wav`). It was lowered 18 semitones (about 980 Hz to 345 Hz), slowed to 75%, compressed so it stays even, with no reverb (`raw/shopkeeper-voice-pitched.wav`). The game loops the body between its fades (0.010–11.925 s).

## File check

Peak in dBFS. Silence is digital silence (below −80 dBFS) at the start / end, in ms. Dynamics are crest factor / loudness range, in dB.

| Edited file | Raw file | Format | Length | Peak | Clipped runs | Silence | Dynamics | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `beauty/wishify-beauty-advert.wav` | `raw/beauty/wishify-beauty-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 6.6 | 14.3 / 21.4 | Normalised from -9.9 dBFS |
| `beauty/wishify-beauty-cast.wav` | `raw/beauty/wishify-beauty-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.5 / 6.0 | 11.5 / 24.0 | Normalised from -9.8 dBFS |
| `beauty/wishify-beauty-multiply.wav` | `raw/beauty/wishify-beauty-multiply.wav` | 48 kHz / 24-bit / mono | 0.37 s | -3.00 | 0 | 0.5 / 5.8 | 15.8 / 21.4 | Normalised from -6.5 dBFS |
| `beauty/wishify-beauty-notify.wav` | `raw/beauty/wishify-beauty-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.7 / 5.0 | 15.3 / 24.3 | Normalised from -12.7 dBFS |
| `beauty/wishify-beauty-overload.wav` | `raw/beauty/wishify-beauty-overload.wav` | 48 kHz / 24-bit / mono | 2.01 s | -3.00 | 0 | 0.6 / 10.1 | 20.4 / 21.3 | Normalised from -8.9 dBFS |
| `beauty/wishify-beauty-sample.wav` | `raw/beauty/wishify-beauty-sample.wav` | 48 kHz / 24-bit / mono | 1.72 s | -3.00 | 0 | 0.5 / 5.7 | 16.0 / 25.9 | Normalised from -4.0 dBFS |
| `beauty/wishify-beauty-start.wav` | `raw/beauty/wishify-beauty-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.5 / 6.2 | 20.7 / 17.2 | Trimmed and faded |
| `belong/wishify-belong-advert.wav` | `raw/belong/wishify-belong-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 7.0 | 12.8 / 23.6 | Normalised from -11.3 dBFS |
| `belong/wishify-belong-cast.wav` | `raw/belong/wishify-belong-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.4 / 6.0 | 11.7 / 23.7 | Normalised from -9.6 dBFS |
| `belong/wishify-belong-multiply.wav` | `raw/belong/wishify-belong-multiply.wav` | 48 kHz / 24-bit / mono | 0.37 s | -3.00 | 0 | 0.5 / 6.1 | 15.7 / 21.8 | Normalised from -6.7 dBFS |
| `belong/wishify-belong-notify.wav` | `raw/belong/wishify-belong-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.7 / 5.3 | 15.3 / 24.3 | Normalised from -12.7 dBFS |
| `belong/wishify-belong-overload.wav` | `raw/belong/wishify-belong-overload.wav` | 48 kHz / 24-bit / mono | 2.00 s | -3.00 | 0 | 0.6 / 10.1 | 20.7 / 19.4 | Normalised from -8.6 dBFS |
| `belong/wishify-belong-sample.wav` | `raw/belong/wishify-belong-sample.wav` | 48 kHz / 24-bit / mono | 1.73 s | -3.00 | 0 | 1.0 / 6.0 | 14.7 / 26.9 | Normalised from -5.4 dBFS |
| `belong/wishify-belong-start.wav` | `raw/belong/wishify-belong-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.5 / 6.1 | 20.4 / 18.4 | Normalised from -3.4 dBFS |
| `body/wishify-body-advert.wav` | `raw/body/wishify-body-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 6.3 | 13.5 / 24.0 | Normalised from -10.7 dBFS |
| `body/wishify-body-cast.wav` | `raw/body/wishify-body-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.5 / 6.0 | 11.8 / 23.8 | Normalised from -9.5 dBFS |
| `body/wishify-body-multiply.wav` | `raw/body/wishify-body-multiply.wav` | 48 kHz / 24-bit / mono | 0.38 s | -3.00 | 0 | 0.5 / 6.4 | 14.7 / 25.1 | Normalised from -7.9 dBFS |
| `body/wishify-body-notify.wav` | `raw/body/wishify-body-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.8 / 5.1 | 15.4 / 24.3 | Normalised from -12.6 dBFS |
| `body/wishify-body-overload.wav` | `raw/body/wishify-body-overload.wav` | 48 kHz / 24-bit / mono | 2.01 s | -3.00 | 0 | 0.5 / 10.2 | 20.7 / 19.3 | Normalised from -8.6 dBFS |
| `body/wishify-body-sample.wav` | `raw/body/wishify-body-sample.wav` | 48 kHz / 24-bit / mono | 1.72 s | -3.00 | 0 | 0.6 / 7.8 | 16.1 / 26.2 | Normalised from -4.0 dBFS |
| `body/wishify-body-start.wav` | `raw/body/wishify-body-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.4 / 6.1 | 20.2 / 17.6 | Normalised from -3.4 dBFS |
| `challenge_click.wav` | `raw/challenge_click.wav` | 48 kHz / 24-bit / stereo | 0.60 s | -3.00 | 0 | 0.2 / 7.1 | 15.9 / 23.8 | Clipping repaired (9 clipped runs, adeclip). Not used in the game (kept for reference) |
| `datamosh.wav` | `raw/datamosh.wav` | 48 kHz / 24-bit / mono | 4.27 s | -3.00 | 0 | 2.0 / 5.5 | 7.3 / 24.5 | Normalised from -3.8 dBFS |
| `fame/wishify-fame-advert.wav` | `raw/fame/wishify-fame-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 5.6 | 13.3 / 23.8 | Normalised from -10.9 dBFS |
| `fame/wishify-fame-cast.wav` | `raw/fame/wishify-fame-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.5 / 5.9 | 11.3 / 24.3 | Normalised from -10.0 dBFS |
| `fame/wishify-fame-multiply.wav` | `raw/fame/wishify-fame-multiply.wav` | 48 kHz / 24-bit / mono | 0.37 s | -3.00 | 0 | 0.5 / 6.4 | 15.8 / 21.6 | Normalised from -6.5 dBFS |
| `fame/wishify-fame-notify.wav` | `raw/fame/wishify-fame-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.8 / 5.1 | 15.4 / 24.4 | Normalised from -12.6 dBFS |
| `fame/wishify-fame-overload.wav` | `raw/fame/wishify-fame-overload.wav` | 48 kHz / 24-bit / mono | 2.01 s | -3.00 | 0 | 1.4 / 10.1 | 20.5 / 18.7 | Normalised from -8.7 dBFS |
| `fame/wishify-fame-sample.wav` | `raw/fame/wishify-fame-sample.wav` | 48 kHz / 24-bit / mono | 1.73 s | -3.00 | 0 | 0.9 / 6.3 | 14.5 / 27.0 | Normalised from -5.6 dBFS |
| `fame/wishify-fame-start.wav` | `raw/fame/wishify-fame-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.3 / 6.0 | 20.2 / 18.4 | Normalised from -3.6 dBFS |
| `game-start.wav` | `raw/game-start.ogg` | 48 kHz / 24-bit / mono | 0.88 s | -3.00 | 0 | 0.4 / 8.1 | 24.4 / 20.8 | Normalised from -3.6 dBFS |
| `intro-wind.wav` | `raw/intro-wind.wav` (32-bit float render) | 48 kHz / 24-bit / stereo | 3.56 s | -3.00 | 0 | 3.4 / 16.6 | 15.2 / 30.2 | Wind under the opening clouds: two soft, warm gusts (mostly 180–600 Hz, rolled off above 1.5 kHz), the first leaning left, the second right. Shaped noise on purpose; no hiss floor. Played at 0.12. Normalised from 0.0 dBFS |
| `happy/wishify-happy-advert.wav` | `raw/happy/wishify-happy-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 6.1 | 13.6 / 23.6 | Normalised from -10.6 dBFS |
| `happy/wishify-happy-cast.wav` | `raw/happy/wishify-happy-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.5 / 6.0 | 11.4 / 23.8 | Normalised from -9.9 dBFS |
| `happy/wishify-happy-multiply.wav` | `raw/happy/wishify-happy-multiply.wav` | 48 kHz / 24-bit / mono | 0.37 s | -3.00 | 0 | 0.4 / 6.1 | 15.3 / 25.1 | Normalised from -7.2 dBFS |
| `happy/wishify-happy-notify.wav` | `raw/happy/wishify-happy-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.6 / 5.2 | 15.4 / 24.3 | Normalised from -12.6 dBFS |
| `happy/wishify-happy-overload.wav` | `raw/happy/wishify-happy-overload.wav` | 48 kHz / 24-bit / mono | 1.98 s | -3.00 | 0 | 1.5 / 10.0 | 21.5 / 19.2 | Normalised from -7.7 dBFS |
| `happy/wishify-happy-sample.wav` | `raw/happy/wishify-happy-sample.wav` | 48 kHz / 24-bit / mono | 1.72 s | -3.00 | 0 | 0.5 / 5.6 | 15.2 / 26.4 | Normalised from -4.8 dBFS |
| `happy/wishify-happy-start.wav` | `raw/happy/wishify-happy-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.4 / 6.1 | 20.4 / 17.5 | Normalised from -3.4 dBFS |
| `love/wishify-love-advert.wav` | `raw/love/wishify-love-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 5.7 | 13.0 / 23.5 | Normalised from -11.2 dBFS |
| `love/wishify-love-cast.wav` | `raw/love/wishify-love-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.5 / 6.3 | 11.9 / 23.3 | Normalised from -9.4 dBFS |
| `love/wishify-love-multiply.wav` | `raw/love/wishify-love-multiply.wav` | 48 kHz / 24-bit / mono | 0.37 s | -3.00 | 0 | 0.4 / 6.2 | 15.4 / 25.3 | Normalised from -7.1 dBFS |
| `love/wishify-love-notify.wav` | `raw/love/wishify-love-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.7 / 5.1 | 15.4 / 24.4 | Normalised from -12.6 dBFS |
| `love/wishify-love-overload.wav` | `raw/love/wishify-love-overload.wav` | 48 kHz / 24-bit / mono | 2.01 s | -3.00 | 0 | 0.6 / 10.1 | 20.9 / 18.2 | Normalised from -8.4 dBFS |
| `love/wishify-love-sample.wav` | `raw/love/wishify-love-sample.wav` | 48 kHz / 24-bit / mono | 1.73 s | -3.00 | 0 | 0.6 / 6.7 | 14.2 / 27.5 | Normalised from -5.8 dBFS |
| `love/wishify-love-start.wav` | `raw/love/wishify-love-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.3 / 6.0 | 20.4 / 18.5 | Normalised from -3.3 dBFS |
| `notification_end.wav` | `raw/notification_end.wav` | 48 kHz / 24-bit / mono | 1.29 s | -3.00 | 0 | 0.8 / 5.9 | 10.4 / 23.8 | Abrupt ending faded out |
| `ok_click.wav` | `raw/ok_click.ogg` | 48 kHz / 24-bit / mono | 1.11 s | -3.00 | 0 | 0.2 / 10.2 | 23.0 / 21.6 | 408 ms of trailing silence removed. Not used in the game (kept for reference) |
| `peace/wishify-peace-advert.wav` | `raw/peace/wishify-peace-advert.wav` | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.4 / 6.1 | 13.1 / 23.9 | Normalised from -11.0 dBFS |
| `peace/wishify-peace-cast.wav` | `raw/peace/wishify-peace-cast.wav` | 48 kHz / 24-bit / mono | 4.26 s | -3.00 | 0 | 0.5 / 6.1 | 11.4 / 23.8 | Normalised from -10.0 dBFS |
| `peace/wishify-peace-multiply.wav` | `raw/peace/wishify-peace-multiply.wav` | 48 kHz / 24-bit / mono | 0.37 s | -3.00 | 0 | 0.9 / 6.1 | 14.8 / 25.4 | Normalised from -7.6 dBFS |
| `peace/wishify-peace-notify.wav` | `raw/peace/wishify-peace-notify.wav` | 48 kHz / 24-bit / mono | 0.19 s | -3.00 | 0 | 0.7 / 5.2 | 15.4 / 24.3 | Normalised from -12.6 dBFS |
| `peace/wishify-peace-overload.wav` | `raw/peace/wishify-peace-overload.wav` | 48 kHz / 24-bit / mono | 1.97 s | -3.00 | 0 | 0.6 / 10.1 | 21.7 / 18.8 | Normalised from -7.5 dBFS |
| `peace/wishify-peace-sample.wav` | `raw/peace/wishify-peace-sample.wav` | 48 kHz / 24-bit / mono | 1.72 s | -3.00 | 0 | 0.5 / 7.5 | 15.3 / 27.0 | Normalised from -4.8 dBFS |
| `peace/wishify-peace-start.wav` | `raw/peace/wishify-peace-start.wav` | 48 kHz / 24-bit / mono | 1.01 s | -3.00 | 0 | 0.4 / 6.0 | 20.0 / 18.1 | Normalised from -3.7 dBFS |
| `pop.wav` | `raw/pop.wav` | 48 kHz / 24-bit / mono | 0.04 s | -3.00 | 0 | 0.1 / 1.7 | 10.8 / 0.0 | Abrupt start faded in |
| `prize.wav` | `raw/prize.wav` | 48 kHz / 24-bit / mono | 0.85 s | -3.00 | 0 | 0.9 / 4.3 | 19.0 / 10.3 | Normalised from -2.8 dBFS. Not used in the game (kept for reference) |
| `shopkeeper-voice.wav` | `raw/shopkeeper-voice-source-serotonin-host-barking.wav (source), raw/shopkeeper-voice-pitched.wav (pitch and tempo edit)` | 48 kHz / 24-bit / mono | 11.94 s | -3.00 | 0 | 0.2 / 0.2 | 13.3 / 11.8 | Looping voice: 10 ms fade in/out around a seamless loop body |
| `transition.wav` | `raw/transition.wav` | 48 kHz / 24-bit / mono | 1.79 s | -3.00 | 0 | 0.5 / 5.1 | 15.2 / 13.1 | Abrupt start faded in |
| `ui-click.wav` | `raw/ui-click.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 0.28 s | -3.00 | 0 | 0.1 / 10.5 | 17.3 / 38.8 | Press bubble. Played at 0.155. Normalised from 2.6 dBFS |
| `ui-close.wav` | `raw/ui-close.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 0.78 s | -3.00 | 0 | 0.4 / 7.4 | 15.2 / 41.8 | Falling sparkle. Played at 0.087. Normalised from 2.2 dBFS |
| `ui-confirm.wav` | `raw/ui-confirm.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 0.79 s | -3.00 | 0 | 0.1 / 7.8 | 15.8 / 37.6 | Two bells, A6 then E7. Played at 0.094. Normalised from 5.9 dBFS |
| `ui-hover.wav` | `raw/ui-hover.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 0.18 s | -3.00 | 0 | 0.1 / 6.2 | 16.8 / 28.0 | Hover tink (E7). Played at 0.065. Normalised from 1.5 dBFS |
| `ui-open.wav` | `raw/ui-open.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 1.00 s | -3.00 | 0 | 0.5 / 8.0 | 13.8 / 43.1 | Rising A-major sparkle and spritz. Played at 0.076. Normalised from 6.7 dBFS |
| `ui-toggle-off.wav` | `raw/ui-toggle-off.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 0.39 s | -3.00 | 0 | 0.1 / 6.8 | 15.1 / 36.6 | Sound off, B6 slides to E6. Played at 0.119. Normalised from 0.6 dBFS |
| `ui-toggle-on.wav` | `raw/ui-toggle-on.wav` (32-bit float render) | 48 kHz / 24-bit / mono | 0.39 s | -3.00 | 0 | 0.1 / 8.1 | 14.1 / 40.6 | Sound on, E6 slides to B6. Played at 0.122. Normalised from 0.0 dBFS |
| `wishify-purchase.wav` | `raw/wishify-purchase.wav` | 48 kHz / 24-bit / mono | 1.62 s | -3.00 | 0 | 0.7 / 6.0 | 15.4 / 29.0 | Normalised from -3.5 dBFS |
| `wishify-music.mp3` | `raw/wishify-music.wav` (32-bit float render) | 48 kHz / MP3 192 kb/s / stereo | 46.21 s | -3.01 | 0 | 0.0 / 0.6 | 12.6 / 5.7 | The copy the game streams (1.1 MB). Gain set so the decoded MP3 peaks at -3.00 dBFS; peak and silence measured on the decoded audio. Loop 0.200–45.914 s. Normalised from -6.6 dBFS |
| `wishify-music.wav` | `raw/wishify-music.wav` (32-bit float render) | 48 kHz / 24-bit / stereo | 46.21 s | -3.00 | 0 | 0.1 / 0.9 | 12.6 / 5.7 | Background loop, 16 bars at 84 BPM, the lossless master. 200 ms lead-in (10 ms fade-in), loop 0.200–45.914 s, 300 ms tail (60 ms fade-out). Played at 0.058 from the MP3 copy. Normalised from -6.6 dBFS |
