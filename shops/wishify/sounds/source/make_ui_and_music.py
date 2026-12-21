"""Render WISHIFY's interface sounds and background music from code.

Run:  python3 make_ui_and_music.py <sounds-folder>
Needs numpy, scipy and soundfile.

Writes, for every sound:
  raw/<name>.wav   the synth output as rendered (48 kHz, 32-bit float)
  <name>.wav       the edited file the game loads (48 kHz, 24-bit PCM):
                   DC removed, 20 Hz high-pass, trimmed at -60 dBFS,
                   raised-cosine fades, sample peak normalised to -3 dBFS.

Palette: the shop's key is A major. The interface sounds are glassy
"perfume bottle" chimes and bubbles; the music is a slow, glossy Y2K
dream-pop loop (84 BPM) for a boutique that sells wishes.
"""
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48_000
RNG = np.random.default_rng(2702)
PEAK_DBFS = -3.0


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def t_axis(seconds):
    return np.arange(int(round(seconds * SR))) / SR


def phase_of(freq):
    """Integrate an instantaneous-frequency array into phase."""
    return 2 * np.pi * np.cumsum(freq) / SR


def exp_decay(t, tau):
    return np.exp(-t / tau)


def attack(t, seconds):
    return np.clip(t / max(seconds, 1e-6), 0, 1)


def fm_bell(f, seconds, ratio=3.0, index=2.2, decay=0.6, idecay=0.18):
    t = t_axis(seconds)
    mod = np.sin(2 * np.pi * f * ratio * t) * index * exp_decay(t, idecay)
    tone = np.sin(2 * np.pi * f * t + mod)
    tone += 0.18 * np.sin(2 * np.pi * f * 2.01 * t) * exp_decay(t, decay * .5)
    return tone * exp_decay(t, decay) * attack(t, .0015)


def band_noise(seconds, lo, hi, order=4):
    n = RNG.standard_normal(int(round(seconds * SR)))
    sos = signal.butter(order, [lo, hi], btype="bandpass", fs=SR, output="sos")
    return signal.sosfilt(sos, n)


def place(buf, sound, at):
    i = int(round(at * SR))
    j = min(len(buf), i + len(sound))
    if j > i:
        buf[i:j] += sound[: j - i]


def small_room(x, seconds=0.45, wet=0.22, seed=1):
    """A short, bright room so the chimes sound like glass, not a test tone."""
    rng = np.random.default_rng(seed)
    t = t_axis(seconds)
    ir = rng.standard_normal(len(t)) * exp_decay(t, seconds / 6.9)
    ir = signal.sosfilt(signal.butter(2, 6500, fs=SR, output="sos"), ir)
    ir /= np.sqrt(np.sum(ir ** 2))
    y = signal.fftconvolve(x, ir)[: len(x) + len(t)]
    out = np.zeros(len(y))
    out[: len(x)] += x
    return out + wet * y


# --------------------------------------------------------------------------
# Interface sounds
# --------------------------------------------------------------------------

def ui_hover():
    """A tiny glass tink, quiet enough to repeat across a row of buttons."""
    t = t_axis(.09)
    f = midi(100) * (1 + .012 * (1 - exp_decay(t, .01)))  # E7, lifts slightly
    x = np.sin(phase_of(f)) + .35 * np.sin(phase_of(f * 2.76))
    x *= attack(t, .002) * exp_decay(t, .022)
    return small_room(x, .25, .12, 3)


def ui_click():
    """A glossy bubble plip: a quick upward sweep with a glass tick on top."""
    t = t_axis(.16)
    f = 760 + 820 * (1 - exp_decay(t, .012))
    body = np.sin(phase_of(f)) * attack(t, .0012) * exp_decay(t, .035)
    tick = np.sin(2 * np.pi * midi(97) * t) * attack(t, .0008) * exp_decay(t, .012) * .45
    return small_room(body + tick, .3, .16, 4)


