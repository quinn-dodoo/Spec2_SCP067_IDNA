# IDNA street sounds

Sounds for the shared street in `landing/`. The edited files are what the page loads; each one's raw source is at the same path inside `raw/`.

| Folder | What is in it |
| --- | --- |
| `music/` | `idna-street-loop.mp3`, the street's background loop |
| `ui/` | The shared interface sounds, the same files WISHIFY uses, so the street and the shops sound alike |
| `raw/` | The raw files, in the same folders |

## Where each sound plays

| File | When it plays |
| --- | --- |
| `music/idna-street-loop.mp3` | Loops on the street from the first click or key press; fades out as you enter a shop |
| `ui/ui-hover.wav` | The pointer moves onto a button (mouse only, at most every 70 ms) |
| `ui/ui-click.wav` | Pressing a movement arrow, or the **Music** or **Reduce motion** setting |
| `ui/ui-confirm.wav` | Entering a shop, or Let’s explore |
| `ui/ui-panel-open.wav` | A panel opens: the welcome guide, project information, the ☰ settings menu, a Coming soon shop |
| `ui/ui-panel-close.wav` | A panel or the settings menu closes: its × button, Esc, or a click outside it |
| `ui/ui-sound-on.wav` / `ui/ui-sound-off.wav` | **Sound effects** is switched on or off in the ☰ settings menu |

`landing-sound.js` plays every file through Web Audio. Music and sound effects switch separately in the ☰ settings menu, and the browser remembers both.

## The music

The loop was made in GarageBand (`Bg_Music_Idna.band`): a trap drummer under an electronic organ with a ring shifter and a light bitcrusher, kept electronic and Y2K but softened so it does not buzz. Its bitcrushers were eased from 8–10 bit with 4–8× downsampling to 12 bit with 2×, the drums were set to a medium level, their sub below 32 Hz was cut and their top end lowered 4 dB above 6 kHz, and the organ’s 1–2 kHz peak was lowered.

`raw/music/idna-street-loop-garageband.wav` is the GarageBand export of the cycle area (44.1 kHz, 16-bit, stereo, 27.151 s). The edited loop was made from it:

1. Resampled to 48 kHz.
2. DC offset removed; 20 Hz high-pass (2nd-order, zero-phase).
3. A 3 ms raised-cosine fade at each end, so the loop point does not click. The length was kept exactly, so the loop stays in time.
4. Peak normalised to −3.00 dBFS, then encoded as a 192 kb/s MP3 (−3.28 dBFS peak after decoding, no clipped samples).

Browsers decode the MP3 to its exact length with no offset, so it loops from 0 to 27.151 s. It plays at a gain of 0.1, a little above WISHIFY’s music (0.058), because it is about 5 dB quieter on disk; the two pages then sound about as loud as each other.

## The interface sounds

The files in `ui/` and `raw/ui/` are copies of WISHIFY’s (`shops/wishify/sounds/ui/`), made from code: 48 kHz WAV, peak-normalised to −3 dBFS, with raised-cosine fades. Their full file check is in `shops/wishify/sounds/README.md`. The street plays them at WISHIFY’s levels.
