"use strict";

// Each row of the SVG holds four hand-drawn motifs for one wish. The first two
// objects preview the wish. The rest unfold around it as the player holds.
const wishEffects = (() => {
  const themes = {
    beauty: { behavior: "orbit", pieces: [0, 1, 2, 3, 0, 2, 1, 3], colors: ["#ff78ce", "#b5f2ff", "#c10088"], note: 349.23 },
    love:   { behavior: "attraction", pieces: [4, 6, 5, 7, 1, 4, 5, 6], colors: ["#ff288c", "#ffbeb7", "#aa0057"], note: 293.66 },
    body:   { behavior: "stretch", pieces: [8, 9, 10, 11, 9, 8, 11, 10], colors: ["#bfff00", "#ff79bd", "#2b007c"], note: 246.94 },
    happy:  { behavior: "bounce", pieces: [12, 13, 14, 15, 13, 12, 15, 14], colors: ["#fff000", "#ff608c", "#ff4b08"], note: 392 },
    belong: { behavior: "cluster", pieces: [16, 17, 18, 19, 17, 16, 18, 19], colors: ["#aef714", "#79f8ff", "#1b22c1"], note: 329.63 },
    fame:   { behavior: "burst", pieces: [20, 21, 22, 23, 21, 20, 22, 23], colors: ["#ffe81a", "#fff4d2", "#840ba6"], note: 440 },
    peace:  { behavior: "flow", pieces: [24, 25, 26, 27, 25, 24, 27, 26], colors: ["#b7f8ff", "#ffd8fa", "#504ebf"], note: 261.63 }
  };

  // Offset from the bottle centre, size and rotation in the 1404px composition.
  const slots = [
    [-5.6, -3.6, 4.8, -18], [5.6, -2.8, 4.5, 17], [2.9, -7.4, 5.45, 8],
    [-8.3, 1.7, 5.8, -17], [7.6, 2.2, 5.4, 18], [-3.1, -8.7, 4.6, -12],
    [-4.8, 5.1, 3.9, 10], [9, -6, 3.4, 24]
  ];

  function paint(element, name) {
    element.dataset.wish = name;
    const { colors } = themes[name];
    ["--glow", "--shine", "--deep"].forEach((key, i) => element.style.setProperty(key, colors[i]));
  }

  function scatter(container, x, y, size, turn, i, kind) {
    const element = document.createElement("span");
    element.className = "scatter " + kind;
    element.style.cssText = "--dx:" + x + "cqw;--dy:" + y + "cqw;--size:" + size +
      "cqw;--turn:" + turn + "deg;--lag:" + (i % 8) * 49 + "ms;--offset:-" + i * .41 + "s";
    element.append(document.createElement("i"));
    container.append(element);
    return element;
  }

  function setMotif(element, piece) {
    element.className = "motif tile-" + piece;
    element.style.backgroundPosition = (piece % 4) * 100 / 3 + "% " + Math.floor(piece / 4) * 100 / 6 + "%";
  }

  function collage(name, large = false) {
    const layer = document.createElement("span");
    layer.className = "collage";
    layer.setAttribute("aria-hidden", "true");
    const { pieces } = themes[name];
    pieces.forEach((piece, i) => {
      const [x, y, size, turn] = slots[i];
      const item = scatter(layer, large ? x * 2.7 : x, large ? y * 1.53 : y,
        large ? size * 2.12 : size, turn, i, i < 2 ? "emblem tease" : "emblem");
      setMotif(item.firstChild, piece);
    });
    // The glints sit outside the printed name.
    for (let i = 0; i < 23; i++) {
      const angle = 2 * Math.PI * (i + Math.random() * .55) / 23;
      const radius = 6 + Math.random() * 6.2;
      const x = Math.cos(angle) * radius * (large ? 3.5 : 1);
      const y = (Math.sin(angle) * radius * .76 - 1.8) * (large ? 1.75 : 1);
      const size = (.42 + Math.random() * 1.35) * (large ? 1.82 : 1);
      const type = i % 3 === 0 ? "glint" : "fleck";
      scatter(layer, x, y, size, Math.round(angle * 180 / Math.PI), i,
        "dust " + type + (i % 6 === 0 ? " tease" : ""));
    }
    return layer;
  }

  // Every sound is a WAV in sounds/. Per-wish files were rendered from the
  // original synth, so they play at 0.2 to keep the shop's original level.
  const soundBase = new URL("sounds/", document.currentScript?.src || location.href);
  const wishEvents = new Set(["sample", "start", "multiply", "notify", "advert", "overload", "cast"]);
  const wishLevel = .2;
  const cues = {
    transition: ["transition.wav", .2],    // the shop folds into the temple
    begin: ["game-start.wav", .26],        // the temple is ready for your hands
    pop: ["pop.wav", .24],                 // a click bursts the scene or a window
    glitch: ["datamosh.wav", .11],         // the system overload begins
    end: ["notification_end.wav", .19]     // the noise stops and the receipt prints
  };
  // Every file is peak-normalised to -3 dBFS (see sounds/README.md). These
  // trims put each one back at the level the game was mixed at.
  const trims = {
    "beauty/wishify-beauty-advert.wav": 0.4493,
    "beauty/wishify-beauty-cast.wav": 0.4561,
    "beauty/wishify-beauty-multiply.wav": 0.6699,
    "beauty/wishify-beauty-notify.wav": 0.3271,
    "beauty/wishify-beauty-overload.wav": 0.5052,
    "beauty/wishify-beauty-sample.wav": 0.8863,
    "beauty/wishify-beauty-start.wav": 1.0,
    "belong/wishify-belong-advert.wav": 0.3824,
    "belong/wishify-belong-cast.wav": 0.4654,
    "belong/wishify-belong-multiply.wav": 0.6551,
    "belong/wishify-belong-notify.wav": 0.3267,
    "belong/wishify-belong-overload.wav": 0.5224,
    "belong/wishify-belong-sample.wav": 0.7586,
    "belong/wishify-belong-start.wav": 0.96,
    "body/wishify-body-advert.wav": 0.4123,
    "body/wishify-body-cast.wav": 0.4718,
    "body/wishify-body-multiply.wav": 0.5708,
    "body/wishify-body-notify.wav": 0.331,
    "body/wishify-body-overload.wav": 0.5258,
    "body/wishify-body-sample.wav": 0.8955,
    "body/wishify-body-start.wav": 0.952,
    "datamosh.wav": 0.9089,
    "fame/wishify-fame-advert.wav": 0.4031,
    "fame/wishify-fame-cast.wav": 0.4468,
    "fame/wishify-fame-multiply.wav": 0.6647,
    "fame/wishify-fame-notify.wav": 0.3317,
    "fame/wishify-fame-overload.wav": 0.5192,
    "fame/wishify-fame-sample.wav": 0.7444,
    "fame/wishify-fame-start.wav": 0.9361,
    "game-start.wav": 0.9321,
    "happy/wishify-happy-advert.wav": 0.416,
    "happy/wishify-happy-cast.wav": 0.4523,
    "happy/wishify-happy-multiply.wav": 0.6156,
    "happy/wishify-happy-notify.wav": 0.3304,
    "happy/wishify-happy-overload.wav": 0.5809,
    "happy/wishify-happy-sample.wav": 0.8111,
    "happy/wishify-happy-start.wav": 0.9579,
    "love/wishify-love-advert.wav": 0.3909,
    "love/wishify-love-cast.wav": 0.4776,
    "love/wishify-love-multiply.wav": 0.6241,
    "love/wishify-love-notify.wav": 0.3329,
    "love/wishify-love-overload.wav": 0.537,
    "love/wishify-love-sample.wav": 0.7202,
    "love/wishify-love-start.wav": 0.9696,
    "notification_end.wav": 1.0,
    "peace/wishify-peace-advert.wav": 0.3978,
    "peace/wishify-peace-cast.wav": 0.4487,
    "peace/wishify-peace-multiply.wav": 0.59,
    "peace/wishify-peace-notify.wav": 0.3324,
    "peace/wishify-peace-overload.wav": 0.5942,
    "peace/wishify-peace-sample.wav": 0.8117,
    "peace/wishify-peace-start.wav": 0.9223,
    "pop.wav": 0.9996,
    "shopkeeper-voice.wav": 1.0,
    "transition.wav": 1.0,
    "wishify-purchase.wav": 0.9414
  };
  // Interface sounds and music were made for the game (sounds/source/), so
  // their levels are set here directly, about 2-4 LU under the wish sounds.
  const uiSounds = {
    hover: ["ui-hover.wav", .065],          // a glass tink when the pointer finds a button
    click: ["ui-click.wav", .155],          // a bubble for an ordinary press
    confirm: ["ui-confirm.wav", .094],      // two bells for a choice that moves you on
    open: ["ui-open.wav", .076],            // a rising sparkle when a panel opens
    close: ["ui-close.wav", .087],          // the sparkle falling when it closes
    on: ["ui-toggle-on.wav", .122],         // sound on
    off: ["ui-toggle-off.wav", .119]        // sound off
  };
  // "Boutique Daydream": a 16-bar loop at 84 BPM in A major. The game streams
  // the light MP3 copy of wishify-music.wav (1 MB instead of 13 MB). The file
  // fades in and out; the loop runs on the seamless body between.
  const musicFile = "wishify-music.mp3";
  const musicLevel = .058;
  const musicLoop = { start: 0.2, end: 45.914291666666664 };
  // Wind under the opening clouds: one gust leans left, the next right.
  const windFile = "intro-wind.wav";
  const windLevel = .12;
  const voiceLoop = { start: 0.01, end: 11.924625 };
  const soundVersion = "wind-2";
  let audio, master, enabled = true;
  const cache = new Map();
  const live = new Set();

  function context() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    if (!audio) {
      audio = new Context();
      master = audio.createGain();
      master.connect(audio.destination);
    }
    if (audio.state === "suspended") audio.resume().catch(() => {});
    return audio;
  }

  function load(path) {
    if (!cache.has(path)) {
      const ctx = context();
      cache.set(path, !ctx ? Promise.resolve(null) : fetch(new URL(path + "?v=" + soundVersion, soundBase))
        .then(response => { if (!response.ok) throw new Error(response.status); return response.arrayBuffer(); })
        // The callback form also works in older Safari.
        .then(data => new Promise((done, fail) => ctx.decodeAudioData(data, done, fail)))
        .catch(() => { console.warn("WISHIFY sound unavailable:", path); return null; }));
    }
    return cache.get(path);
  }

  function play(path, volume, rate = 1, always = false) {
    if (!enabled && !always) return;
    const ctx = context();
    if (!ctx) return;
    const asked = performance.now();
    load(path).then(buffer => {
      // A sound that arrives late would no longer match the moment.
      if (!buffer || (!enabled && !always) || audio !== ctx || performance.now() - asked > 350) return;
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      gain.gain.value = volume * (trims[path] ?? 1);
      source.connect(gain).connect(master);
      live.add(source);
      source.onended = () => live.delete(source);
      source.start();
    });
  }

  function wishFile(name, event) {
    return name + "/wishify-" + name + "-" + event + ".wav";
  }

  // Fetch everything after the first touch, so later sounds start on time.
  function warm() {
    removeEventListener("pointerdown", warm, true);
    removeEventListener("keydown", warm, true);
    load("wishify-purchase.wav");
    load(voiceFile);
    for (const [file] of Object.values(cues)) load(file);
    for (const [file] of Object.values(uiSounds)) load(file);
    music(musicWanted);
    for (const name of Object.keys(themes)) for (const event of wishEvents) load(wishFile(name, event));
  }
  addEventListener("pointerdown", warm, true);
  addEventListener("keydown", warm, true);

  function sound(name, event) {
    if (event === "purchase") return play("wishify-purchase.wav", wishLevel);
    if (!themes[name]) return;
    if (event === "notify") return play(wishFile(name, "notify"), wishLevel, .82 + Math.random() * .5);
    play(wishFile(name, wishEvents.has(event) ? event : "sample"), wishLevel);
  }

  function cue(name) {
    if (cues[name]) play(cues[name][0], cues[name][1]);
  }

  // Hover tinks are spaced out so sweeping across a row stays gentle.
  let lastHover = 0;
  function ui(name, always = false) {
    const sound = uiSounds[name];
    if (!sound) return;
    if (name === "hover") {
      const now = performance.now();
      if (now - lastHover < 70) return;
      lastHover = now;
    }
    play(sound[0], sound[1], 1, always);
  }

  // Background music plays in the shop, steps aside in the temple, dips while
  // the shopkeeper talks, and pauses when the tab is hidden. It picks up
  // where it stopped.
  let musicSource = null, musicGain = null, musicWanted = true, musicDuck = 1;
  let musicStarted = 0, musicOffset = 0;
  function musicTarget() {
    return musicLevel * musicDuck * (trims[musicFile] ?? 1);
  }
  function syncMusic(fade = 1.2) {
    const want = musicWanted && enabled && !document.hidden && !!audio;
    if (!want) {
      if (musicSource && audio) {
        const source = musicSource, gain = musicGain, span = musicLoop.end - musicLoop.start;
        musicOffset = (musicOffset + audio.currentTime - musicStarted) % span;
        gain.gain.cancelScheduledValues(audio.currentTime);
        gain.gain.setTargetAtTime(0, audio.currentTime, fade / 4);
        setTimeout(() => { try { source.stop(); } catch { /* It already ended. */ } }, fade * 1000 + 200);
      }
      musicSource = musicGain = null;
      return;
    }
    if (musicSource) {
      musicGain.gain.cancelScheduledValues(audio.currentTime);
      musicGain.gain.setTargetAtTime(musicTarget(), audio.currentTime, .35);
      return;
    }
    const ctx = audio;
    load(musicFile).then(buffer => {
      if (!buffer || musicSource || audio !== ctx || !(musicWanted && enabled && !document.hidden)) return;
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = musicLoop.start;
      source.loopEnd = musicLoop.end;
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(musicTarget(), ctx.currentTime + .35);
      source.connect(gain).connect(master);
      source.start(0, musicLoop.start + musicOffset);
      musicStarted = ctx.currentTime;
      musicSource = source;
      musicGain = gain;
    });
  }
  function music(on) {
    musicWanted = on;
    if (on && enabled) context();
    syncMusic();
  }
  document.addEventListener("visibilitychange", () => syncMusic(.4));

  // The opening wind plays only where the browser already allows sound (for
  // example after a click on the landing page). It never starts late.
  function intro() {
    const ctx = context();
    if (!ctx || !enabled) return;
    const asked = performance.now();
    const ready = Promise.race([ctx.state === "running" ? Promise.resolve() : ctx.resume().catch(() => {}),
      new Promise(done => setTimeout(done, 400))]);
    Promise.all([load(windFile), ready]).then(([buffer]) => {
      const late = (performance.now() - asked) / 1000;
      if (!buffer || !enabled || audio !== ctx || ctx.state !== "running" || late > 1.5) return;
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      gain.gain.value = windLevel;
      source.connect(gain).connect(master);
      live.add(source);
      source.onended = () => live.delete(source);
      source.start(0, late);
    });
  }

  // Fetch the music and the wind as the page opens. The music is queued
  // straight away, so it starts the moment the browser lets sound play.
  if (context()) {
    load(windFile);
    syncMusic();
  }

  // The shopkeeper's voice (Serotonin's host voice, 18 semitones lower, slowed
  // to 75% and evened out, no reverb) loops only while her words are typing.
  const voiceFile = "shopkeeper-voice.wav";
  const voiceLevel = .15;
  let voiceSource = null, voiceGain = null, voiceWanted = false;
  function voice(on) {
    voiceWanted = on && enabled;
    const duck = voiceWanted ? .62 : 1;
    if (duck !== musicDuck) { musicDuck = duck; if (musicSource) syncMusic(); }
    if (!voiceWanted) {
      if (voiceSource && audio) {
        const source = voiceSource, gain = voiceGain;
        gain.gain.setTargetAtTime(0, audio.currentTime, .04);
        setTimeout(() => { try { source.stop(); } catch { /* It already ended. */ } }, 250);
      }
      voiceSource = voiceGain = null;
      return;
    }
    if (voiceSource) return;
    const ctx = context();
    if (!ctx) return;
    load(voiceFile).then(buffer => {
      if (!buffer || !voiceWanted || voiceSource || audio !== ctx) return;
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      // The file fades in and out; the loop runs on the seamless body between.
      source.loopStart = voiceLoop.start;
      source.loopEnd = voiceLoop.end;
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(voiceLevel * (trims[voiceFile] ?? 1), ctx.currentTime + .06);
      source.connect(gain).connect(master);
      live.add(source);
      source.onended = () => live.delete(source);
      // Start somewhere new each time so short lines don't repeat one syllable.
      source.start(0, voiceLoop.start + Math.random() * (voiceLoop.end - voiceLoop.start));
      voiceSource = source;
      voiceGain = gain;
    });
  }

  function silence() {
    voiceWanted = false;
    voiceSource = voiceGain = null;
    for (const source of live) {
      try { source.stop(); } catch { /* It already ended. */ }
    }
    live.clear();
  }
  return { silence, theme: name => themes[name], paint, collage, setMotif, sound, cue, voice, ui, music, intro,
    toggleSound() {
      enabled = !enabled;
      if (!enabled) silence();
      syncMusic(.5);
      // The off sound still plays once, so the press is heard.
      ui(enabled ? "on" : "off", true);
      return enabled;
    } };
})();