def ui_confirm():
    """Two bright bell notes (A6 then E7) for a choice that moves you on."""
    x = np.zeros(int(.6 * SR))
    place(x, fm_bell(midi(93), .55, ratio=3.5, index=1.6, decay=.16, idecay=.05), 0)
    place(x, fm_bell(midi(100), .5, ratio=3.5, index=1.4, decay=.2, idecay=.05) * .85, .07)
    place(x, ui_click()[: int(.1 * SR)] * .35, 0)
    return small_room(x, .5, .25, 5)


def _sweep(seconds, up=True):
    t = t_axis(seconds)
    shape = np.sin(np.pi * np.clip(t / seconds, 0, 1)) ** 2
    n = band_noise(seconds, 2500, 9000, 2) * shape * .08
    lo, hi = (3000, 9000) if up else (9000, 3000)
    tone = np.sin(phase_of(np.linspace(lo, hi, len(t)))) * shape * .015
    return n + tone


def ui_open():
    """A rising A-major sparkle with a soft spritz, for panels that open."""
    x = np.zeros(int(.8 * SR))
    place(x, _sweep(.22, True), 0)
    for i, n in enumerate([81, 85, 88, 93]):  # A5 C#6 E6 A6
        place(x, fm_bell(midi(n), .6, ratio=3.0, index=1.3, decay=.17, idecay=.05) * (.55 + .15 * i), .02 + .045 * i)
    return small_room(x, .6, .3, 6)


def ui_close():
    """The same sparkle falling, softer and shorter, for panels that close."""
    x = np.zeros(int(.65 * SR))
    place(x, _sweep(.18, False) * .7, 0)
    for i, n in enumerate([93, 88, 81]):  # A6 E6 A5
        place(x, fm_bell(midi(n), .5, ratio=3.0, index=1.1, decay=.13, idecay=.04) * (.8 - .12 * i), .015 + .05 * i)
    return small_room(x, .5, .26, 7)


def _slide(f0, f1, seconds=.24):
    t = t_axis(seconds)
    glide = f0 * (f1 / f0) ** np.clip(t / .07, 0, 1)
    x = np.sin(phase_of(glide)) + .22 * np.sin(phase_of(glide * 2)) * exp_decay(t, .04)
    return x * attack(t, .0015) * exp_decay(t, .07)


def ui_toggle_on():
    """Sound on: a bubble that slides up a fifth (E6 to B6)."""
    return small_room(_slide(midi(88), midi(95)), .35, .2, 8)


def ui_toggle_off():
    """Sound off: the same bubble sliding down (B6 to E6)."""
    return small_room(_slide(midi(95), midi(88)) * .9, .35, .2, 9)


