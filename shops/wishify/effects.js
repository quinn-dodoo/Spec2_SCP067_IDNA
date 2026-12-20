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
      cache.set(path, !ctx ? Promise.resolve(null) : fetch(new URL(path, soundBase))
        .then(response => { if (!response.ok) throw new Error(response.status); return response.arrayBuffer(); })
        // The callback form also works in older Safari.
        .then(data => new Promise((done, fail) => ctx.decodeAudioData(data, done, fail)))
        .catch(() => { console.warn("WISHIFY sound unavailable:", path); return null; }));
    }
    return cache.get(path);
  }

  function play(path, volume, rate = 1) {
    if (!enabled) return;
    const ctx = context();
    if (!ctx) return;
    const asked = performance.now();
    load(path).then(buffer => {
      // A sound that arrives late would no longer match the moment.
      if (!buffer || !enabled || audio !== ctx || performance.now() - asked > 350) return;
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      gain.gain.value = volume;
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

  // The shopkeeper's voice (Serotonin's host voice, 18 semitones lower, slowed
  // to 75% and evened out, no reverb) loops only while her words are typing.
  const voiceFile = "shopkeeper-voice.wav?v=3";
  const voiceLevel = .15;
  let voiceSource = null, voiceGain = null, voiceWanted = false;
  function voice(on) {
    voiceWanted = on && enabled;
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
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(voiceLevel, ctx.currentTime + .06);
      source.connect(gain).connect(master);
      live.add(source);
      source.onended = () => live.delete(source);
      // Start somewhere new each time so short lines don't repeat one syllable.
      source.start(0, Math.random() * buffer.duration);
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
  return { silence, theme: name => themes[name], paint, collage, setMotif, sound, cue, voice,
    toggleSound() { enabled = !enabled; if (!enabled) silence(); return enabled; } };
})();