def intro_wind():
    """Wind for the opening clouds (0.25-3.3 s): two soft, warm gusts, the
    first leaning left with the west clouds, the second right with the east
    ones, and a barely-there whistle as they clear. Kept low and rounded
    (mostly 180-600 Hz, rolled off above 1.5 kHz) so it breathes, not hisses."""
    seconds = 3.6
    n = int(seconds * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(77)

    def gust(center, width):
        return np.exp(-.5 * ((t - center) / width) ** 2)

    swell = np.sin(.5 * np.pi * np.clip(t / .45, 0, 1)) ** 2
    g1, g2, g3 = gust(.95, .3), gust(1.8, .36), gust(2.6, .3)
    body = swell * (.18 + .7 * g1 + g2 + .5 * g3) * np.clip((3.6 - t) / 1.2, 0, 1)
    body = body / body.max()
    # Each channel's noise goes through a band that opens and closes with the gusts.
    out = []
    for ch, (w1, w2) in enumerate(((1.0, .4), (.4, 1.0))):
        noise = rng.standard_normal(n)
        f, tt, Z = signal.stft(noise, SR, nperseg=2048, noverlap=1536)
        env = np.interp(tt, t, body)
        centre = 180 + 400 * env                     # 180 Hz at rest, ~580 Hz in a gust
        width = .6 + .15 * env                       # in octaves
        logf = np.log2(np.maximum(f, 20))[:, None]
        mask = np.exp(-.5 * ((logf - np.log2(centre)[None, :]) / width[None, :]) ** 2)
        mask *= (f[:, None] > 70) / (1 + (f[:, None] / 1500) ** 4)  # soft roll-off above 1.5 kHz
        _, y = signal.istft(Z * mask, SR, nperseg=2048, noverlap=1536)
        y = y[:n]
        # The first gust leans left with the west clouds, the second right.
        side = swell * (.18 + .7 * g1 * w1 + g2 * w2 + .5 * g3 * .75) * np.clip((3.6 - t) / 1.2, 0, 1)
        y *= side / body.max()
        out.append(y)
    x = np.stack(out, axis=1)
    # A faint whistle that rises as the last clouds clear.
    whistle_f = 470 + 160 * np.clip((t - 1.2) / 1.8, 0, 1)
    flutter = signal.sosfilt(signal.butter(2, 18, fs=SR, output="sos"), rng.standard_normal(n))
    flutter /= np.abs(flutter).max()
    whistle = np.sin(phase_of(whistle_f * (1 + .004 * flutter))) * (1 + .5 * flutter)
    whistle *= .01 * gust(2.1, .6) * (1 + .2 * np.sin(2 * np.pi * 4.1 * t))
    x[:, 0] += whistle * .8
    x[:, 1] += whistle
    x = signal.sosfiltfilt(signal.butter(2, 1800, fs=SR, output="sos"), x, axis=0)
    return x / np.abs(x).max()


UI = {
    "ui-hover": ui_hover,
    "ui-click": ui_click,
    "ui-confirm": ui_confirm,
    "ui-open": ui_open,
    "ui-close": ui_close,
    "ui-toggle-on": ui_toggle_on,
    "ui-toggle-off": ui_toggle_off,
}


# --------------------------------------------------------------------------
# Background music: "Boutique Daydream", 16 bars at 84 BPM, A major
# --------------------------------------------------------------------------

BPM = 84
BEAT = 60 / BPM
BAR = 4 * BEAT
BARS = 16
LOOP = int(round(BARS * BAR * SR))
TAIL = int(4 * SR)

# Two bars each. The bass walks down A G# F# E D C# B B, then loops home.
CHORDS = [
    (45, [61, 64, 68, 71]),  # Amaj9
    (44, [59, 63, 66, 71]),  # G#m7
    (42, [57, 61, 64, 68]),  # F#m9
    (40, [56, 59, 63, 66]),  # Emaj9
    (38, [54, 57, 61, 68]),  # Dmaj7#11
    (37, [52, 56, 59, 63]),  # C#m9
    (35, [57, 61, 64, 66]),  # B9sus4
    (35, [54, 58, 63, 66]),  # B(add9)
]


def wavetable(f, harmonics=10):
    """One cycle of a soft, band-limited saw for pads."""
    k = np.arange(1, harmonics + 1)
    k = k[k * f < 6000]
    ph = np.linspace(0, 2 * np.pi, 2048, endpoint=False)
    amp = (1 / k) * np.exp(-k / 5.0)
    table = (amp[:, None] * np.sin(k[:, None] * ph[None, :])).sum(0)
    return table / np.abs(table).max()


def pad_note(f, seconds, cents, wobble_phase):
    t = t_axis(seconds)
    wob = 1 + (cents / 1200) * np.log(2) + .0035 * np.sin(2 * np.pi * .23 * t + wobble_phase)
    ph = np.cumsum(f * wob) / SR
    table = wavetable(f)
    x = table[(ph * len(table)).astype(np.int64) % len(table)]
    return x


def render_music():
    n = LOOP + TAIL
    L = np.zeros(n)
    R = np.zeros(n)
    rev_L = np.zeros(n)
    rev_R = np.zeros(n)
    delay_in = np.zeros(n)

    def add(buf, x, at, gain=1.0):
        place(buf, x * gain, at)

    # Kick pump for the pad: a gentle 3 dB dip after every kick.
    kicks = []
    for bar in range(BARS):
        if bar >= 4:
            kicks += [bar * BAR, bar * BAR + 2.5 * BEAT]
    pump = np.ones(n)
    for k in kicks:
        i = int(k * SR)
        m = min(n - i, int(.45 * SR))
        tt = np.arange(m) / SR
        pump[i:i + m] = np.minimum(pump[i:i + m], 1 - .3 * exp_decay(tt, .14))

    # Pad.
    pad_L = np.zeros(n)
    pad_R = np.zeros(n)
    chord_len = 2 * BAR
    for c, (root, notes) in enumerate(CHORDS):
        start = c * chord_len
        dur = chord_len + 1.6
        t = t_axis(dur)
        env = np.minimum(attack(t, .9), 1) * np.clip((dur - t) / 1.6, 0, 1)
        for j, m in enumerate(notes):
            f = midi(m)
            for cents, pan in ((-7, .2), (0, .5), (7, .8)):
                x = pad_note(f, dur, cents, j * 1.3 + cents) * env * .05
                place(pad_L, x * np.cos(pan * np.pi / 2), start)
                place(pad_R, x * np.sin(pan * np.pi / 2), start)
    lp = signal.butter(2, 1900, fs=SR, output="sos")
    pad_L = signal.sosfilt(lp, pad_L) * pump
    pad_R = signal.sosfilt(lp, pad_R) * pump
    L += pad_L
    R += pad_R
    rev_L += pad_L * .5
    rev_R += pad_R * .5

    # Sub bass under each chord.
    for bar in range(BARS):
        root = CHORDS[bar // 2][0]
        f = midi(root if root < 46 else root - 12)
        if root > 40:
            f /= 2
        for beat, length, vel in ((0, 1.4, 1), (2.5, .9, .8), (3.5, .4, .55)):
            dur = length * BEAT
            t = t_axis(dur + .08)
            env = attack(t, .008) * np.clip((dur + .08 - t) / .08, 0, 1)
            x = (np.sin(2 * np.pi * f * t) + .22 * np.sin(4 * np.pi * f * t)) * env * .11 * vel
            place(L, x, bar * BAR + beat * BEAT)
            place(R, x, bar * BAR + beat * BEAT)

    # Kick.
    for k in kicks:
        t = t_axis(.4)
        f = 47 + 70 * exp_decay(t, .035)
        x = np.sin(phase_of(f)) * exp_decay(t, .16) * attack(t, .001) * .3
        place(L, x, k)
        place(R, x, k)

    # Finger snap on beats 2 and 4.
    hp = signal.butter(2, [1100, 6000], btype="bandpass", fs=SR, output="sos")
    for bar in range(4, BARS):
        for beat in (1, 3):
            t = t_axis(.18)
            x = np.zeros(len(t))
            for b, off in enumerate((0, .009, .019)):
                burst = band_noise(.18, 1100, 6000, 2) * exp_decay(t, .03 if b == 2 else .008)
                place(x, burst[: len(t)], off)
            x += np.sin(2 * np.pi * 240 * t) * exp_decay(t, .03) * .3
            x *= .09
            at = bar * BAR + beat * BEAT
            place(L, x * .9, at)
            place(R, x, at)
            place(rev_L, x * .8, at)
            place(rev_R, x * .8, at)

    # Hats: soft swung eighths, louder on the off-beats.
    for bar in range(BARS):
        for e in range(8):
            swing = .56 if e % 2 else 0
            at = bar * BAR + (e // 2 + swing) * BEAT
            t = t_axis(.06)
            x = band_noise(.06, 7500, 14000, 2) * exp_decay(t, .012) * (.045 if e % 2 else .022)
            if bar < 4:
                x *= .6
            place(L, x * (.7 if e % 4 else 1), at)
            place(R, x * (1 if e % 4 else .7), at)

    # Glass arpeggio: the chord's upper tones, an octave up, swung eighths.
    pattern = [0, 2, 1, 3, 2, 4, 3, 1]
    for bar in range(BARS):
        root, notes = CHORDS[bar // 2]
        tones = sorted(notes + [notes[0] + 12]) + []
        for e, p in enumerate(pattern):
            if bar < 4 and e % 2:
                continue  # sparse while the drums are out
            if (bar % 4 == 3) and e >= 6:
                continue  # breathe at the end of every phrase
            at = bar * BAR + (e // 2 + (.56 if e % 2 else 0)) * BEAT
            f = midi(tones[p] + 12)
            vel = (.75 if e % 2 else 1) * (.9 + .1 * RNG.random())
            x = fm_bell(f, .9, ratio=3.0, index=1.2, decay=.32, idecay=.06) * .07 * vel
            pan = .3 if e % 2 else .7
            place(L, x * np.cos(pan * np.pi / 2), at)
            place(R, x * np.sin(pan * np.pi / 2), at)
            place(delay_in, x, at)
            place(rev_L, x * .6, at)
            place(rev_R, x * .6, at)

    # Perfume spritz with a sparkle run at the end of each 8-bar half.
    for bar in (7, 15):
        at = bar * BAR + 3 * BEAT
        t = t_axis(.5)
        shape = attack(t, .02) * exp_decay(t, .12)
        spritz = band_noise(.5, 4500, 11000, 3) * shape * .06
        pan = np.linspace(.2, .8, len(t))
        place(L, spritz * np.cos(pan * np.pi / 2), at)
        place(R, spritz * np.sin(pan * np.pi / 2), at)
        place(rev_L, spritz * .7, at)
        place(rev_R, spritz * .7, at)
        for i, m in enumerate([81, 85, 88, 92, 93, 97]):
            x = fm_bell(midi(m), .7, ratio=3.5, index=1.0, decay=.25, idecay=.04) * .045
            place(L, x, at + .05 + i * .055)
            place(R, x, at + .05 + i * .055)
            place(rev_L, x, at + .05 + i * .055)
            place(rev_R, x, at + .05 + i * .055)

    # Ping-pong delay on the arpeggio (dotted eighth).
    d = int(round(.75 * BEAT * SR))
    lpd = signal.butter(1, 3500, fs=SR, output="sos")
    tap = signal.sosfilt(lpd, delay_in)
    fb = .38
    for k in range(1, 6):
        g = .32 * fb ** (k - 1)
        sh = np.zeros(n)
        sh[k * d:] = tap[: n - k * d] * g
        if k % 2:
            L += sh
        else:
            R += sh

    # Plate-like reverb: 2.4 s stereo decay.
    t = t_axis(2.4)
    for buf, seed, out in ((rev_L, 11, L), (rev_R, 12, R)):
        rng = np.random.default_rng(seed)
        ir = rng.standard_normal(len(t)) * exp_decay(t, 2.4 / 6.9) * attack(t, .012)
        ir = signal.sosfilt(signal.butter(2, 5200, fs=SR, output="sos"), ir)
        ir /= np.sqrt(np.sum(ir ** 2))
        wet = signal.fftconvolve(buf, ir)[:n]
        out += wet * .32

    # Wrap the tail so the loop is seamless.
    L[:TAIL] += L[LOOP:LOOP + TAIL]
    R[:TAIL] += R[LOOP:LOOP + TAIL]
    L, R = L[:LOOP], R[:LOOP]

    # Gentle tape-style saturation on the mix bus.
    mix = np.stack([L, R], axis=1)
    drive = 1.6
    mix = np.tanh(mix * drive) / drive
    return mix


# --------------------------------------------------------------------------
# Editing to the sound spec
# --------------------------------------------------------------------------

def hp20(x, circular=False):
    sos = signal.butter(2, 20, btype="highpass", fs=SR, output="sos")
    x = x - x.mean(axis=0)
    if circular:
        tiled = np.concatenate([x, x, x])
        y = signal.sosfiltfilt(sos, tiled, axis=0)
        return y[len(x): 2 * len(x)]
    return signal.sosfiltfilt(sos, x, axis=0)


def raised_cosine(n):
    return .5 - .5 * np.cos(np.pi * np.arange(n) / max(n, 1))


def edit_oneshot(x, fade_in=.002, fade_out=.03):
    x = hp20(x)
    peak = np.abs(x).max()
    gate = peak * 10 ** (-60 / 20)
    level = np.abs(x) if x.ndim == 1 else np.abs(x).max(axis=1)
    idx = np.nonzero(level > gate)[0]
    x = x[idx[0]: idx[-1] + 1]
    fi, fo = int(fade_in * SR), int(fade_out * SR)
    shape = np.ones(len(x))
    shape[:fi] = raised_cosine(fi)
    shape[len(x) - fo:] = raised_cosine(fo)[::-1]
    x = x * (shape if x.ndim == 1 else shape[:, None])
    return x * (10 ** (PEAK_DBFS / 20) / np.abs(x).max())


def edit_loop(body):
    """Loop file: 200 ms of the body's end (10 ms fade-in), the seamless body,
    then 300 ms of its start again (60 ms fade-out). The game loops
    0.200 s .. 0.200 s + body. The margins keep the loop seamless even when an
    MP3 decoder adds or drops up to ~180 ms of encoder delay."""
    body = hp20(body, circular=True)
    lead = int(.2 * SR)
    pre = body[-lead:]
    post = body[: int(.3 * SR)]
    x = np.concatenate([pre, body, post])
    fi, fo = int(.01 * SR), int(.06 * SR)
    shape = np.ones(len(x))
    shape[:fi] = raised_cosine(fi)
    shape[len(x) - fo:] = raised_cosine(fo)[::-1]
    x = x * shape[:, None]
    return x * (10 ** (PEAK_DBFS / 20) / np.abs(x).max()), lead / SR, (lead + len(body)) / SR


def main(folder):
    folder = Path(folder)
    (folder / "raw").mkdir(exist_ok=True)
    report = {}
    for name, make in UI.items():
        raw = make()
        sf.write(folder / "raw" / f"{name}.wav", raw.astype(np.float32), SR, subtype="FLOAT")
        sf.write(folder / f"{name}.wav", edit_oneshot(raw), SR, subtype="PCM_24")
    raw = intro_wind()
    sf.write(folder / "raw" / "intro-wind.wav", raw.astype(np.float32), SR, subtype="FLOAT")
    sf.write(folder / "intro-wind.wav", edit_oneshot(raw, .01, .08), SR, subtype="PCM_24")
    raw = render_music()
    sf.write(folder / "raw" / "wishify-music.wav", raw.astype(np.float32), SR, subtype="FLOAT")
    edited, start, end = edit_loop(raw)
    sf.write(folder / "wishify-music.wav", edited, SR, subtype="PCM_24")
    report["music_loop"] = (start, end)
    print("music loop", start, end, "body seconds", len(raw) / SR)
    write_mp3(edited, folder / "wishify-music.mp3")


def write_mp3(x, path, kbps=192):
    """The game streams this light copy of the edited WAV. The gain is set so
    the decoded MP3 also peaks at -3.00 dBFS. Needs ffmpeg."""
    import subprocess, tempfile
    gain = 1.0
    with tempfile.TemporaryDirectory() as tmp:
        src, back = Path(tmp) / "in.wav", Path(tmp) / "back.wav"
        for _ in range(4):
            sf.write(src, x * gain, SR, subtype="FLOAT")
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-c:a", "libmp3lame",
                            "-b:a", f"{kbps}k", "-ar", str(SR), path], check=True)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-c:a", "pcm_f32le", back], check=True)
            y, _ = sf.read(back)
            peak = 20 * np.log10(np.abs(y).max())
            if abs(peak - PEAK_DBFS) < .02:
                break
            gain *= 10 ** ((PEAK_DBFS - peak) / 20)
    print("mp3 peak", round(peak, 3))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
