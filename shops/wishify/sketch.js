// WISHIFY by Tran Thanh Tam. Written with AI assistance (Claude) for code, mathematics and physics;
// all AI output was reviewed and edited by Tran Thanh Tam.
"use strict";

// WISHIFY runs from this one file, in twelve parts that load in order:
//  1. Wish themes, motifs and all sound: effects, interface sounds, music and the shopkeeper's voice.
//  2. Perfume spray and the pieces that follow the pointer.
//  3. Charms that orbit the hands, and the bloom when a wish is granted.
//  4. The desire portrait printed on the receipt.
//  5. The temple's generative paths and web, and the pop-up offers.
//  6. The blessing factory that copies the character.
//  7. The temple canvas: transition, sky, shrine, casting, melt and bursts.
//  8. The receipt, its hidden costs and the promise.
//  9. The overload timer, and lowering both hands to finish.
// 10. Camera, hand tracking, the golden orb and the free refill.
// 11. The shop: bottles, dialogue, menu and the opening.
// 12. Interface sounds for every button.


// ==============================================================================================
// 1. Wish themes, motifs and all sound: effects, interface sounds, music and the shopkeeper's voice
// ==============================================================================================

// Each SVG row holds four motifs per wish: two preview it, the rest unfold while holding.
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
    themes[name].pieces.forEach((piece, i) => emblem(layer, piece, i, large));
    // The glints sit outside the printed name.
    for (let i = 0; i < 23; i++) glint(layer, i, large);
    return layer;
  }

  function emblem(layer, piece, i, large) {
    const [x, y, size, turn] = slots[i];
    const item = scatter(layer, large ? x * 2.7 : x, large ? y * 1.53 : y,
      large ? size * 2.12 : size, turn, i, i < 2 ? "emblem tease" : "emblem");
    setMotif(item.firstChild, piece);
  }

  // One glint or fleck on a ring around the bottle, slightly random each visit.
  function glint(layer, i, large) {
    const angle = 2 * Math.PI * (i + Math.random() * .55) / 23;
    const radius = 6 + Math.random() * 6.2;
    const x = Math.cos(angle) * radius * (large ? 3.5 : 1);
    const y = (Math.sin(angle) * radius * .76 - 1.8) * (large ? 1.75 : 1);
    const size = (.42 + Math.random() * 1.35) * (large ? 1.82 : 1);
    const type = i % 3 === 0 ? "glint" : "fleck";
    scatter(layer, x, y, size, Math.round(angle * 180 / Math.PI), i,
      "dust " + type + (i % 6 === 0 ? " tease" : ""));
  }

  // Per-wish WAVs were rendered from the original synth and play at 0.2.
  const soundBase = new URL("sounds/", document.currentScript?.src || location.href);
  const wishEvents = new Set(["sample", "start", "multiply", "notify", "advert", "overload", "cast"]);
  const wishLevel = .2;
  const cues = {
    transition: ["scenes/shop-to-temple.wav", .2],  // the shop folds into the temple
    begin: ["scenes/temple-ready.wav", .26],        // the temple is ready for your hands
    pop: ["scenes/click-burst.wav", .24],           // a click bursts the scene or a window
    glitch: ["scenes/overload-glitch.wav", .11],    // the system overload begins
    end: ["scenes/receipt-print.wav", .19]          // the noise stops and the receipt prints
  };
  // Files are peak-normalised to -3 dBFS; these trims restore the original mix levels.
  const trims = {
    "wishes/beauty/beauty-advert.wav": 0.4493,
    "wishes/beauty/beauty-cast.wav": 0.4561,
    "wishes/beauty/beauty-multiply.wav": 0.6699,
    "wishes/beauty/beauty-notify.wav": 0.3271,
    "wishes/beauty/beauty-overload.wav": 0.5052,
    "wishes/beauty/beauty-sample.wav": 0.8863,
    "wishes/beauty/beauty-start.wav": 1.0,
    "wishes/belong/belong-advert.wav": 0.3824,
    "wishes/belong/belong-cast.wav": 0.4654,
    "wishes/belong/belong-multiply.wav": 0.6551,
    "wishes/belong/belong-notify.wav": 0.3267,
    "wishes/belong/belong-overload.wav": 0.5224,
    "wishes/belong/belong-sample.wav": 0.7586,
    "wishes/belong/belong-start.wav": 0.96,
    "wishes/body/body-advert.wav": 0.4123,
    "wishes/body/body-cast.wav": 0.4718,
    "wishes/body/body-multiply.wav": 0.5708,
    "wishes/body/body-notify.wav": 0.331,
    "wishes/body/body-overload.wav": 0.5258,
    "wishes/body/body-sample.wav": 0.8955,
    "wishes/body/body-start.wav": 0.952,
    "scenes/overload-glitch.wav": 0.9089,
    "wishes/fame/fame-advert.wav": 0.4031,
    "wishes/fame/fame-cast.wav": 0.4468,
    "wishes/fame/fame-multiply.wav": 0.6647,
    "wishes/fame/fame-notify.wav": 0.3317,
    "wishes/fame/fame-overload.wav": 0.5192,
    "wishes/fame/fame-sample.wav": 0.7444,
    "wishes/fame/fame-start.wav": 0.9361,
    "scenes/temple-ready.wav": 0.9321,
    "wishes/happy/happy-advert.wav": 0.416,
    "wishes/happy/happy-cast.wav": 0.4523,
    "wishes/happy/happy-multiply.wav": 0.6156,
    "wishes/happy/happy-notify.wav": 0.3304,
    "wishes/happy/happy-overload.wav": 0.5809,
    "wishes/happy/happy-sample.wav": 0.8111,
    "wishes/happy/happy-start.wav": 0.9579,
    "wishes/love/love-advert.wav": 0.3909,
    "wishes/love/love-cast.wav": 0.4776,
    "wishes/love/love-multiply.wav": 0.6241,
    "wishes/love/love-notify.wav": 0.3329,
    "wishes/love/love-overload.wav": 0.537,
    "wishes/love/love-sample.wav": 0.7202,
    "wishes/love/love-start.wav": 0.9696,
    "scenes/receipt-print.wav": 1.0,
    "wishes/peace/peace-advert.wav": 0.3978,
    "wishes/peace/peace-cast.wav": 0.4487,
    "wishes/peace/peace-multiply.wav": 0.59,
    "wishes/peace/peace-notify.wav": 0.3324,
    "wishes/peace/peace-overload.wav": 0.5942,
    "wishes/peace/peace-sample.wav": 0.8117,
    "wishes/peace/peace-start.wav": 0.9223,
    "scenes/click-burst.wav": 0.9996,
    "voice/shopkeeper-voice.wav": 1.0,
    "scenes/shop-to-temple.wav": 1.0,
    "scenes/wish-purchase.wav": 0.9414
  };
  // Interface sounds and music were made for the game, so their levels are set directly.
  const uiSounds = {
    hover: ["ui/ui-hover.wav", .065],        // a glass tink when the pointer finds a button
    click: ["ui/ui-click.wav", .155],        // a bubble for an ordinary press
    confirm: ["ui/ui-confirm.wav", .094],    // two bells for a choice that moves you on
    open: ["ui/ui-panel-open.wav", .076],    // a rising sparkle when a panel opens
    close: ["ui/ui-panel-close.wav", .087],  // the sparkle falling when it closes
    on: ["ui/ui-sound-on.wav", .122],        // sound on
    off: ["ui/ui-sound-off.wav", .119]       // sound off
  };
  // "Boutique Daydream": 16 bars, 84 BPM, A major. Streamed as MP3; loops between its fades.
  const musicFile = "music/boutique-daydream.mp3";
  const musicLevel = .058;
  const musicLoop = { start: 0.2, end: 45.914291666666664 };
  // Wind under the opening clouds: one gust leans left, the next right.
  const windFile = "ambience/intro-wind.wav";
  const windLevel = .12;
  const voiceLoop = { start: 0.01, end: 11.924625 };
  const soundVersion = "folders-1";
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

  // Route a buffer through its own gain into the master bus.
  function connect(ctx, buffer, level, options = {}) {
    const node = ctx.createBufferSource();
    const gain = ctx.createGain();
    node.buffer = buffer;
    Object.assign(node, options);
    gain.gain.value = level;
    node.connect(gain).connect(master);
    return { node, gain };
  }

  function loopOver(loop) {
    return { loop: true, loopStart: loop.start, loopEnd: loop.end };
  }

  // Remember a playing source so silence() can stop it.
  function track(node) {
    live.add(node);
    node.onended = () => live.delete(node);
  }

  function stopLater(node, ms) {
    setTimeout(() => { try { node.stop(); } catch { /* It already ended. */ } }, ms);
  }

  function play(path, volume, rate = 1, always = false) {
    if (!enabled && !always) return;
    const ctx = context();
    if (!ctx) return;
    const asked = performance.now();
    load(path).then(buffer => {
      // A sound that arrives late would no longer match the moment.
      if (!buffer || (!enabled && !always) || audio !== ctx || performance.now() - asked > 350) return;
      const { node } = connect(ctx, buffer, volume * (trims[path] ?? 1));
      node.playbackRate.value = rate;
      track(node);
      node.start();
    });
  }

  function wishFile(name, event) {
    return "wishes/" + name + "/" + name + "-" + event + ".wav";
  }

  // Fetch everything after the first touch, so later sounds start on time.
  function warm() {
    removeEventListener("pointerdown", warm, true);
    removeEventListener("keydown", warm, true);
    load("scenes/wish-purchase.wav");
    load(voiceFile);
    for (const [file] of Object.values(cues)) load(file);
    for (const [file] of Object.values(uiSounds)) load(file);
    music(musicWanted);
    for (const name of Object.keys(themes)) for (const event of wishEvents) load(wishFile(name, event));
  }
  addEventListener("pointerdown", warm, true);
  addEventListener("keydown", warm, true);

  function sound(name, event) {
    if (event === "purchase") return play("scenes/wish-purchase.wav", wishLevel);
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

  // Music plays in the shop, fades out in the temple, dips under the voice and pauses when hidden.
  let musicSource = null, musicGain = null, musicWanted = true, musicDuck = 1;
  let musicStarted = 0, musicOffset = 0;
  function musicTarget() {
    return musicLevel * musicDuck * (trims[musicFile] ?? 1);
  }
  function syncMusic(fade = 1.2) {
    if (!(musicWanted && enabled && !document.hidden && !!audio)) return fadeOutMusic(fade);
    if (!musicSource) return startMusic(audio);
    musicGain.gain.cancelScheduledValues(audio.currentTime);
    musicGain.gain.setTargetAtTime(musicTarget(), audio.currentTime, .35);
  }

  // Remember where the loop was, so the music resumes from the same bar.
  function fadeOutMusic(fade) {
    if (musicSource && audio) {
      const span = musicLoop.end - musicLoop.start;
      musicOffset = (musicOffset + audio.currentTime - musicStarted) % span;
      musicGain.gain.cancelScheduledValues(audio.currentTime);
      musicGain.gain.setTargetAtTime(0, audio.currentTime, fade / 4);
      stopLater(musicSource, fade * 1000 + 200);
    }
    musicSource = musicGain = null;
  }

  function startMusic(ctx) {
    load(musicFile).then(buffer => {
      if (!buffer || musicSource || audio !== ctx || !(musicWanted && enabled && !document.hidden)) return;
      const { node, gain } = connect(ctx, buffer, 0, loopOver(musicLoop));
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(musicTarget(), ctx.currentTime + .35);
      node.start(0, musicLoop.start + musicOffset);
      musicStarted = ctx.currentTime;
      musicSource = node;
      musicGain = gain;
    });
  }
  function music(on) {
    musicWanted = on;
    if (on && enabled) context();
    syncMusic();
  }
  document.addEventListener("visibilitychange", () => syncMusic(.4));

  // The wind plays only when sound is already allowed, and never late.
  function intro() {
    const ctx = context();
    if (!ctx || !enabled) return;
    const asked = performance.now();
    Promise.all([load(windFile), soundAllowed(ctx)]).then(([buffer]) => {
      const late = (performance.now() - asked) / 1000;
      if (!buffer || !enabled || audio !== ctx || ctx.state !== "running" || late > 1.5) return;
      const { node } = connect(ctx, buffer, windLevel);
      track(node);
      node.start(0, late);
    });
  }

  // Settles once the context runs, or after 400 ms if the browser still blocks sound.
  function soundAllowed(ctx) {
    const resumed = ctx.state === "running" ? Promise.resolve() : ctx.resume().catch(() => {});
    return Promise.race([resumed, new Promise(done => setTimeout(done, 400))]);
  }

  // Fetch music and wind on load; the music starts as soon as sound is allowed.
  if (context()) {
    load(windFile);
    syncMusic();
  }

  // The shopkeeper's voice (Serotonin's host voice, pitched down and slowed) loops while she types.
  const voiceFile = "voice/shopkeeper-voice.wav";
  const voiceLevel = .15;
  let voiceSource = null, voiceGain = null, voiceWanted = false;
  function voice(on) {
    voiceWanted = on && enabled;
    const duck = voiceWanted ? .62 : 1;
    if (duck !== musicDuck) { musicDuck = duck; if (musicSource) syncMusic(); }
    if (!voiceWanted) return stopVoice();
    if (voiceSource) return;
    const ctx = context();
    if (ctx) startVoice(ctx);
  }

  function stopVoice() {
    if (voiceSource && audio) {
      voiceGain.gain.setTargetAtTime(0, audio.currentTime, .04);
      stopLater(voiceSource, 250);
    }
    voiceSource = voiceGain = null;
  }

  // The file fades in and out; the loop runs on the seamless body between.
  function startVoice(ctx) {
    load(voiceFile).then(buffer => {
      if (!buffer || !voiceWanted || voiceSource || audio !== ctx) return;
      const { node, gain } = connect(ctx, buffer, 0, loopOver(voiceLoop));
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(voiceLevel * (trims[voiceFile] ?? 1), ctx.currentTime + .06);
      track(node);
      // Start somewhere new each time so short lines don't repeat one syllable.
      node.start(0, voiceLoop.start + Math.random() * (voiceLoop.end - voiceLoop.start));
      voiceSource = node;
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

// ==============================================================================================
// 2. Perfume spray and the pieces that follow the pointer
// ==============================================================================================

// One transparent 1404 × 790 layer; coordinates are in artwork units.
const wishSpray = (() => {
  const W = 1404, H = 790, capacity = 180;
  const palette = ["#ff00c3", "#5700ff", "#b7e44a", "#ffce00", "#002bff", "#fff"];
  const tau = Math.PI * 2;
  const random = (min, max) => min + Math.random() * (max - min);
  const choose = array => array[Math.floor(Math.random() * array.length)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  canvas.className = "wish-spray";
  canvas.width = W;
  canvas.height = H;
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  const motifs = new Image();
  motifs.src = "assets/wish-motifs.svg";
  const bank = new Map();
  let particles = [];
  let stream = null;
  let last = 0, frame = 0;
  let trailsAt = 0;

  // Vector masks traced from the artist's PNGs (270 × 380 view), keeping their tint and grain.
  const fragments = {
    beauty: [
      [83, 237, 142, 90, "M85 289Q103 256 127 246Q138 240 151 249Q163 233 179 244Q198 259 222 268Q227 277 210 279Q202 309 161 320Q118 328 85 289Z"],
      [5, 94, 99, 100, "M42 95L67 119L100 112L86 144L102 169L69 169L47 193L40 162L5 144L37 130Z"]
    ],
    love: [
      [21, 142, 234, 172, "M21 304Q23 239 65 198Q98 165 112 151Q126 140 152 172Q176 149 194 157L228 181Q255 193 249 218L234 239Q212 244 190 263Q178 268 176 252Q180 234 207 224L187 195Q176 187 156 205Q150 209 147 199L123 191L99 224L92 244Q105 262 129 262Q157 256 177 278L172 286Q139 277 113 289L63 298Z"],
      [149, 151, 105, 117, "M152 180Q173 143 196 158L233 183Q255 200 247 220L235 240Q207 244 190 265Q171 261 184 244L209 224L188 194L159 205Z"]
    ],
    body: [
      [35, 138, 205, 208, "M100 139L112 172L139 164L170 172L166 181L217 181L210 189L164 190L155 220L209 218L239 215L229 226L214 231L210 244L153 250L168 304L172 343L158 325L132 301L105 299L112 253L82 243L41 263L36 258L77 236L97 187L66 185L58 174L102 179Z"],
      [65, 165, 109, 146, "M67 173L101 178L135 167L171 174L165 190L145 192L151 224L165 273L130 306L113 256L74 239L96 188L71 186Z"]
    ],
    happy: [
      [78, 161, 125, 196, "M80 163Q123 172 186 163Q184 194 165 206L169 258L202 354L152 354L137 329Q85 320 80 294L94 229L108 221L105 200Z"],
      [78, 159, 111, 55, "M79 163Q130 174 187 163Q173 212 125 211Q94 209 79 163Z"]
    ],
    belong: [
      [43, 132, 185, 214, "M61 271Q38 241 59 193Q81 120 149 141Q214 153 209 226Q231 249 209 268L211 321L183 312L177 340L92 339L81 302L59 303Z"],
      [60, 155, 151, 157, "M60 179H114C98 140 157 157 145 179H187V218C222 205 215 257 187 245V294H148C165 266 101 261 119 294H60V246C103 263 104 202 60 217Z"]
    ],
    fame: [
      [26, 130, 218, 188, "M135 131L163 189L242 189L178 232L212 316L134 260L52 316L87 232L27 189L103 189Z"],
      [86, 184, 102, 101, "M137 185L154 214L187 229L155 244L135 283L119 246L87 233L119 215Z"]
    ],
    peace: [
      [25, 100, 196, 219, "M26 319Q45 215 107 178L97 193L115 141L121 162L149 105L150 146L174 114L170 144L200 127L180 172L218 155Q185 230 133 238L148 222L101 264L102 246L60 271Z"],
      [60, 175, 180, 114, "M60 254Q126 166 231 180L201 201L237 198L191 227L216 227L173 245L184 254L128 245L151 271L95 252L62 287Z"]
    ]
  };

  function register(wish, image) {
    const prepare = () => {
      if (image.naturalWidth) bank.set(wish.id, fragments[wish.id].map(part => cutFragment(wish, image, part)));
    };
    if (image.complete) prepare();
    else image.addEventListener("load", prepare, { once: true });
  }

  // Clip one traced piece out of the bottle photo, with a thin white edge.
  function cutFragment(wish, image, [x, y, w, h, path]) {
    const cut = document.createElement("canvas");
    cut.width = w + 4;
    cut.height = h + 4;
    const pen = cut.getContext("2d");
    const mask = new Path2D(path);
    pen.translate(2 - x, 2 - y);
    pen.save();
    pen.clip(mask);
    pen.drawImage(image, 135 - wish.center * 2, 6 - wish.top * 2, 2160, 2160);
    pen.restore();
    pen.strokeStyle = "#fff9"; pen.lineWidth = 1.5; pen.stroke(mask);
    return cut;
  }

  function place(layer) {
    stop();
    particles = [];
    ctx.clearRect(0, 0, W, H);
    layer.append(canvas);
  }

  function position(nozzle) {
    const bounds = canvas.getBoundingClientRect();
    const point = nozzle.getBoundingClientRect();
    return { x: (point.left - bounds.left) * W / bounds.width, y: (point.top - bounds.top) * H / bounds.height };
  }

  function emit(name, origin, quantity, mode) {
    const theme = wishEffects.theme(name);
    const assets = bank.get(name);
    const count = reduced.matches ? Math.min(2, quantity) : quantity;
    for (let i = 0; i < count; i++) particles.push(particle(theme, assets, origin, mode));
    particles.splice(0, Math.max(0, particles.length - capacity));
    wake();
  }

  // The spray fans out from the nozzle; prayers and trails burst in every direction.
  function particle(theme, assets, origin, mode) {
    const reception = mode === "spray", strong = mode === "prayer";
    const phase = random(0, tau);
    const angle = reception ? random(-.82, .81) : phase;
    const speed = reception ? random(3.05, 7.6) : strong ? random(4.2, 12.8) : random(2.5, 4);
    const kind = Math.random();
    const photo = assets && kind < .52 ? choose(assets) : null;
    const size = photo ? random(23, 56) : kind < .82 ? random(30, 60) : random(9, 32);
    const group = Math.floor(random(0, 3));
    const motion = { x: origin.x, y: origin.y, ox: origin.x, oy: origin.y, side: reception ? 1 : Math.sign(Math.cos(angle)),
      vx: speed * Math.cos(angle), vy: speed * Math.sin(angle) + (reception && origin.y < 190 ? 1.35 : -.85),
      age: 0, life: reduced.matches ? 24 : random(66, 126), phase, group, reception, mode, photo };
    return Object.assign(motion, looks(theme, photo, kind, size * (strong ? 1.34 : mode === "trail" ? .61 : 1)));
  }

  function looks(theme, photo, kind, size) {
    return {
      behavior: theme.behavior,
      motif: !photo && kind < .82 ? choose(theme.pieces) : null,
      points: theme.behavior === "burst" ? 8 : choose([4, 5, 6]),
      angle: random(-.55, .55), spin: random(-.024, .024), color: choose(palette), size
    };
  }

  // Smoothly interpolated noise keeps neighbouring wisps moving as a current.
  function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fade = u => u * u * (3 - 2 * u);
    const u = fade(x - ix), v = fade(y - iy);
    const hash = (a, b) => {
      const value = Math.sin(127.1 * a + 311.7 * b) * 43758.5453;
      return value - Math.floor(value);
    };
    return ((1 - u) * hash(ix, iy) + u * hash(ix + 1, iy)) * (1 - v)
      + ((1 - u) * hash(ix, iy + 1) + u * hash(ix + 1, iy + 1)) * v;
  }

  // Each wish moves its particles its own way: a function nudges the velocity and returns the drag.
  const behaviors = {
    orbit(p, dt, m) {
      // Curl towards a moving elliptical orbit after leaving the nozzle.
      const radius = p.reception ? 58 + p.group * 30 : 136 + p.group * 54;
      const a = p.phase + p.age * .046;
      const cx = p.reception ? 175 + p.age * 1.5 : 0;
      p.vx += (cx + Math.cos(a) * radius - m.dx) * .0031 * dt;
      p.vy += (m.offset + Math.sin(a) * radius * .71 - m.dy) * .0035 * dt;
      p.angle += .034 * dt;
      return .94;
    },
    attraction(p, dt, m) {
      p.vx += ((p.reception ? 266 : 0) - m.dx) * (p.reception ? .00089 : .00042) * dt;
      p.vy += (m.offset + Math.cos(m.t) * 44 - m.dy) * (p.reception ? .00145 : .00059) * dt;
      return p.reception ? .986 : .994;
    },
    stretch(p, dt, m) {
      p.vy += Math.cos(m.t) * .17 * dt;
      p.vx += Math.sin(m.t) * .045 * dt;
      return 1;
    },
    bounce(p, dt) {
      const floor = (p.reception ? 529 : 590) - p.size * .38;
      p.vy += .184 * dt;
      if (p.y > floor && p.vy > 0) { p.y = floor; p.vy *= -.84; }
      return 1;
    },
    cluster(p, dt, m) {
      const angle = p.group * tau / 3;
      const x = (p.reception ? 200 : 0) + Math.cos(angle) * (p.reception ? 102 : 256) + Math.cos(p.phase) * 36;
      const y = Math.sin(angle) * (p.reception ? 78 : 170) + Math.sin(p.phase) * 34;
      p.vx += (x - m.dx) * .0023 * dt;
      p.vy += (y - m.dy) * .0023 * dt;
      return .956;
    },
    burst(p, dt, m) {
      p.vx += p.side * .087 * dt;
      p.vy += Math.sin(m.t) * .175 * dt;
      p.angle += .031 * dt;
      return 1;
    },
    flow(p, dt, m) {
      const a = (noise(p.x * .004, p.y * .006 + m.time * .00033) - .5) * 5.25;
      const mix = 1 - .97 ** dt;
      p.vx += (Math.cos(a) * p.side * 2.4 - p.vx) * mix;
      p.vy += (Math.sin(a) * 2.25 - p.vy) * mix;
      return 1;
    }
  };

  function step(p, dt, time) {
    p.age += dt;
    const m = { t: p.age * .064 + p.phase, dx: p.x - p.ox, dy: p.y - p.oy, offset: p.reception && p.oy < 190 ? 82 : 0, time };
    const drag = behaviors[p.behavior]?.(p, dt, m) ?? 1;
    p.vx *= drag ** dt;
    p.vy *= drag ** dt;
    const move = reduced.matches ? .37 * dt : dt;
    p.x += p.vx * move;
    p.y += p.vy * move;
    p.angle += p.spin * move;
  }

  // A drawn shape for particles without a photo or motif: oval, bar or star.
  function vector(p, size) {
    const radius = size * .5;
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    fill.addColorStop(0, "#fff"); fill.addColorStop(.83, p.color); fill.addColorStop(1, "#fff");
    ctx.fillStyle = fill;
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = .8;
    ctx.beginPath();
    if (p.behavior === "flow" || p.behavior === "attraction") ctx.ellipse(0, 0, radius * .82, radius, 0, 0, tau);
    else if (p.behavior === "bounce" && p.group !== 1) ctx.roundRect(-radius * .28, -radius, radius * .56, size, 1.5);
    else star(p, radius);
    ctx.fill();
    ctx.stroke();
  }

  function star(p, radius) {
    for (let i = 0; i < p.points * 2; i++) {
      const a = i * Math.PI / p.points;
      const r = i % 2 ? radius * (.17 + .05 * p.group) : radius;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
  }

  function draw(p) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.age / 4, (p.life - p.age) / 33);
    ctx.translate(p.x, p.y); ctx.rotate(p.angle);
    const size = drawnSize(p);
    if (p.photo) {
      const factor = size / Math.max(p.photo.width, p.photo.height);
      const w = p.photo.width * factor, h = p.photo.height * factor;
      ctx.drawImage(p.photo, -w / 2, -h / 2, w, h);
    } else if (p.motif !== null && motifs.naturalWidth) {
      ctx.drawImage(motifs, p.motif % 4 * 200, Math.floor(p.motif / 4) * 200,
        200, 200, -size / 2, -size / 2, size, size);
    } else vector(p, size);
    ctx.restore();
  }

  // Particles grow in; stretch wobbles, bounce pulses and burst keeps growing.
  function drawnSize(p) {
    let size = p.size * Math.min(1, .22 + p.age * .065);
    if (p.behavior === "stretch") {
      const warp = Math.sin(p.age * .12 + p.phase);
      ctx.scale(1 + warp * .55, 1 - warp * .25);
    }
    if (p.behavior === "bounce") size *= 1 + Math.sin(p.age * .15) * .2;
    if (p.behavior === "burst") size *= 1 + p.age * .008;
    return size;
  }

  // Desire follows you: one piece per discovery, using the spray's masks and clock.
  const keepsakes = {
    beauty: { tile: 0, size: 52 },
    love:   { tile: 1, size: 51 },
    body:   { tile: 10, photo: 0, size: 56 },
    happy:  { tile: 12, size: 47 },
    belong: { tile: 16, photo: 1, size: 44 },
    fame:   { tile: 22, photo: 0, size: 47 },
    peace:  { tile: 24, size: 51 }
  };
  const collected = new Map();
  const sampled = new Set();
  // Reuse the same cutouts after leaving the counter; hovers and samples stay distinct.
  function emblem(pen, name, size) {
    const {tile,photo}=keepsakes[name];
    const cut=bank.get(name)?.[photo];
    if(cut){
      const k=size/Math.max(cut.width,cut.height);
      pen.drawImage(cut,-cut.width*k/2,-cut.height*k/2,cut.width*k,cut.height*k);
    } else if(motifs.naturalWidth) {
      pen.drawImage(motifs,tile%4*200,Math.floor(tile/4)*200,200,200,-size/2,-size/2,size,size);
    }
  }
  const orbit = document.createElement("div");
  orbit.className = "desires";
  orbit.setAttribute("aria-hidden", "true");
  const room = document.querySelector(".boutique");
  room.append(orbit);
  const pointer = { x: W / 2, y: H / 2 };
  let phase = 0;

  function wake() {
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }

  function follow(x, y) {
    const box = room.getBoundingClientRect();
    pointer.x = (x - box.left) * W / box.width;
    pointer.y = (y - box.top) * H / box.height;
    orbit.hidden = false;
    if (collected.size) wake();
  }

  function collect(wish, event) {
    const vial = wish.button.querySelector(".potion-art").getBoundingClientRect();
    const cx = vial.left + vial.width * .5;
    const cy = vial.top + vial.height * .55;
    follow(event?.clientX ?? cx, event?.clientY ?? cy);
    if (collected.has(wish.id)) return;
    const { size } = keepsakes[wish.id];
    const piece = keepsake(wish.id);
    const box = room.getBoundingClientRect();
    const x = (cx - box.x) * W / box.width;
    const y = (cy - box.y) * H / box.height;
    collected.set(wish.id, { piece, x, y, cx: x, cy: y, age: 0, size });
    orbit.append(piece);
    wake();
  }

  // The photo cutout of a discovered wish, or its motif when the photo is not ready.
  function keepsake(id) {
    const { tile, photo, size } = keepsakes[id];
    const piece = document.createElement("span");
    piece.dataset.desire = id;
    piece.style.width = size * 100 / W + "cqw";
    const cutout = bank.get(id)?.[photo];
    if (cutout) piece.append(cutout);
    else {
      const vector = document.createElement("i");
      wishEffects.setMotif(vector, tile);
      piece.append(vector);
    }
    return piece;
  }

  function moveDesires(dt) {
    if (!collected.size || orbit.hidden) return false;
    const still = reduced.matches;
    if (!still) phase += dt * .004;
    const count = collected.size;
    const radius = (room.hasAttribute("data-react") ? 82 : 48) + count * 3.6;
    const inset = radius + 29;
    const centerX = Math.max(inset, Math.min(W - inset, pointer.x));
    const centerY = Math.max(inset, Math.min(H - inset, pointer.y));
    let i = 0;
    for (const item of collected.values()) moveDesire(item, i++, { dt, still, count, radius, centerX, centerY });
    return !still;
  }

  // Later pieces lag further behind and ring loosely around a resting pointer.
  function moveDesire(item, i, o) {
    const ease = o.still ? 1 : 1 - (.75 + i * .024) ** o.dt;
    item.cx += (o.centerX - item.cx) * ease;
    item.cy += (o.centerY - item.cy) * ease;
    const a = -2.25 + i * tau / o.count + phase;
    const distance = o.radius + (o.still ? 0 : Math.sin(phase * 5 + i * 2) * 6);
    const slide = o.still ? 1 : 1 - .81 ** o.dt;
    item.x += (item.cx + Math.cos(a) * distance - item.x) * slide;
    item.y += (item.cy + Math.sin(a) * distance - item.y) * slide;
    item.age += o.dt;
    placeDesire(item, a, i, o.still ? 1 : Math.min(1, item.age / 22));
  }

  // A new piece pops up with a small lift before joining the ring.
  function placeDesire(item, a, i, appear) {
    const scale = .12 + .88 * (1 - (1 - appear) ** 3) + Math.sin(appear * Math.PI) * .21;
    const lift = Math.sin(appear * Math.PI) * 36;
    const turn = Math.sin(a * 2 + i) * 13;
    const x = item.x * 100 / item.size;
    const y = (item.y - lift) * 100 / item.size;
    item.piece.style.transform = "translate3d(" + x + "%," + y + "%,0) rotate(" + turn + "deg) scale(" + scale + ")";
  }

  function hideDesires() { orbit.hidden = true; }
  function resetDesires() {
    hideDesires();
    collected.clear();
    sampled.clear();
    orbit.replaceChildren();
    phase = 0;
  }
  reduced.addEventListener("change", wake);

  function tick(time) {
    const dt = Math.min(2.5, Math.max(0, time - last) / (1000 / 60));
    last = time;
    if (stream && time >= stream.next) spray(time);
    const following = moveDesires(dt);
    if (particles.length) ctx.clearRect(0, 0, W, H);
    const kept = advance(dt, time);
    frame = stream || kept || following ? requestAnimationFrame(tick) : 0;
  }

  // Move and draw every particle, keeping only those still alive and near the stage.
  function advance(dt, time) {
    let kept = 0;
    for (const p of particles) {
      step(p, dt, time);
      if (p.age >= p.life || p.x < -100 || p.x > W + 100 || p.y < -100 || p.y > H + 100) continue;
      draw(p);
      particles[kept++] = p;
    }
    particles.length = kept;
    return kept;
  }

  // Keep the stream going at a steady rate, catching up by at most two batches.
  function spray(time) {
    const interval = reduced.matches ? 240 : 60;
    const batches = Math.min(2, 1 + Math.floor((time - stream.next) / interval));
    stream.next = Math.max(time, stream.next + batches * interval);
    emit(stream.name, stream.point(), batches * (stream.mode === "prayer" ? 3 : 2), stream.mode);
  }

  function start(name, point, mode = "spray") {
    stream = { name, point, mode, next: performance.now() + 60 };
    emit(name, point(), mode === "spray" ? 10 : 22, mode);
  }

  function trail(name, points, time) {
    if (time - trailsAt < 103 || stream) return;
    trailsAt = time;
    for (const point of points) emit(name, point, 1, "trail");
  }

  function stop() { stream = null; }
  // Reuse the nozzle’s photographic cutouts and motif atlas in the ritual.
  function fragment(pen, name, index, size) {
    const photos = bank.get(name);
    if (index % 3 === 1 && photos?.length) {
      const image = photos[index % photos.length];
      const k = size / Math.max(image.width, image.height);
      pen.drawImage(image, -image.width * k / 2, -image.height * k / 2, image.width * k, image.height * k);
    } else if (motifs.naturalWidth) {
      const pieces = wishEffects.theme(name).pieces;
      const tile = pieces[index % pieces.length];
      pen.drawImage(motifs, tile % 4 * 200, Math.floor(tile / 4) * 200, 200, 200, -size / 2, -size / 2, size, size);
    }
  }
  return { emblem, sample(id){sampled.add(id);},
    discoveries(){return {seen:[...collected.keys()],samples:[...sampled]};},
    register, place, position, start, stop, trail, collect, follow, hideDesires, resetDesires, fragment };
})();

// ==============================================================================================
// 3. Charms that orbit the hands, and the bloom when a wish is granted
// ==============================================================================================

// One identity for the counter disc, the shrine orbit and the print; only coarse positions are kept, never camera images.
const desire=(()=>{
  const tau=Math.PI*2, W=1204,H=676;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  let seed,seen,samples,tracks,last,focus,followers;
  function reset(){
    seed=crypto.getRandomValues(new Uint32Array(1))[0];
    seen=[];samples=[];tracks=[[],[],[]];last=[];followers=[];
  }
  reset();
  function enter(id){
    focus=id;
    const found=wishSpray.discoveries();
    samples=[...new Set([...samples,...found.samples])];
    seen=[...new Set([...seen,...found.seen,id])];
    followers=seen.map((name,i)=>({name,x:598,y:512,offset:tau*i/seen.length}));
    last=[];
  }
  function point(x,y,slot=0) {
    if(!Number.isFinite(x+y))return;
    const now=performance.now(),old=last[slot];
    const u=Math.round(100*clamp(x)),v=Math.round(100*clamp(y));
    if(old&&(now-old.at<60||Math.hypot(old.u-u,old.v-v)<3))return;
    last[slot]={u,v,at:now};
    const points=tracks[slot];
    // Retain the beginning of a gesture even during long exhibition runs.
    if(points.length>=192)tracks[slot]=points.filter((_,i)=>i%2===0);
    tracks[slot].push([u,v]);
  }
  const palms=hands=>hands.map(h=>({x:h.x*W/1404,y:h.y*H/790})).sort((a,b)=>a.x-b.x);
  function traceHands(hands){
    palms(hands).forEach((p,i)=>point(p.x/W,p.y/H,i+1));
  }
  function snapshot(){
    return {seed,seen:[...seen],samples:[...samples],tracks:tracks.map(p=>p.slice())};
  }
  function token(c,name,i,x,y,r,rotation,alpha,original=false) {
    c.save();c.translate(x,y);c.rotate(rotation);c.globalAlpha*=clamp(alpha);
    if(original)wishSpray.emblem(c,name,r);
    else wishSpray.fragment(c,name,i,r);
    c.restore();
  }
  // Small, damped moves keep the charms legible while the factory copies them.
  function orbit(c,t,hands,cursor,order,quiet,attract=0){
    const anchors=hands.length?palms(hands):[cursor];
    const copies=quiet?0:Math.min(7,Math.max(0,order-1));
    const n=Math.max(anchors.length,followers.length);
    for(let i=0;i<n;i++)orbitFollower(c,t,i,anchors[i%anchors.length],{copies,quiet,attract});
  }
  function orbitFollower(c,t,i,p,o){
    const f=followers[i%followers.length],duplicate=i>=followers.length;
    const a=f.offset+t*.68+i*.13+(duplicate?Math.PI:0);
    const [px,py]=followerPosition(f,p,a,t,i,o,duplicate);
    const r=(f.name===focus?69:52)*(1+o.copies*.056);
    c.save();c.lineWidth=1.3;c.strokeStyle="#fffff2ad";
    c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(px,p.y+Math.cos(a)*33,px,py);c.stroke();
    for(let j=o.copies;j>0;j--){
      const z=a+j*.57+t*.27, radius=24+j*16;
      token(c,f.name,j,px+radius*Math.cos(z),py+radius*Math.sin(z),r*(1-j*.071),z,.78-j*.068,j%2===0);
    }
    token(c,f.name,i,px,py,r,Math.sin(a*2)*.21,1,true);
    c.restore();
  }
  // Ease a charm towards its place on the orbit; attract pulls it to the centre.
  function followerPosition(f,p,a,t,i,o,duplicate){
    const d=61+followers.length*3+Math.sin(t*1.7+i)*8;
    const x=Math.max(32,Math.min(W-32,(p.x+Math.cos(a)*d)*(1-o.attract)+598*o.attract));
    const y=Math.max(76,Math.min(H-33,(p.y+Math.sin(a)*d*.82)*(1-o.attract)+420*o.attract));
    const k=o.quiet||duplicate?1:.18;
    const px=f.x+(x-f.x)*k,py=f.y+(y-f.y)*k;
    if(!duplicate){f.x=px;f.y=py;}
    return [px,py];
  }
  // A short colour bloom around the granted wish that fades when the refill is offered.
  function bloom(c,seconds,hands,cursor,quiet){
    const s={seconds,quiet,release:quiet?1:ease((seconds-1.14)/2.05),open:quiet?1:ease(seconds/.72),t:quiet?0:seconds};
    s.beat=quiet?0:Math.sin(s.t*5)*.045*(1-s.release);
    s.colors=wishEffects.theme(focus).colors;
    const anchors=hands.length?palms(hands):[cursor];
    garland(c,s,anchors);
    for(let side=0;side<2;side++)aura(c,s,anchors,side);
  }
  // The two hands frame a single garland. Keep its centre clear for type.
  function garland(c,s,anchors){
    const left=anchors[0],right=anchors.at(-1);
    const mx=602+((left.x+right.x)/2-602)*.16, my=341+((left.y+right.y)/2-338)*.17;
    const rx=373+Math.abs(right.x-left.x)*.121,ry=211+Math.abs(right.y-left.y)*.11;
    const tilt=Math.atan2(right.y-left.y,Math.max(240,right.x-left.x))*.39;
    c.save();c.translate(mx,my);c.rotate(tilt);
    c.globalAlpha=.78*s.open*(1-s.release*.76);
    c.strokeStyle="#fff5cc";c.lineWidth=2;
    c.beginPath();c.ellipse(0,0,rx,ry,0,0,tau);c.stroke();
    for(let j=0;j<seen.length;j++){
      const angle=j*tau/seen.length+s.t*.46;
      token(c,seen[j],j,rx*Math.cos(angle),ry*Math.sin(angle),76,Math.sin(s.t+j)*.28,1,true);
    }
    c.restore();
  }
  // One glowing aura beside each hand, with rings and charms that drop away.
  function aura(c,s,anchors,side){
    const anchor=anchors[side%anchors.length];
    const x=(side?1004:200)+(anchor.x-(anchors.length>1?(side?904:300):602))*.155;
    const y=327+(anchor.y-338)*.4;
    const radius=(82+s.open*84)*(1-s.release*.38+s.beat);
    c.save();c.translate(x,y);
    c.globalAlpha=.94-s.release*.39;
    glow(c,s.colors[0]);
    rings(c,s.t,radius);
    for(let i=0;i<16;i++)fallingCharm(c,s,side,i,radius);
    token(c,focus,0,0,0,(182+s.beat*320)*(1-s.release*.39)*s.open,Math.sin(s.t)*.09,1);
    c.restore();
  }
  function rings(c,t,radius){
    for(let i=0;i<3;i++){
      c.beginPath();c.ellipse(0,0,radius*1.13,radius*.54,t*(i%2?.24:-.24)+i*1.03,0,tau);
      c.lineWidth=i===0?3:1.35;c.strokeStyle=i===0?"#ceff2d":"#fff";c.stroke();
    }
  }
  function glow(c,color){
    const light=c.createRadialGradient(0,0,2,0,0,255);
    light.addColorStop(0,"#fff");light.addColorStop(.38,color);light.addColorStop(1,color+"00");
    c.fillStyle=light;c.fillRect(-255,-255,510,510);
  }
  function fallingCharm(c,s,side,i,radius){
    const idx=i+side*16;
    const a=i*tau/16+s.t*(side?.44:-.44);
    const name=i%3?focus:seen[idx%seen.length];
    const drop=s.quiet?1:ease((s.seconds-1.15-(i*7%16)*.087)/1.6);
    const fall=drop*drop*(380+i*12);
    token(c,name,idx,Math.cos(a)*radius*(i%2?.78:1.1)+drop*Math.sin(a*5)*60,
      Math.sin(a)*radius*.93+fall,s.open*(i%2?59:85),a*.23+drop*2,1-drop,i%3===0);
  }
  return {reset,enter,point,traceHands,orbit,bloom,snapshot};
})();

// ==============================================================================================
// 4. The desire portrait printed on the receipt
// ==============================================================================================

// A print of the player's route, drawn from local assets, never from the live camera canvas.
const wishPrint=(()=>{
  const lotus=new Image();
  lotus.src="assets/ritual/lotus.svg";
  const tau=Math.PI*2;
  const reflections={
    beauty:"You asked for beauty. I sold you another mirror.",
    love:"You asked for love. I sold you the butterflies.",
    body:"You asked to move freely. I sold you a shape.",
    happy:"You asked for joy. I sold you a refill.",
    belong:"You asked to belong. I sold you a uniform.",
    fame:"You asked to be heard. I sold you an audience.",
    peace:"You asked for quiet. I kept making offers."
  };

  const ink="#4000ad", lime="#c6fa27", cream="#fffde7";

  function print(canvas,record,pledge){
    const pr=printer(canvas,record), c=pr.c;
    c.setTransform(canvas.width/pr.W,0,0,canvas.height/pr.H,0,0);c.clearRect(0,0,pr.W,pr.H);
    c.save();
    tornPaper(pr);
    backdrop(pr);
    header(pr);
    const turn=rosette(pr);
    rings(pr);
    charms(pr,turn);
    bottleArt(pr);
    stamps(pr);
    receiptText(pr,pledge);
    c.restore();
  }
  // Reopening, flipping and saving this ticket must not roll new artwork.
  function printer(canvas,record){
    let state=record.seed;
    const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
    return {...record,c:canvas.getContext("2d"),W:1080,H:1440,random,
      palette:wishEffects.theme(record.wish).colors,
      serial:record.seed.toString(16).toUpperCase().padStart(8,"0"),
      activity:Math.min(1,(record.blessings-6)*.07+record.count*.011+record.duration*.009),
      sampleNames:record.samples.length?record.samples.join("  ·  ").toUpperCase():record.wish.toUpperCase()};
  }
  function label(c,text,x,y,size,color,width=960,align="center",body=false){
    c.font=size+"px "+(body?'"Britti", Arial, sans-serif':"Commonsans, sans-serif");
    c.textAlign=align;c.textBaseline="middle";c.fillStyle=color;c.fillText(text,x,y,width);
  }
  function satin(c,y,height,colors){
    const g=c.createLinearGradient(0,y,0,y+height);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function light(c,x,y,r,color,alpha=1){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+"00");
    c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function spot(c,x,y,r,color){
    c.fillStyle=c.createRadialGradient(x-r*.22,y-r*.25,0,x,y,r);
    c.fillStyle.addColorStop(0,"#fff");c.fillStyle.addColorStop(.85,color);c.fillStyle.addColorStop(1,"#fff");
    c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function checker(c,y,rows){
    const u=30;
    for(let j=0;j<rows;j++)for(let i=0;i<36;i++){
      c.fillStyle=(i+j)%2?"#002dff":"#fff";c.fillRect(i*u,y+j*u,u,u);
    }
  }
  function chip(c,x,y,w,h,colors){
    c.fillStyle=satin(c,y-h/2,h,colors);c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h/2);c.fill();
  }
  // Both torn edges are part of the transparent PNG.
  function tornPaper({c,W,H}){
    c.beginPath();
    for(let i=0;i<=72;i++)c.lineTo(15*i,i%2?14:0);
    for(let i=72;i>=0;i--)c.lineTo(15*i,H-(i%2?14:0));
    c.closePath();c.clip();
  }
  function backdrop({c,W,palette,random}){
    c.fillStyle=cream;c.fillRect(0,0,W,1440);
    c.fillStyle=satin(c,0,966,["#ff06b6","#fa06b5","#7800f5","#4500f7","#ab00fb","#fe00aa"]);
    c.fillRect(0,0,W,966);
    light(c,75,257,525,palette[0],.77);light(c,958,612,508,palette[2],.83);
    light(c,552,566,427,palette[1],.71);
    for(const x of [0,W]){
      const g=c.createLinearGradient(x,0,x===0?45:W-45,0);
      g.addColorStop(0,"#fff");g.addColorStop(1,"#fff0");c.fillStyle=g;c.fillRect(x===0?0:W-45,0,45,967);
    }
    for(let i=0;i<79;i++)spot(c,43+random()*994,212+random()*710,2+random()*4,cream);
  }
  function header({c}){
    const logo=document.querySelector(".wordmark");
    if(logo.naturalWidth)c.drawImage(logo,248,48,584,584*68/409);
    else label(c,"WISHIFY",540,96,100,cream);
    label(c,"Y O U R   D E S I R E   P O R T R A I T",540,186,34,cream,923);
  }
  // Distance and angle travelled shape a mirrored rosette, with petals for each palm.
  function rosette(pr){
    const {c,random}=pr;
    const gestures=pr.tracks.filter(path=>path.length>=2);
    if(!gestures.length)gestures.push(Array.from({length:14},()=>[random()*100,random()*100]));
    const lobes=5+Math.min(4,pr.samples.length)+Math.floor(random()*3);
    const turn=random()*tau;
    c.save();c.translate(540,566);c.scale(1,.86);
    for(let j=0;j<lobes;j++)petal(pr,gestures[j%gestures.length],turn+j*tau/lobes);
    // The untouched hand strokes loop around the bottle as bright filaments.
    gestures.forEach((track,i)=>filament(c,track,i,turn));
    c.restore();
    return turn;
  }
  function petalPath(route){
    const path=new Path2D();
    path.moveTo(0,46);
    for(let i=0;i<=36;i++){
      const t=i/36,[u,v]=route[Math.round((route.length-1)*t)];
      const f=Math.sin(Math.PI*t);
      const x=(t-.5)*239+(u-50)*f*1.22;
      const y=76+f*(224+v*1.26);
      path.quadraticCurveTo(x,y,x+4,y);
    }
    path.closePath();
    return path;
  }
  function petal({c,palette},route,angle){
    const path=petalPath(route);
    c.save();c.rotate(angle);
    c.fillStyle=satin(c,80,344,["#ff00c6","#5200ff99",palette[0],"#fff0b2"]);
    c.fill(path);c.strokeStyle="#fffde8";c.lineWidth=2;c.stroke(path);
    for(let z=0;z<5;z++){
      c.scale(.85,.963);c.strokeStyle=z%2?"#ffb2e7":"#ffffff8e";c.lineWidth=1.6;c.stroke(path);
    }
    c.restore();
  }
  function filament(c,track,i,turn){
    c.save();c.rotate(turn+i*.79);
    for(let j=0;j<3;j++){
      c.rotate(tau/3);
      c.beginPath();
      track.forEach(([x,y],k)=>{
        const a=(x-50)*.025+k/track.length*.92, r=244+y*1.88;
        c.lineTo(r*Math.cos(a),r*Math.sin(a));
      });
      c.lineJoin="round";c.lineWidth=2.5;c.strokeStyle=i%2?"#faff98":"#ffffffb8";c.stroke();
    }
    c.restore();
  }
  function rings({c,random}){
    for(let i=0;i<2;i++){
      c.beginPath();c.ellipse(540,564,457,135,(i?1:-1)*(.28+random()*.19),0,tau);
      c.lineWidth=i?13:6;c.strokeStyle=satin(c,245,620,["#fff",lime,"#ffffd3",lime,"#fff"]);c.stroke();
    }
  }
  // Fragments of every sampled wish, then one emblem for each discovered bottle.
  function charms({c,random,wish,samples,seen,activity},turn){
    const pieces=12+Math.floor(activity*22),ids=samples.length?samples:[wish];
    for(let i=0;i<pieces;i++){
      const a=tau*i/pieces+turn, r=326+random()*144;
      c.save();c.translate(540+Math.cos(a)*r,558+Math.sin(a)*r*.72);c.rotate((random()-.5)*1.78);
      wishSpray.fragment(c,i%3===0?wish:ids[i%ids.length],i,50+random()*80);
      c.restore();
    }
    seen.forEach((id,i)=>{
      const a=(i+.25)*tau/seen.length+turn;
      c.save();c.translate(540+Math.cos(a)*396,557+Math.sin(a)*288);c.rotate(.29*Math.sin(a));
      wishSpray.emblem(c,id,123);c.restore();
    });
  }
  function bottleArt({c,wish}){
    const bottle=wishes.find(w=>w.id===wish);
    const img=bottle.button.querySelector(".potion-art img");
    light(c,540,570,296,"#ffffd3",.94);
    c.save();c.shadowColor="#660082";c.shadowBlur=18;c.shadowOffsetY=13;
    if(img.naturalWidth)c.drawImage(img,bottle.center-66,bottle.top-2,132,184,365,288,350,350*184/132);
    c.restore();
    if(lotus.naturalWidth)c.drawImage(lotus,259,503,562,562*239.91/468.41);
  }
  function stamps({c,random,wish,blessings,activity}){
    const seals=[blessingStamp("BLESSING",0),blessingStamp("× "+blessings,1),blessingStamp(wish.toUpperCase(),2)];
    for(let i=0;i<2+Math.min(2,Math.floor(activity*3));i++){
      c.save();c.translate(i%2?877-random()*64:168+random()*78,i<2?685+random()*66:299+random()*92);
      c.rotate((i%2?1:-1)*(.14+random()*.39));
      const w=i<2?284:209;c.drawImage(seals[i%3],-w/2,-w*.3,w,w*.6);c.restore();
    }
  }
  // The paper half: name plate, samples, the tally, a promise and a barcode.
  function receiptText(pr,pledge){
    const {c,W,wish}=pr;
    chip(c,540,865,578,114,["#fff",lime,"#b4e145","#fff"]);
    label(c,wish.toUpperCase(),540,870,80,ink,500);
    checker(c,953,2);
    c.fillStyle=satin(c,930,25,["#ff1eb1","#fff","#ff00b8"]);c.fillRect(0,930,W,25);
    sampledList(pr);
    tally(pr);
    label(c,pledge?"I’ll "+pledge[0].toLowerCase()+pledge.slice(1)+".":reflections[wish],
      540,1314,39,ink,965,"center",true);
    barcode(pr);
  }
  function sampledList({c,samples,sampleNames}){
    if(samples.length>4){
      label(c,"SAMPLED",540,1039,28,"#a00073");
      for(let i=0;i<2;i++)label(c,samples.slice(i*4,i*4+4).join(" · ").toUpperCase(),540,1080+42*i,37,ink,961);
    }else{
      label(c,"SAMPLED",540,1051,32,"#a00073");
      label(c,sampleNames,540,1102,48,ink,961);
    }
  }
  function tally({c,blessings}){
    c.strokeStyle=ink;c.lineWidth=2.3;c.setLineDash([11,10]);
    for(const y of [1147,1264]){c.beginPath();c.moveTo(57,y);c.lineTo(1023,y);c.stroke();}
    c.setLineDash([]);
    [["Requested",2],["Auto-added",blessings-2],["Produced",blessings]].forEach(([key,value],i)=>{
      const x=196+344*i; label(c,key,x,1180,37,ink,285,"center",true);
      label(c,String(value),x,1233,53,i===2?"#df0089":ink);
    });
  }
  function barcode({c,random,serial}){
    c.fillStyle=ink;
    for(let x=61;x<607;){const w=3+Math.floor(random()*10);c.fillRect(x,1364,w,33);x+=w+3+Math.floor(random()*6);}
    label(c,"WISHIFY / "+serial,1018,1380,33,ink,375,"right");
  }
  return {print,reflections};
})();

// ==============================================================================================
// 5. The temple's generative paths and web, and the pop-up offers
// ==============================================================================================

// False-colour swatches and connecting threads, as in SPEC1_A1's FrameArt.
const ritualRamps = [[37,24,100],[163,40,251],[255,42,137],[255,102,39],[246,255,32],[74,255,145]];
const ritualLut = Array.from({length:256},(_,i)=>{
  const u=i/255*4.999, k=Math.floor(u);
  return ritualRamps[k].map((c,j)=>Math.round(c+(ritualRamps[k+1][j]-c)*(u-k)));
});
function ritualFalseColour(pen,width,height) {
  const image=pen.getImageData(0,0,width,height), bytes=image.data;
  for(let i=0;i<bytes.length;i+=4) {
    const rgb=ritualLut[Math.floor((bytes[i]*3+bytes[i+1]*6+bytes[i+2])/10)];
    bytes[i]=rgb[0];bytes[i+1]=rgb[1];bytes[i+2]=rgb[2];
  }
  pen.putImageData(image,0,0);
}
function ritualSurface(size) {
  const el=document.createElement("canvas");
  el.width=el.height=size;
  return el.getContext("2d",{willReadFrequently:true});
}
function ritualPatch(image,background) {
  const swatch=ritualSurface(180);
  swatch.fillStyle=background;swatch.fillRect(0,0,180,180);
  swatch.drawImage(image,0,0,180,180);
  ritualFalseColour(swatch,180,180);
  return swatch.canvas;
}

// New paths, samples and links each visit; all seven shapes share one coordinate system and atlas.
function createRitualArt(ctx, id, art, reduced) {
  const tau = Math.PI * 2;
  const rand = (a,b) => a + Math.random() * (b-a);
  const { colors } = wishEffects.theme(id);
  const palette = [colors[0],colors[1],"#fffbc6","#ff35c2","#c7ff15"];
  const phase = rand(0,tau), drift = rand(.73,1.34), direction = Math.random()<.5 ? -1 : 1;
  const lobes = Math.floor(rand(4,9)), lean = rand(-.22,.22);
  const orbiters = Array.from({length:92},(_,i)=>({
    offset:rand(-.022,.022), phase:rand(0,tau), radius:rand(.72,1.23), zoom:rand(.61,1.51),
    color:palette[Math.floor(rand(0,palette.length))], tile:Math.floor(rand(0,24)), i
  }));
  const patches = ["character","mixed1","mixed2","mixed3","mixed4"].map(key=>ritualPatch(art[key],colors[2]));
  const feed=ritualSurface(80);
  let hasFeed=false;
  function camera(mask) {
    if(!mask) {
      feed.clearRect(0,0,80,80);hasFeed=false;
      return;
    }
    feed.setTransform(-1,0,0,1,80,0);
    feed.drawImage(mask,0,0,80,45);
    ritualFalseColour(feed,80,45);
    hasFeed=true;
  }

  // Parametric paths per wish (heart, strands, groups) also carry the photo fragments.
  const polar=(r,c,s)=>[r*c,r*s];
  function path(a, time, layer) {
    const b=a+time*.17*(layer%2 ? -1 : 1)+phase, s=Math.sin(a), c=Math.cos(a);
    const p=time*.8+phase;
    switch(id) {
      case "beauty": return polar(.84+.21*Math.cos(lobes*b+p+layer*.54),c,s);
      case "love": return [s*s*s*(1+.075*Math.cos(p+layer)), -(13*c-5*Math.cos(a*2)-2*Math.cos(a*3)-Math.cos(a*4))/17 + .07*Math.cos(b*3)];
      case "body": return [Math.cos(a+time*.28), .69*Math.sin(3*a+p+layer*.67)+.23*Math.cos(b*7)];
      case "happy": return [.81*c+.24*Math.cos(a*(lobes+1)+p),.81*s+.24*Math.sin(a*(lobes+1)+p)];
      case "belong": return [.72*c+.31*Math.cos(lobes*a+p+layer),.72*s+.31*Math.sin(lobes*a+p+layer)];
      case "fame": return polar(.62+.52*Math.pow(Math.abs(Math.sin(b*(lobes+2))),5),c,s);
      case "peace": return [c*(1+.09*Math.cos(p)),.78*Math.sin(2*a+p*.28)+.16*Math.sin(5*b+layer*.52)];
    }
  }
  const nodes=Array.from({length:26},(_,i)=>({
    a:(i+rand(-.24,.24))*tau/26, offset:rand(.67,1.25), u:rand(26,117),v:rand(26,117),
    speed:rand(.6,1.26), size:rand(33,67),phase:rand(0,tau),x:602,y:328,
    patch:patches[Math.floor(rand(0,patches.length))]
  }));
  function network(t,power,cursor,hands,blobs) {
    const time=t*direction*drift;
    const seen=blobs.filter(p=>p.life>.52).slice(-3);
    const targets=[...hands.map(h=>({x:h.x*1204/1404,y:h.y*676/790})),...seen];
    if(!targets.length)targets.push(cursor);
    ctx.save();
    // A threaded web passes through the whole sky, behind the solid pillars.
    nodes.forEach((n,i)=>placeNode(n,i,t,time,targets));
    const used=new Set();
    nodes.forEach((n,i)=>linkNode(n,i,t,power,used));
    ctx.setLineDash([]);
    nodes.forEach((n,i)=>drawNode(n,i,t,power,Math.floor(t*10)));
    ctx.restore();
  }
  // The first five nodes chase the hands or motion; the rest follow the wish's path.
  function placeNode(n,i,t,time,targets) {
    const a=n.a+time*.12+n.speed*.26*Math.sin(t*.66+n.phase);
    const [u,v]=path(a,time,i);
    const x=602+Math.cos(a)*488*n.offset+u*132, y=324+Math.sin(a)*279*n.offset+v*83;
    const target=targets[i%targets.length], attraction=i<5 ? .93 : .16;
    n.x=x*(1-attraction)+(target.x+Math.sin(a*5+t)*94)*attraction;
    n.y=y*(1-attraction)+(target.y+Math.cos(a*6+t)*84)*attraction;
    n.x=Math.min(1187,Math.max(17,n.x)); n.y=Math.min(598,Math.max(65,n.y));
    if(i>=5&&i<14) n.x=n.x<602 ? 64+n.x*.30 : 1140-(1204-n.x)*.30;
  }
  // Thread each node to its nearest neighbours, plus one far link on even nodes.
  function linkNode(n,i,t,power,used) {
    const near=nodes.map((p,j)=>({j,d:(p.x-n.x)**2+(p.y-n.y)**2})).filter(o=>o.j!==i).sort((a,b)=>a.d-b.d);
    const links=near.slice(0,3+(i%2));
    if(i%2===0)links.push(near[10+((Math.floor(t*1.8)+i)%8)]);
    for(const {j} of links) {
      const pair=Math.min(i,j)*nodes.length+Math.max(i,j);
      if(used.has(pair)) continue;
      used.add(pair);
      thread(n,nodes[j],i,j,pair,t,power);
    }
  }
  function thread(n,dest,i,j,pair,t,power) {
    ctx.lineWidth=(i%3===0?1.55:1.06)+power;
    ctx.strokeStyle=(i+j)%7===0?"#2fffff":"#fffce9";
    ctx.globalAlpha=.62+.19*Math.sin(t*4.6+i*j);
    ctx.setLineDash((pair%4===0)?[4,6]:[]);
    ctx.lineDashOffset=-t*26;
    ctx.beginPath();ctx.moveTo(n.x,n.y);ctx.lineTo(dest.x,dest.y);ctx.stroke();
  }
  function drawNode(n,i,t,power,tick) {
    const x=n.x, y=n.y, size=n.size*(.87+.12*Math.sin(t*3+n.phase)+power*.4);
    ctx.globalAlpha=.97;
    if(i%4!==3)nodeTile(n,i,t,tick,size);
    ctx.fillStyle="#fffde9";ctx.fillRect(x-1.7,y-1.7,3.4,3.4);
    if(i%4===3){ctx.fillStyle="#beff00";ctx.fillRect(x-7,y-2,14,4);ctx.fillRect(x-2,y-7,4,14);}
  }
  // A framed sample of the artwork, or of the live motion mask for the first five nodes.
  function nodeTile(n,i,t,tick,size) {
    ctx.save();ctx.translate(n.x-size/2,n.y-size/2);
    const live=hasFeed && i<5, side=live?13:39;
    const sx=live ? Math.min(67,Math.max(0,n.x*80/1204-6)) : n.u+8*Math.sin(t+n.phase);
    const sy=live ? Math.min(32,Math.max(0,n.y*45/676-6)) : n.v+10*Math.cos(t+n.phase);
    const bands=(tick+i)%8===0?3:1;
    ctx.imageSmoothingEnabled=false;
    for(let j=0;j<bands;j++) {
      ctx.drawImage(live?feed.canvas:n.patch,sx,sy+j*side/bands,side,side/bands,
        bands===1?0:4*Math.sin(tick+j*3),j*size/bands,size,size/bands+.4);
    }
    ctx.lineWidth=1.3;
    for(const [shift,color] of [[-2,"#00ffff"],[2,"#ff158c"],[0,"#fffbe3"]]) {ctx.strokeStyle=color;ctx.strokeRect(shift,0,size,size);}
    ctx.restore();
  }

  function weave(t,power,cursor) {
    const time=direction*t*drift;
    ctx.save();ctx.translate(602+(cursor.x-602)*.09,321+(cursor.y-320)*.09);
    ctx.rotate(lean*.5+Math.sin(time*.4)*.08);
    for(let i=0;i<6;i++)ribbon(i,time,power);
    for(const p of orbiters.slice(0,30))weaveCharm(p,time,power);
    ctx.restore();
  }
  function ribbon(i,time,power) {
    ctx.beginPath();
    const size=.87+i*.045+.04*Math.sin(time+i*.45);
    for(let j=0;j<=196;j++) {
      const [x,y]=path(tau*j/196,time+i*.08,i);
      ctx.lineTo(x*557*size,y*285*size);
    }
    ctx.globalAlpha=.4+.085*Math.cos(time+i)+power*.22;
    ctx.lineWidth=i%3===0 ? 2.4 : 1;
    ctx.strokeStyle=palette[i%5];ctx.stroke();
  }
  function weaveCharm(p,time,power) {
    const [x,y]=path(p.i*tau/30+time*.36,p.phase*.23+time,p.i%5);
    ctx.save();ctx.translate(x*580,y*287);ctx.rotate(Math.sin(time+p.phase)*.45);
    ctx.globalAlpha=.87;
    if(p.i%3===0)wishSpray.fragment(ctx,id,p.tile,(42+power*51)*p.zoom);
    else {ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(0,0,1+p.zoom*2,0,tau);ctx.fill();}
    ctx.restore();
  }
  function surge(t, elapsed, strength) {
    if(reduced.matches)return;
    const time=t*direction*drift, reach=Math.min(1,elapsed*.88);
    const compress=Math.max(.06,Math.min(1,(3.97-elapsed)*1.22)), burst=Math.max(0,elapsed-3.94);
    ctx.save();
    ctx.translate(598,334);
    ctx.rotate(lean+time*.24);
    ctx.globalAlpha=Math.min(.95,reach)*Math.min(1,Math.max(0,(5.31-elapsed)*1.5));
    for (const p of orbiters) surgeParticle(p,{t,time,reach,compress,burst,strength});
    ctx.restore();
  }
  // Each orbiter tightens around the path, then bursts outwards near the end.
  function surgeParticle(p,s) {
    const a=tau*(p.i/92+p.offset)+s.time*(.54+.51*s.reach+p.radius*.35)*direction;
    const [u,v]=path(a,s.time*2,p.i%4);
    const scale=p.radius*((1.25-.42*s.reach)*s.compress+s.burst*s.burst*2.1);
    const x=scale*(u*610+Math.cos(p.phase+s.t*5)*45),y=scale*(v*399+Math.sin(p.phase+s.t*5)*45);
    const zoom=(.58+.54*Math.sin(s.t*3+p.phase))*s.strength;
    ctx.save();ctx.translate(x,y);ctx.rotate(a*.63+p.phase);
    const size=(16+zoom*58+s.burst*65)*p.zoom;
    if(p.i%3)streak(p.color,size,zoom);
    else wishSpray.fragment(ctx,id,p.tile,size);
    ctx.restore();
  }
  function streak(color,size,zoom) {
    const stripe=ctx.createLinearGradient(0,-size*2,0,size*.2);
    stripe.addColorStop(0,color+"00");stripe.addColorStop(1,color);
    ctx.fillStyle=stripe;ctx.fillRect(-1,-size*2,2+zoom*4,size*2);
    ctx.fillStyle="#fff";ctx.fillRect(-size*.085,-size*.085,size*.17,size*.17);
  }
  return {weave,network,surge,camera,phase,drift,direction,lobes};
}


// New offers come from movement and closing old ones; time alone only makes the opening burst.
function notificationRush(wish, reduced) {
  const wall=document.querySelector(".notification-rush");
  const name=wish.toUpperCase();
  const hook={
    beauty:"One more touch-up?", love:"Still waiting for a reply?", body:"A new shape, again?",
    happy:"Feeling it fade?", belong:"Everyone else got one.", fame:"Keep them watching!", peace:"Buy another quiet minute."
  }[wish];
  const offers=["2× "+name+" unlocked!",hook,"You deserve more!","Refill added","Just one more…","FREE UPGRADE","Again?","Another "+name+"?"];
  const costs=["More packaging.","More energy.","More water.","Another delivery.","Another wrapper.","More waste.","Who pays for free?"];
  let count=0, closed=0, lastSound=-1, lastPop=-1, travel=0, seed=0, clock=0;
  let lastX, lastY, lastInput=-10, impact=-10, speed=0;
  const queue=[];
  let spotlight, firstFrame;
  const target={x:598,y:324,force:0,burst:0,count:0,shock:0,dx:0,dy:0};
  const limit=(value,lo,hi)=>Math.min(hi,Math.max(lo,value));
  wall.hidden=false;
  // Sample the travelled path, not the frame rate, so fast sweeps still leave a trail.
  function move(x,y,hit=false) {
    const dx=x-(lastX??x),dy=y-(lastY??y),distance=Math.hypot(dx,dy);
    if(!hit && distance<8 && lastX!==undefined)return;
    const now=performance.now()/1000;
    const dt=now-lastInput;
    target.x=x;target.y=limit(y,47,675);
    target.dx=dx/(distance||1);target.dy=dy/(distance||1);
    lastInput=now;
    target.burst++;
    if(hit)closeOffer(x,y);
    else queueTrail(dx,dy,distance,dt);
    lastX=x;lastY=y;
  }
  // Closing a window launches three new ones to distinct destinations.
  function closeOffer(x,y) {
    closed++;impact=clock;
    queue.length=0;travel=0;
    const angle=closed*2.4;
    for(let j=0;j<3;j++) {
      const a=angle+j*Math.PI*2/3;
      pop(clock,{x:x+243*Math.cos(a),y:y+145*Math.sin(a),fromX:x,fromY:y,split:j});
    }
    if(!reduced.matches){wishEffects.cue("pop");wishEffects.sound(wish,"multiply");}
  }
  // Faster movement spaces new offers more tightly along the path.
  function queueTrail(dx,dy,distance,dt) {
    speed=limit(distance/(Math.max(.02,dt)*1360),0,1);
    const spacing=reduced.matches?170:151-56*speed;
    const travelled=Math.min(distance,360);
    for(let d=spacing-travel;d<=travelled&&travelled>0;d+=spacing) {
      const u=limit(d/travelled,0,1);
      queue.push({x:lastX+dx*u,y:lastY+dy*u});
    }
    if(queue.length>6)queue.splice(0,queue.length-6);
    travel=(travel+travelled)%spacing;
  }

  function pop(seconds,point) {
    spotlight?.classList.remove("spotlight");spotlight=null;
    const i=count++, split=point?.split!==undefined;
    const cost=i>=10 && (i%4!==0 || i>24);
    const loud=!reduced.matches && (split?point.split===2:i===0||i%9===8);
    const box=offerBox(i,point,{split,cost,loud});
    wall.append(box);
    box.dataset.born=seconds;
    if(wall.childElementCount>(reduced.matches?5:11))wall.firstElementChild.remove();
    if(!split && seconds-lastSound>.095 && !reduced.matches) {
      wishEffects.sound(wish,"notify");lastSound=seconds;
    }
    target.count=count;target.burst++;lastPop=seconds;
  }
  function offerBox(i,point,kind) {
    const box=document.createElement("button");
    box.type="button";
    box.className="shop-alert"+(kind.cost?" cost":"")+(kind.loud?" dominant":"")+(kind.split?" split":"");
    placeOffer(box,i,point,kind);
    const heading=document.createElement("span"),close=document.createElement("b");
    heading.textContent=kind.cost?"WISHIFY · REAL COST":"WISHIFY · OFFER";
    close.textContent="×";heading.append(close);
    const body=document.createElement("strong");
    body.textContent=kind.cost?(kind.loud?"FREE FOR WHOM?":costs[(i-10)%costs.length]):offers[i%offers.length];
    box.setAttribute("aria-label","Close offer · "+body.textContent);
    box.addEventListener("click",event=>clickOffer(box,event));
    box.append(heading,body);
    return box;
  }
  // The first four windows open at fixed spots, later ones along the visitor's path.
  function offerSpot(i,point,split) {
    const intro=[[21,72],[83,22],[17,26],[82,74]];
    const row=Math.floor(i/2)%3,col=i%2;
    let [x,y]=intro[i]??[17+col*66+(Math.random()-.5)*8,19+row*31+(Math.random()-.5)*15];
    if(point && (split || i%3!==0)) {
      const side=i%2?1:-1;
      x=point.x*100/1204+(split?0:side*5-target.dx*7);
      y=(point.y-43)*100/633+(split?0:side*14-target.dy*9);
    }
    if(!split&&x>29&&x<71)x=x<50?24:76;
    return [x,y];
  }
  function placeOffer(box,i,point,kind) {
    let [x,y]=offerSpot(i,point,kind.split);
    const pad=kind.loud?19:13;
    x=limit(x,pad,100-pad);y=limit(y,kind.loud?23:16,kind.loud?77:84);
    box.style.left=x+"%";box.style.top=y+"%";
    box.style.setProperty("--angle",(reduced.matches?0:(Math.random()-.5)*(kind.loud?11:20))+"deg");
    const originX=point?.fromX??target.x,originY=point?.fromY??target.y;
    box.style.setProperty("--ox",limit(originX/12.04-x,-43,43)+"cqw");
    box.style.setProperty("--oy",limit((originY-43)/12.04-y*.526,-25,25)+"cqw");
    box.style.setProperty("--stack",x>50?"-.56cqw":".56cqw");
  }
  function clickOffer(box,event) {
    const r=box.getBoundingClientRect(),bounds=wall.parentElement.getBoundingClientRect();
    const x=event.detail?event.clientX:r.x+r.width/2, y=event.detail?event.clientY:r.y+r.height/2;
    box.remove();
    move((x-bounds.x)*1204/bounds.width,(y-bounds.y)*676/bounds.height,true);
    if(!event.detail)wall.lastElementChild?.focus({preventScroll:true});
  }

  function draw(seconds) {
    clock=seconds;
    firstFrame??=seconds;
    releaseOffers(seconds);
    const since=performance.now()/1000-lastInput;
    target.shock=Math.max(0,1-(seconds-impact)/.58);
    target.force=Math.max(0,(1-since*2.7)*(1+.26*speed),1-(seconds-lastPop)*3.6,target.shock);
    if(count>8 && since>.9 && !queue.length && !target.force && !spotlight && !reduced.matches) {
      spotlight=Array.from(wall.querySelectorAll(".dominant.cost")).at(-1);
      spotlight?.classList.add("spotlight");
    }
    ageOffers(seconds);
    shakeWall(seconds);
    return target;
  }
  // The opening burst comes on a clock; later offers only follow input.
  function releaseOffers(seconds) {
    const first=reduced.matches?2:4;
    if(seed<first && seconds-firstFrame>=1.05+seed*.24){pop(seconds);seed++;}
    else if(queue.length && seconds-lastPop>(reduced.matches ? .095:.042))pop(seconds,queue.shift());
  }
  // Keep the artwork visible between bursts; old windows may leave the stage.
  function ageOffers(seconds) {
    for(const offer of Array.from(wall.children)){
      if(offer.matches(":focus-visible, :hover")){offer.dataset.born=seconds;offer.classList.remove("spent");continue;}
      const age=seconds-Number(offer.dataset.born);
      if(age>4.9)offer.remove();
      else if(age>4.2)offer.classList.add("spent");
    }
  }
  function shakeWall(seconds) {
    const strength=reduced.matches?0:target.force*(4+Math.min(5,count*.21))+target.shock*11;
    const shift=Math.sin(Math.floor(seconds*24)*4)*strength;
    wall.style.transform="translate("+shift+"px,"+Math.round(Math.cos(seconds*29)*shift*.58)+"px)";
  }

  return {
    move,
    draw,
    clear(){
      wall.replaceChildren();wall.style.transform="";wall.hidden=true;
      return {count,closed};
    }
  };
}

// ==============================================================================================
// 6. The blessing factory that copies the character
// ==============================================================================================

// The factory and the printed portrait use the same stamp plates.
function blessingStamp(label,i) {
  const c=document.createElement("canvas");c.width=480;c.height=288;
  const p=c.getContext("2d");p.translate(240,144);
  p.fillStyle=["#ff009c","#c9ff09","#4f00ed"][i];
  p.strokeStyle=i===1?"#4800dd":"#fff8dd";
  stampOval(p,224,129,6,true);stampOval(p,211,117,3);
  p.setLineDash([5,9]);stampOval(p,202,108,3);p.setLineDash([]);
  p.fillStyle=p.strokeStyle;p.textAlign="center";p.textBaseline="middle";
  p.font="30px Commonsans";p.fillText("W I S H I F Y",0,-66);
  p.font="72px Commonsans";p.fillText(label,0,2,369);
  p.font="29px Commonsans";p.fillText("★  APPROVED  ★",0,70);
  return c;
}

function stampOval(p,rx,ry,width,fill=false){
  p.beginPath();p.ellipse(0,0,rx,ry,0,0,Math.PI*2);p.lineWidth=width;
  if(fill)p.fill();p.stroke();
}

// Cache the four 650-unit alpha masks of the seated character once per visit.
function cutParts(image) {
  const left="M62 552L57 325H242L260 280H317L316 350L293 383Q279 488 241 526L171 508L124 522L89 553Z";
  const right="M381 278H428L438 309H633V559L566 532L534 505L465 515L428 526L390 404L372 356Z";
  const face="M144 0H512V298H425L434 239L367 256H306L246 235L240 295H143Z";
  const cut=path=>{
    const part=document.createElement("canvas");part.width=part.height=975;
    const p=part.getContext("2d");p.scale(1.5,1.5);p.clip(new Path2D(path),"evenodd");
    p.drawImage(image,0,0,650,650);return part;
  };
  return {sleeves:[cut(left),cut(right)],core:cut("M0 0H650V650H0Z"+left+right),head:cut(face)};
}

function createFactory(ctx, image, wish, reduced) {
  const tau=Math.PI*2;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const {sleeves,core,head}=cutParts(image);
  const seals=["BLESSING","2× BONUS",wish.toUpperCase()].map(blessingStamp);
  let level=0,lastSeal=-2;
  const prints=[];
  function draw(t,order,age,cursor,glitch) {
    const quiet=reduced.matches, time=quiet?0:t;
    const m=stages(order,age,quiet);
    const x=602+(cursor.x-602)*.045,y=295+Math.sin(time*1.73)*5;
    const pulse=quiet?0:Math.max(0,Math.sin(age*8.3)*Math.exp(-3.3*age));
    if(level!==order){level=order;if(order>=6)lastSeal=-2;}
    if(m.orbit>0)halo(time,x,y,m.orbit);
    figure(t,time,x,y,pulse,m,quiet?0:glitch);
    if(order<6)return;
    addSeal(t,order,x,quiet);
    drawPrints(t,quiet);
  }
  // How far each stage has grown: 1 once passed, easing in for the current order.
  function stages(order,age,quiet){
    const step=quiet?1:smooth(age/.56);
    const intensity=n=>order>n?1:order===n?step:0;
    return {longer:intensity(2),fan:intensity(3),faces:intensity(4),orbit:intensity(5)};
  }
  function halo(time,x,y,orbit){
    ctx.save();ctx.translate(x,y);
    for(let j=0;j<9;j++)haloRing(time,j,orbit);
    ctx.restore();
  }
  function haloRing(time,j,orbit){
    ctx.save();ctx.rotate(.13*j+Math.sin(time+j)*.54);
    const rx=(363+j*32)*orbit,ry=(68+j*18)*orbit;
    ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,tau);
    ctx.lineWidth=j%3===0?8:1.7;ctx.strokeStyle=["#ecff6b","#fff","#ff68d4"][j%3];ctx.stroke();
    for(let k=0;k<4;k++) {
      const a=time*(j%2?1:-1)*.96+k*1.57+j;
      ctx.save();ctx.translate(rx*Math.cos(a),ry*Math.sin(a));
      wishSpray.fragment(ctx,wish,j+k,orbit*(44+36*Math.cos(a)**2));ctx.restore();
    }
    ctx.restore();
  }
  function figure(t,time,x,y,pulse,m,jitter){
    ctx.save();ctx.translate(x,y);ctx.scale(.727+ .088*pulse,.727+.088*pulse);
    ctx.translate(-333,-312);
    for(let j=4;j>=0;j--){
      const show=j?m.fan:1;
      if(show)for(let side=0;side<2;side++)sleeve(time,j,side,show,m);
    }
    // A second pair of heads grows from the collar, then spreads in an arc.
    if(m.faces)for(let k=m.orbit?3:1;k>=1;k--)for(const sign of [-1,1])extraHead(time,k,sign,m);
    ctx.drawImage(core,0,0,650,650);
    if(jitter>0)scanlines(t,jitter);
    ctx.restore();
  }
  function sleeve(time,j,side,show,m){
    const sign=side?-1:1, ax=side?399:289;
    ctx.save();ctx.translate(ax,313);
    const a=(.31*m.longer+.409*j*m.fan+.09*Math.sin(time*2.9+j*1.2+side)+.24*m.orbit*Math.cos(time*1.8+j))*sign;
    ctx.rotate(a);ctx.scale((1+.69*m.longer+.16*m.orbit)*show,(1+.28*m.longer)*show);
    ctx.drawImage(sleeves[side],-ax,-313,650,650);
    ctx.restore();
  }
  function extraHead(time,k,sign,m){
    const f=m.faces*(k===1?1:m.orbit);
    const u=k*.57+time*.65;
    ctx.save();
    ctx.translate(333+sign*(k*196+68+39*Math.cos(u))*f,260+(k-2)*93+Math.sin(time*2+k)*52);
    ctx.rotate(sign*(.14*k+Math.sin(time*1.8+k)*.19));
    const zoom=f*(1.22-.125*k+.11*Math.sin(u*3));
    ctx.scale(zoom,zoom);ctx.drawImage(head,-333,-159,650,650);ctx.restore();
  }
  // Only displace individual scanlines through the eyes and hair.
  function scanlines(t,jitter){
    const tick=Math.floor(t*22);
    for(let j=0;j<15;j++) {
      const sy=(j*43+tick*9)%244;
      const offset=Math.sin(tick*4+j*3.46)*jitter*(88+j*12);
      ctx.drawImage(head,195,sy*1.5,598,18,130+offset,sy,399,14);
    }
  }
  function addSeal(t,order,x,quiet){
    if(!(t-lastSeal>(quiet?1.4:order>=7 ? .13 : .34)))return;
    lastSeal=t;
    const i=prints.length?prints.at(-1).i+1:0;
    const sign=i%2?1:-1;
    prints.push({x:x+sign*(182+Math.random()*344),y:93+Math.random()*390,
      rot:(Math.random()-.5)*1.46,size:147+Math.random()*119,i,born:t});
    if(prints.length>(quiet?3:order>6?24:10))prints.shift();
  }
  function drawPrints(t,quiet){
    for(const mark of prints) {
      const dt=t-mark.born;
      ctx.save();ctx.translate(mark.x,mark.y);ctx.rotate(mark.rot);
      ctx.globalAlpha=quiet?1:Math.max(.38,1-dt*.31);
      const w=mark.size*(quiet?1:1+.86*(1-smooth(dt/.16)));
      ctx.drawImage(seals[mark.i%3],-w/2,-w*.30,w,w*.60);ctx.restore();
    }
  }
  return {draw};
}

// ==============================================================================================
// 7. The temple canvas: transition, sky, shrine, casting, melt and bursts
// ==============================================================================================

// All positions use the 1204 × 676 reference. Every artwork layer scales uniformly.
const ritual = (() => {
  const W = 1204, H = 676, TAU = Math.PI * 2;
  const canvas = document.getElementById("temple");
  const ctx = canvas.getContext("2d", { alpha: false });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const art = {};
  const names = ["ground", "temple", "halo0", "halo1", "character", "sides", "orb", "lotus", "mixed1", "mixed2", "mixed3", "mixed4"];
  const ready = Promise.all(names.map(async name => {
    const img = new Image();
    img.src = "assets/ritual/" + name + (name === "character" || name.startsWith("mixed") ? ".webp" : ".svg");
    await img.decode();
    art[name] = img;
  }));
  const clamp = t => Math.max(0, Math.min(1, t));
  const ease = t => clamp(t) ** 2 * (3 - 2 * clamp(t));
  const rng = (low, high) => low + Math.random() * (high - low);
  const stars = Array.from({length: 80}, () => [rng(0,W),rng(0,H),rng(1,5),rng(0,TAU)]);
  let id, theme, raf, start, phase, castAt, finished, overload, melt, progress;
  const cursor = { x: W*.5, y: H*.5, tx: W*.5, ty: H*.5 };
  let hands = [], clouds = [], pattern, refill, alarm, factory, orders=1, orderedAt=0;
  const rain = document.getElementById("claim-rain");
  const pen = rain.getContext("2d");
  pen.scale(rain.width / W, rain.height / H);

  // The bottom row lands first; when the last gap closes, swap scenes and drop the floor.
  async function transition(reveal, arrived) {
    await ready;
    const coins = makeCoins();
    rain.hidden = false;
    requestAnimationFrame(coinRoll(coins, reveal, arrived, performance.now()));
  }
  function makeCoins() {
    const coins = [];
    for (let row=0; row<8; row++) for (let col=0; col<11; col++) {
      const img = art["mixed" + (1 + Math.floor(Math.random()*4))];
      const w = rng(215,274);
      coins.push({img, w, h: w*img.height/img.width, x: col*130-57+(row%2)*60+rng(-10,10),
        y: H-row*101+rng(-9,9), spin:rng(-1,1), angle:rng(-.34,.34),
        delay:row*.113+rng(0,.09), fall:(7-row)*.052+rng(0,.14)});
    }
    return coins;
  }
  // Coins drop and bounce, the scene swaps at 1.61 s, and the floor falls away by 2.91 s.
  function coinRoll(coins, reveal, arrived, then) {
    let swapped = false;
    const roll = now => {
      const t=(now-then)/1000;
      pen.clearRect(0,0,W,H);
      if (!reduced.matches) for (const coin of coins) drawCoin(coin, t);
      if (!swapped && (reduced.matches || t>=1.61)) { swapped=true; reveal(); }
      if (reduced.matches || t>2.91) { rain.hidden=true; pen.clearRect(0,0,W,H); arrived(); }
      else requestAnimationFrame(roll);
    };
    return roll;
  }
  function drawCoin(coin, t) {
    const drop = clamp((t-coin.delay)/.65);
    const bounce = Math.max(0,t-coin.delay-.65);
    const exit = Math.max(0,t-1.71-coin.fall);
    const y = -240 + (coin.y+240)*drop*drop - Math.max(0,Math.sin(bounce*17))*Math.exp(-bounce*10)*42 + exit*exit*2440;
    if (y < -200 || y > H+210) return;
    pen.save();
    pen.translate(coin.x + coin.spin*(1-drop)*58, y);
    pen.rotate(coin.angle+coin.spin*(3.4*(1-drop)+exit*3));
    pen.drawImage(coin.img,-coin.w/2,-coin.h/2,coin.w,coin.h);
    pen.restore();
  }

  function glow(x,y,r,color,alpha) {
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,color+"00");
    ctx.save();ctx.globalAlpha*=clamp(alpha);
    ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
  }

  function star(x,y,r,color) {
    ctx.fillStyle=color;
    ctx.beginPath();ctx.moveTo(x,y-r);
    ctx.quadraticCurveTo(x,y,x+r*.75,y);ctx.quadraticCurveTo(x,y,x,y+r);
    ctx.quadraticCurveTo(x,y,x-r*.75,y);ctx.quadraticCurveTo(x,y,x,y-r);ctx.fill();
  }

  // Motion regions drive soft fields; only a tiny luminance history is kept, never a frame.
  const mask=document.createElement("canvas");
  mask.width=80;mask.height=45;
  const m=mask.getContext("2d",{willReadFrequently:true});
  let previous=null, lastPalm=[];
  function motion(video) {
    m.drawImage(video,0,0,80,45);
    pattern?.camera(mask);
    const found=motionRegions(frameDifference());
    if(alarm && !hands.length && found[0]?.n>48) alarm.move(found[0].x,found[0].y);
    for(const point of found.slice(0,3)) clouds.push({...point,life:1});
    clouds=clouds.slice(-28);
  }
  // Mark pixels whose brightness changed by more than 22 since the previous frame.
  function frameDifference() {
    const rgba=m.getImageData(0,0,80,45).data;
    const gray=new Uint8Array(3600), moving=new Uint8Array(3600);
    for(let i=0;i<3600;i++){
      gray[i]=(rgba[i*4]+2*rgba[i*4+1]+rgba[i*4+2])/4;
      if(previous && Math.abs(gray[i]-previous[i])>22) moving[i]=1;
    }
    previous=gray;
    return moving;
  }
  // Connected areas of movement, largest first, mirrored like the camera image.
  function motionRegions(moving) {
    const found=[];
    for(let i=0;i<moving.length;i++) {
      if(!moving[i]) continue;
      const {x,y,n}=fillRegion(moving,i);
      if(n>10 && n<2700) found.push({x:W*(1-x/n/80),y:H*y/n/45,n});
    }
    return found.sort((a,b)=>b.n-a.n);
  }
  function fillRegion(moving,i) {
    let x=0,y=0,n=0;
    const todo=[i];moving[i]=0;
    while(todo.length) {
      const a=todo.pop();n++;x+=a%80;y+=Math.floor(a/80);
      for(const b of [a-1,a+1,a-80,a+80]) {
        if(moving[b] && Math.abs(b%80-a%80)<=1){ moving[b]=0;todo.push(b); }
      }
    }
    return {x,y,n};
  }
  function clearTracking(){
    hands=[];lastPalm=[];clouds=[];previous=null;m.clearRect(0,0,80,45);
    pattern?.camera(null);
  }
  // Fluid outlines drift with the light and respond to the tracked silhouette.
  function bubble(x,y,r,theta,color,strength) {
    ctx.save();ctx.translate(x,y);ctx.beginPath();
    for(let i=0;i<=64;i++){
      const a=i*TAU/64;
      const d=r*(1+.17*Math.cos(a*3+theta)+.095*Math.sin(a*4-theta*.7));
      ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d*.85);
    }
    ctx.closePath();
    const shine=ctx.createLinearGradient(-r,-r,r*.6,r*.8);
    shine.addColorStop(0,"#ffffff");shine.addColorStop(.23,color+"a0");
    shine.addColorStop(.6,color+"10");shine.addColorStop(1,color+"cc");
    ctx.globalAlpha=strength;ctx.fillStyle=shine;ctx.fill();
    ctx.strokeStyle=shine;ctx.lineWidth=1.25;ctx.stroke();ctx.restore();
  }
  function sky(t, power) {
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,"#5700ff");g.addColorStop(.38,"#7400ff");g.addColorStop(.88,"#fa00cc");
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.save();
    ctx.globalCompositeOperation="screen";
    for(let i=0;i<5;i++) {
      glow(W*(.5+.53*Math.cos(t*.29+i*2.4)), H*(.45+.39*Math.sin(t*.38+i*4.5)),
        155+57*Math.sin(t*.28+i),i%2?"#ff169c":"#5e7bff",.13+.05*Math.sin(t+i));
    }
    if(!reduced.matches) liveLights(t);
    starfield(t,power);
    ctx.restore();
  }
  // Light follows the pointer, motion and hands; four bubbles drift up the sides.
  function liveLights(t) {
    glow(cursor.x,cursor.y,204,theme.colors[0],.36);
    bubble(cursor.x,cursor.y,88,t*1.55,theme.colors[0],.19);
    for(let i=0;i<4;i++){
      const parity=i%2?1:-1;
      const bx=W*.5+parity*(495+97*Math.sin(t*.43+i)),by=(H*2+102+i*241-t*22)%(H+340)-130;
      bubble(bx,by,72+22*Math.sin(t*.44+i),t*.9+i,"#ff8bff",.145);
    }
    cloudLights(t);
    hands.forEach(p=>glow(p.x*W/1404,p.y*H/790,154,theme.colors[1],.56));
  }
  // Areas of camera movement glow and fade out over a few frames.
  function cloudLights(t) {
    for(const p of clouds.slice(-3)) bubble(p.x,p.y,44+Math.sqrt(p.n)*3,t*2,theme.colors[1],p.life*.22);
    for(const p of clouds) {
      glow(p.x,p.y,73+Math.sqrt(p.n)*4,theme.colors[0],p.life*.135);
      p.life*=.93;
    }
    clouds=clouds.filter(p=>p.life>.035);
  }
  function starfield(t,power) {
    for(const [x,y,r,a] of stars) {
      ctx.globalAlpha=clamp(.18+.25*Math.cos(a+t*1.7)+power*.45);
      star((x+15*Math.sin(a+t*.5)+W)%W,((y-t*(9+r*2))%H+H)%H,r*(1+power),"#fffef9");
    }
  }
  function shrine(t, power) {
    const sway=reduced.matches ? 0 : Math.sin(t*1.45);
    const x=598, y=530+sway*3-power*86;
    templeArt(t,power);
    glow(595,341,296,theme.colors[0],.08+power*.69);
    if(power)rays(t,power);
    if(!factory)ctx.drawImage(art.character,375+(cursor.x-602)*.006,185+sway*7-power*19,420,420);
    ctx.drawImage(art.sides,308,474,571,154.3);
    if(factory)return;
    orb(t,power,x,y);
    ctx.drawImage(art.lotus,451,475,290,148.55);
    if(progress)progressRing(x,y);
  }
  function progressRing(x,y) {
    ctx.strokeStyle="#fff";ctx.lineWidth=5;ctx.lineCap="round";ctx.beginPath();
    ctx.arc(x,y,61,-Math.PI/2,-Math.PI/2+TAU*progress);ctx.stroke();
  }
  // Ground, pavilion and two halos that sway more as the wish gathers power.
  function templeArt(t,power) {
    ctx.drawImage(art.ground,-59,584,1322,107);
    ctx.save();
    ctx.translate(602,625);ctx.scale(.963,.963);ctx.translate(-602,-625);
    const top=31;
    ctx.drawImage(art.temple,120,top,1004,593.6);
    for (let i=0;i<2;i++) {
      ctx.save();ctx.translate(605,221+Math.sin(t*1.18+i*2)*(3+power*15));
      ctx.rotate((reduced.matches?0:Math.sin(t*.68+i*1.72))*(.006+power*.17));
      ctx.drawImage(art["halo"+i],120-605,top-221,1004,593.6);
      ctx.restore();
    }
    ctx.restore();
  }
  function rays(t,power) {
    ctx.save();ctx.translate(595,333);ctx.rotate(t*.39);
    ctx.globalCompositeOperation="screen";ctx.globalAlpha=power*.77;
    const ray=ctx.createLinearGradient(0,0,0,-560);
    ray.addColorStop(0,"#fff");ray.addColorStop(1,"#fff0");
    ctx.fillStyle=ray;
    for(let i=0;i<38;i++){
      ctx.rotate(TAU/38);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-13,-595);
      ctx.lineTo(9+(i%3)*12,-595);ctx.closePath();ctx.fill();
    }
    ctx.restore();
  }
  // The golden orb with a moving pearl highlight inside its glass.
  function orb(t,power,x,y) {
    glow(x,y,84+power*160,"#ffff8a",.3+power*.67);
    ctx.save();ctx.translate(x,y);
    const scale=1+power*.46+Math.sin(t*2.1)*.019;
    ctx.scale(scale,scale);
    ctx.drawImage(art.orb,-147,-54.2,290,148.55);
    ctx.beginPath();ctx.arc(0,0,53.6,0,TAU);ctx.clip();
    const pearl=ctx.createRadialGradient(18*Math.cos(t*1.51),19*Math.sin(t*1.07),2,0,0,54);
    pearl.addColorStop(0,"#fffca8");pearl.addColorStop(.55,"hsl("+(50+14*Math.sin(t*.85))+" 100% 50%)");pearl.addColorStop(1,"#ffffff00");
    ctx.globalAlpha=.28+.2*Math.cos(t*1.7);ctx.fillStyle=pearl;ctx.fillRect(-55,-55,110,110);
    glow(15*Math.cos(.95*t),16*Math.sin(.85*t),46,theme.colors[0],.44+power*.47);
    ctx.restore();
  }
  // A single field moves all seven sets of cutouts. The wish picks its path.
  function castField(t, elapsed) {
    const charge=ease(elapsed/1.75), gather=ease((elapsed-.56)/1.65);
    const collapse=ease((elapsed-3.05)/.82), release=ease((elapsed-3.89)/1.35);
    const radius=(1-collapse)*(720-435*gather)+release*900;
    const angle=pattern.phase+pattern.direction*(t*.61+charge*3.2+elapsed*elapsed*.47)*pattern.drift;
    const cy=456-charge*119;
    ctx.save();ctx.translate(598,cy);
    ctx.globalAlpha=charge*(1-release);
    for (let ring=0;ring<3;ring++) castRing(ring,radius,angle);
    ctx.globalAlpha=clamp((elapsed-.3)*2)*(1-release);
    for(let i=0;i<46;i++) fieldPiece(i,t,radius,angle,.6+.48*gather+.43*release);
    ctx.restore();
    const flare=ease((elapsed-3.36)/.63)*(1-ease((elapsed-4)/1.22));
    if(flare) { glow(598,cy,120+flare*1010,theme.colors[1],flare); glow(598,cy,120+flare*690,"#ffffff",flare); }
  }
  function castRing(ring,radius,angle) {
    ctx.save();ctx.rotate(angle*(ring%2?-1:1)*.32+ring*1.9);
    ctx.scale(1,ring === 0 ? .58 : .81);
    ctx.lineWidth=ring===0?3:1.4;ctx.strokeStyle=ring===1?theme.colors[0]:"#fffbcf";
    ctx.beginPath();ctx.arc(0,0,Math.max(1,radius*(.76+.22*ring)),0,TAU);ctx.stroke();
    for(let j=0;j<19;j++){ctx.rotate(TAU/19);star(radius*(.76+.22*ring),0,5+4*(j%2),theme.colors[1]);}
    ctx.restore();
  }
  function fieldPiece(i,t,radius,angle,grow) {
    const side=i%2?1:-1, a=TAU*i/46, spin=angle*side+a;
    const d=radius*(.71+(i%5)*.115+.09*Math.cos(pattern.phase+i*pattern.lobes+angle));
    const [x,y]=fieldShape(i,t,a,spin,d,angle,side);
    ctx.save();ctx.translate(x,y);
    ctx.rotate(.46*Math.sin(spin)+angle*.16*side);
    const size=(32+(i*19)%69)*grow;
    if(i%5===0)star(0,0,size*.71,"#fff9c5");
    else wishSpray.fragment(ctx,id,i,size);
    ctx.restore();
  }
  // Each wish arranges the field differently: a rosette, a heart, waves, groups, a burst or a stream.
  function fieldShape(i,t,a,spin,d,angle,side) {
    const x=Math.cos(spin)*d, y=Math.sin(spin)*d*.72;
    switch(theme.behavior) {
      case "orbit": { const r=d*(.93+.19*Math.cos(6*spin)); return [r*Math.cos(spin),r*Math.sin(spin)*.83]; }
      case "attraction": return [d*Math.sin(spin)**3,-d*(13*Math.cos(spin)-5*Math.cos(2*spin)-2*Math.cos(3*spin)-Math.cos(4*spin))/17];
      case "stretch": return [Math.cos(spin*2)*d*.69,Math.sin(spin)*d];
      case "bounce": return [x*(1+Math.sin(spin*5)*.22),y+d*.28*Math.sin(t*6+i)];
      case "cluster": {const z=TAU*(i%6)/6+angle*.46;return [d*(Math.cos(z)+.25*Math.cos(spin*2)),d*(.71*Math.sin(z)+.26*Math.sin(spin*2))];}
      case "burst": {const z=a+angle*.3,m=1+.34*Math.sin(i*3.2+angle*4);return [m*d*Math.cos(z),m*d*Math.sin(z)*.71];}
      case "flow": return [x*1.26,d*(.43*Math.sin(spin*2)+side*.24)];
    }
    return [x,y];
  }

  // Canvas version of the SPEC1_A1 melt, sampled from this visitor's ritual.
  function beginMelt() {
    const field=meltSurface(), history=meltSurface(), ink=meltSurface();
    field.drawImage(canvas,0,0,960,540);
    ink.drawImage(field.canvas,0,0);
    permuteColours(ink);
    const echo=meltSurface(), tear=meltSurface();
    echo.drawImage(field.canvas,0,0);
    const s={field,history,ink,echo,tear,strips:[],beat:0,last:-1,prevBurst:0,activeTime:0,timestamp:0};
    return (clock,target)=>meltFrame(s,clock,target);
  }
  function meltSurface() {
    const c=document.createElement("canvas");c.width=960;c.height=540;return c.getContext("2d");
  }
  // Swap colour channels in 18 × 12 blocks and boost contrast, so the ink layer looks burnt.
  function permuteColours(ink) {
    const image=ink.getImageData(0,0,960,540), p=image.data;
    for(let y=0;y<540;y++)for(let x=0;x<960;x++){
      const i=(y*960+x)*4, turn=Math.floor(x/18)*53+Math.floor(y/12)*27;
      const j=Math.abs(Math.floor(Math.sin(turn*13.17)*8127))%6, r=p[i],g=p[i+1],b=p[i+2];
      p[i]=((j%3===0?g:j%3===1?b:r)-100)*1.8+80;
      p[i+1]=((j%3===0?b:j%3===1?r:g)-100)*1.8+80;
      p[i+2]=((j%3===0?r:j%3===1?g:b)-100)*1.8+80;
      if(j>2)p[i+j-3]=255-p[i+j-3];
    }
    ink.putImageData(image,0,0);
  }
  // The melt only advances while the visitor moves or clicks (target.force and target.burst).
  function meltFrame(s,clock,target) {
    const delta=Math.min(.09,clock-s.timestamp);
    s.timestamp=clock;
    if (target.force<=.01 && s.prevBurst===target.burst) return;
    s.activeTime+=delta*(.18+.82*target.force);
    const seconds=s.activeTime;
    if(seconds-s.last>1/28) feedback(s,seconds,target);
    // Freeze fragments and jerk the scanlines on each impact, keeping brightness steady.
    const step=Math.floor(seconds*24);
    const force=Math.min(2,target.force*(.88+Math.min(1,target.count/18)*.84));
    tearFrame(s,step,force,target);
    showMelt(s,step,force,target);
    meltCursor(force,target);
  }
  // About 28 times a second the field feeds back into itself, shifted and torn.
  function feedback(s,seconds,target) {
    s.last=seconds;
    s.history.drawImage(s.field.canvas,0,0);
    if(s.prevBurst!==target.burst && seconds>s.beat) burstStrips(s,seconds,target);
    s.field.imageSmoothingEnabled=false;
    for(let i=0;i<19;i++){
      const x=rng(0,920),y=rng(0,526),width=rng(25,228),h=rng(3,15);
      s.field.drawImage(s.history.canvas,x,y,width,h,x+rng(-11,16),y+rng(3,16),width,h);
    }
    for(const strip of s.strips) drawStrip(s,strip,seconds);
  }
  function burstStrips(s,seconds,target) {
    const cx=target.x*960/W, cy=target.y*540/H;
    s.beat=seconds+.058;
    s.prevBurst=target.burst;
    if(s.strips.length>490)s.strips.splice(0,68);
    for(let i=0;i<128;i++){
      const x=cx+rng(-130,130),y=cy+rng(-96,96),width=rng(8,63);
      s.field.drawImage(s.ink.canvas,x,y,width,9,x+rng(-22,22)+target.dx*47,y+target.dy*34,width,17);
    }
    for(let i=0;i<32;i++){
      s.strips.push({x:cx+rng(-120,120),y:cy+rng(-75,57),width:rng(2,25),shear:rng(-.64,.45)+target.dx*.6,born:seconds,speed:rng(175,720)});
    }
  }
  function drawStrip({field,ink},strip,seconds) {
    const h=(seconds-strip.born)*strip.speed;
    if(h>685||h<1)return;
    field.save();field.translate(strip.x,strip.y);field.transform(1,0,strip.shear,1,0,0);
    field.drawImage(ink.canvas,Math.abs(strip.x)%920,Math.abs(strip.y)%526,strip.width,6,0,0,strip.width,h);
    field.fillStyle=strip.shear>0?"#00edff94":"#ff009e94";field.fillRect(0,0,1,h);field.restore();
  }
  function tearFrame(s,step,force,target) {
    const {tear,field,echo,ink}=s;
    const cx=target.x*960/W,cy=target.y*540/H;
    tear.drawImage(field.canvas,0,0);
    // The hand cuts a local displaced window through the accumulated damage.
    for(let i=0;i<22;i++){
      const y=cy-121+i*11, wobble=Math.sin(i*2.1+step*.6);
      const width=(185+107*Math.cos(i*.27-2.9))*force;
      if(width>1)tear.drawImage(i%3?echo.canvas:ink.canvas,cx-76,y,152,13,cx-width/2+wobble*21*force,y,width,12);
    }
    scanlineTears(s,step,force);
    if(target.shock>0) shockRings(s,cx,cy,target.shock);
  }
  function scanlineTears({tear,field,echo},step,force) {
    for(let i=0;i<24;i++) {
      const y=Math.abs(Math.floor(540*Math.sin(step*5.31+i*7.61)));
      const h=i%5 ? 3+(i%13) : 16+Math.floor(force*53);
      const dx=Math.cos(step*4.14+i*8)*(8+force*129);
      tear.drawImage(i%4 ? field.canvas : echo.canvas,0,y,960,h,dx,y,962,h);
      if(i%4===0) { tear.fillStyle=i%8===0?"#00eeff70":"#ff097c80";tear.fillRect(0,y,960,2); }
    }
  }
  // A close button tears displaced rings out of the last frame.
  function shockRings({tear,ink,history},cx,cy,shock) {
    const radius=41+(1-shock)*570;
    tear.save();
    tear.globalAlpha=Math.min(1,shock*2);
    for(let i=0;i<32;i++) {
      const angle=i*TAU/32, x=cx+radius*Math.cos(angle), y=cy+radius*.65*Math.sin(angle);
      const w=52+Math.abs(Math.cos(i*3.41))*138, h=7+(i%7)*6;
      tear.drawImage(i%3?ink.canvas:history.canvas,cx-w*.5,cy-h*.5,w,h,x-w*.5,y-h*.5,w,h);
      tear.fillStyle=i%2?"#caff00":"#ff009a";tear.fillRect(x-w*.5,y-h*.5,w,2);
    }
    tear.restore();
  }
  // The torn frame shakes and zooms towards the latest impact.
  function showMelt({tear,echo},step,force,target) {
    ctx.save();
    ctx.translate(W/2 + Math.sin(step*1.82)*force*22,H/2 + Math.cos(step*2.43)*force*12);
    const zoom=1+force*.13+target.shock*.23;
    ctx.scale(zoom,zoom);
    ctx.translate((W*.5-target.x)*target.shock*.2,(H*.5-target.y)*target.shock*.2);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(tear.canvas,-W/2,-H/2,W,H);
    ctx.globalCompositeOperation="screen";ctx.globalAlpha=.16*force;
    ctx.drawImage(echo.canvas,-W/2+force*45,-H/2-12,W,H);
    ctx.restore();
  }
  // A glitched crosshair with trailing frames marks where the visitor is acting.
  function meltCursor(force,target) {
    ctx.save();ctx.translate(target.x,target.y);
    const radius=43+force*23;
    for(let j=1;j<=5;j++){
      ctx.save();ctx.globalAlpha=Math.min(.85,force*.52)*(1-j/6);
      ctx.translate(-target.dx*j*33,-target.dy*j*33);
      ctx.strokeStyle=j%2?"#05ffff":"#fe04ae";ctx.lineWidth=4;
      ctx.strokeRect(-radius,-radius,2*radius,2*radius);ctx.restore();
    }
    ctx.lineWidth=2;ctx.strokeStyle="#01ffff";ctx.strokeRect(-radius-4,-radius,2*radius,2*radius);
    ctx.strokeStyle="#ff008c";ctx.strokeRect(-radius+4,-radius,2*radius,2*radius);
    ctx.strokeStyle="#fff";ctx.strokeRect(-radius,-radius,2*radius,2*radius);
    ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(18,0);ctx.moveTo(0,-18);ctx.lineTo(0,18);ctx.stroke();
    ctx.restore();
  }

  // Break the collage into strips under each palm, using a small scratch surface.
  const patch=document.createElement("canvas");
  patch.width=192;patch.height=144;
  const brush=patch.getContext("2d");
  function cutThrough(p,force,elapsed){
    const x=p.x,y=p.y,r=52+force*67,rx=canvas.width/W,ry=canvas.height/H;
    brush.clearRect(0,0,192,144);
    brush.drawImage(canvas,(x-r)*rx,(y-r*.75)*ry,2*r*rx,1.5*r*ry,0,0,192,144);
    ctx.save();ctx.translate(x,y);ctx.imageSmoothingEnabled=false;
    sliceRows(r,force,Math.floor(elapsed*19));
    ctx.lineWidth=2.2;
    for(const [dx,colour] of [[-3,"#00ffff"],[3,"#ff00ae"],[0,"#fff"]]){ctx.strokeStyle=colour;ctx.strokeRect(-r+dx,-r*.75,r*2,r*1.5);}
    ctx.restore();
  }
  function sliceRows(r,force,tick) {
    for(let i=0;i<16;i++){
      const u=Math.sin(tick*1.2+i*6.7), dx=u*force*(i%4?41:82);
      const py=(i-8)*1.5*r/16;
      ctx.drawImage(patch,0,i*9,192,9,-r+dx,py,r*2,1.5*r/16+1);
      if(i%4===0){ctx.fillStyle=i%8?"#00ffff85":"#ff00af94";ctx.fillRect(-r+dx,py,2*r,2);}
    }
  }
  // Refract the picture at the click; at most four crops fly out at a time.
  const impacts=[];
  function impact(nx,ny) {
    if(!["idle","factory","melt"].includes(phase))return;
    const x=W*nx,y=H*ny;
    desire.point(nx,ny);
    const crop=cropAt(x,y);
    const pieces=Array.from({length:18},(_,i)=>({
      angle:TAU*(i+Math.random()*.69)/18,reach:rng(134,326),spin:rng(-3.7,3.7),size:rng(46,98)
    }));
    if(impacts.length>=4)impacts.shift();
    impacts.push({x,y,crop,pieces,at:performance.now()});
    wishEffects.cue("pop");
    wishEffects.sound(id,"multiply");
    wake();
  }
  function cropAt(x,y) {
    const crop=document.createElement("canvas");crop.width=crop.height=240;
    crop.getContext("2d").drawImage(canvas,(x-120)*canvas.width/W,(y-120)*canvas.height/H,240*canvas.width/W,240*canvas.height/H,0,0,240,240);
    return crop;
  }
  function explode(now,quiet) {
    while(impacts.length&&now-impacts[0].at>1100)impacts.shift();
    for(const hit of impacts) explodeHit(hit,now,quiet);
  }
  // Shards of the clicked picture, three rings and flying cutouts, fading over about a second.
  function explodeHit(hit,now,quiet) {
    const f=clamp((now-hit.at)/1070),spread=quiet ? .48 :1-(1-f)**4;
    ctx.save();ctx.translate(hit.x,hit.y);
    ctx.globalAlpha=1-ease((f-.4)/.6);
    ctx.imageSmoothingEnabled=false;
    if(!quiet)for(let i=0;i<20;i++)shard(hit,i,spread);
    blastRings(f,spread);
    for(const [i,bit] of hit.pieces.entries())if(!(quiet&&i%3))flyingBit(bit,i,f,spread,quiet);
    glow(0,0,102,"#fffdd0",.94);
    wishSpray.fragment(ctx,id,0,quiet?104:85+68*Math.sin(f*Math.PI));
    ctx.restore();
  }
  function blastRings(f,spread) {
    for(let i=0;i<3;i++){
      const r=Math.max(1,(224-i*46)*spread);
      ctx.strokeStyle=["#fffef1","#c8ff11","#ff11bc"][i];ctx.lineWidth=2+6*(1-f);
      ctx.beginPath();ctx.ellipse(0,0,r,r*.82,i*.68+f*.85,0,TAU);ctx.stroke();
    }
  }
  function shard(hit,i,spread) {
    const a=TAU*i/20, size=28+90*spread, distance=spread*(85+54*Math.sin(i*13.6));
    ctx.save();ctx.rotate(a);ctx.translate(distance,0);
    ctx.drawImage(hit.crop,108+60*Math.cos(a),90+67*Math.sin(a),37,35,0,-size*.2,size,size*.42);
    ctx.fillStyle=i%2?"#00fffa":"#ff0ba3";ctx.fillRect(0,-size*.2,size,3);ctx.restore();
  }
  function flyingBit(bit,i,f,spread,quiet) {
    const a=bit.angle+(quiet?0:bit.spin*f*.13);
    const d=bit.reach*spread;
    ctx.save();ctx.translate(d*Math.cos(a),d*Math.sin(a)*.83+(quiet?0:73*f*f));
    ctx.rotate(quiet?0:f*bit.spin);
    const size=bit.size*(1-.48*f);
    if(i%3===2)star(0,0,size*.54,i%2?"#e3ff26":"#fff");
    else wishSpray.fragment(ctx,id,i,size);
    ctx.restore();
  }
  function animate(now) {
    raf=0;
    if(!id)return;
    const elapsed=(now-castAt)/1000;
    const quiet=reduced.matches, t=quiet?0:(now-start)/1000;
    if(phase==="factory"||phase==="melt") factoryFrame(now,elapsed,t,quiet);
    else if(templeFrame(now,elapsed,t,quiet)) return;
    if(impacts.length)explode(now,quiet);
    if(!quiet||!["idle","bloom"].includes(phase)||progress||impacts.length)raf=requestAnimationFrame(animate);
  }
  function factoryFrame(now,elapsed,t,quiet) {
    cursor.x+=(cursor.tx-cursor.x)*.13;cursor.y+=(cursor.ty-cursor.y)*.13;
    const contact=alarm?.draw(elapsed);
    if(contact && !quiet && melt) {
      // After the seventh order, production continues without the visitor.
      contact.force=Math.max(.20,contact.force);
      melt(elapsed,contact);
    } else factoryScene(t,orders>=5 ? .84 : .09);
    factory.draw(elapsed,orders,(now-orderedAt)/1000,cursor,contact?.force||0);
    desire.orbit(ctx,t,hands,cursor,orders,quiet);
    if(contact&&!quiet) {
      for(const p of hands.length?hands.map(p=>({x:p.x*W/1404,y:p.y*H/790})):[contact])cutThrough(p,contact.force,elapsed);
    }
    if(orders>=7 && phase==="factory")startOverload(quiet);
  }
  function factoryScene(t,power) {
    sky(t,power);pattern.weave(t,power,cursor);
    pattern.network(t,power,cursor,hands,clouds);
    shrine(t,0);
  }
  // The seventh order tips production into overload: the melt, sirens and pop-ups.
  function startOverload(quiet) {
    phase="melt";
    wishEffects.sound(id,"overload");
    wishEffects.cue("glitch");
    if(!quiet)melt=beginMelt();
    alarm=notificationRush(id,reduced);
    const room=document.getElementById("experience");
    room.dataset.phase="overload";
    room.dispatchEvent(new Event("overload-ready"));
  }
  // Draws the temple; returns true when a finished cast has ended the animation.
  function templeFrame(now,elapsed,t,quiet) {
    const casting=phase==="casting";
    const power=casting&&!quiet?(refill?1:ease(elapsed/1.65)*(1-ease((elapsed-3.9)/1.5))):0;
    cursor.x+=(cursor.tx-cursor.x)*.086;cursor.y+=(cursor.ty-cursor.y)*.086;
    sky(t,power);pattern.weave(t,power,cursor);pattern.network(t,power,cursor,hands,clouds);
    pulsingShrine(t,power,casting && !quiet);
    if(phase==="bloom")desire.bloom(ctx,elapsed,hands,cursor,quiet);
    else if(!casting||elapsed<1.65)desire.orbit(ctx,t,hands,cursor,1,quiet,casting?ease(elapsed/1.65):progress*.7);
    return casting && castFrame(now,elapsed,t,quiet,power);
  }
  // While a wish is cast, the whole temple throbs slightly.
  function pulsingShrine(t,power,pulse) {
    ctx.save();
    if(pulse) {
      const scale=1+power*(.056+.025*Math.sin(t*11));
      ctx.translate(600,370);ctx.scale(scale,scale);ctx.translate(-600,-370);
    }
    shrine(t,power);
    ctx.restore();
  }
  function castFrame(now,elapsed,t,quiet,power) {
    if(!quiet) {
      const tempo=refill ? 1.5+elapsed*2.25 : elapsed;
      pattern.surge(t,tempo,refill?1:power);
      castField(t,tempo);
    }
    if(!(elapsed>(quiet ? .55 : refill ? .76 : overload ? 3.27 : 5.27)))return false;
    if(!overload){complete();return true;}
    phase="factory";castAt=now;
    factory=createFactory(ctx,art.character,id,reduced);
    document.getElementById("experience").dispatchEvent(new Event("factory-ready"));
    return false;
  }

  function complete(){
    impacts.length=0;
    cancelAnimationFrame(raf);raf=0;
    const record=alarm?.clear()||{count:0,closed:0};alarm=null;factory=null;
    const callback=finished;
    phase=overload?"finished":"bloom";melt=null;finished=null;
    castAt=performance.now();
    callback(record);
    if(phase==="bloom")wake();
  }
  function wake(){if(id&&!raf&&phase!=="finished")raf=requestAnimationFrame(animate)}
  function enter(name){
    id=name;theme=wishEffects.theme(id);phase="idle";start=performance.now();
    desire.enter(name);orders=1;
    pattern=createRitualArt(ctx,id,art,reduced);
    refill=false;
    castAt=start;progress=0;cursor.x=cursor.tx=602;cursor.y=cursor.ty=528;
    const ratio=Math.min(2,Math.max(1,canvas.clientWidth*devicePixelRatio/W));
    canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    animate(start);
  }
  function exit(){
    impacts.length=0;
    cancelAnimationFrame(raf);raf=0;id=null;melt=null;finished=null;clearTracking();
    pattern=null;factory=null;alarm?.clear();alarm=null;
  }
  document.querySelector("#break-loop").addEventListener("click",()=>{
    if(phase!=="melt")return;
    complete();
  });
  reduced.addEventListener("change",wake);
  return { transition,enter,exit,motion,clearTracking,impact,
    point(x,y){
      cursor.tx=x*W;cursor.ty=y*H;alarm?.move(x*W,y*H);
      if(!hands.length&&phase!=="finished")desire.point(x,y);
      if(reduced.matches)wake();
    },
    hands(points){
      hands=points;
      if(points.length)desire.traceHands(points);
      if(reduced.matches)wake();
      if(factory&&points.length){cursor.tx=points[0].x*W/1404;cursor.ty=points[0].y*H/790;}
      if(alarm && points.length) {
        // Symmetric waves used to cancel out at the hands’ midpoint.
        const travel=p=>Math.min(...lastPalm.map(q=>Math.hypot(q.x-p.x,q.y-p.y)));
        const lead=points.length>1&&travel(points[1])>travel(points[0])?points[1]:points[0];
        alarm.move(lead.x*W/1404,lead.y*H/790);
      }
      lastPalm=points;
    },
    order(amount){orders=amount;orderedAt=performance.now();},
    load(amount){progress=amount;wake()},
    grant(repeat,callback,instantRefill=false){
      refill=instantRefill;
      overload=repeat;castAt=performance.now();phase="casting";progress=0;
      finished=callback;wishEffects.sound(id,"cast");wake();
    }
  };
})();

// ==============================================================================================
// 8. The receipt, its hidden costs and the promise
// ==============================================================================================

// The receipt: the front shows what happened, the back the supply chain, the tear-off a promise.
function createReflection(room) {
  const page=room.querySelector(".bill-stage");
  const paper=page.querySelector(".paper-content");
  const serial=page.querySelector(".serial");
  const heading=page.querySelector("h2");
  const story=page.querySelector(".story");
  const question=page.querySelector(".question");
  const buttons=page.querySelector(".reflection-actions");
  const back=page.querySelector(".reconsider");
  const wishes={
    love:["closeness","Send a voice note","Make time for a friend",4],
    belong:["a place to belong","Save someone a seat","Invite a friend along",16],
    happy:["a little joy","Play a favourite song","Dance with a friend",12],
    beauty:["a kinder reflection","Keep an unedited photo","Put the mirror down",0],
    body:["freedom to move","Move for fun","Stretch for a minute",8],
    fame:["someone to listen","Share an idea in person","Call a good listener",20],
    peace:["a moment of quiet","Mute notifications","Take a quiet walk",24]
  };
  // An example physical bottle, not an estimate for this visitor.
  const costs=[
    ["Making it","Materials + energy","A glass furnace reaches 1,300–1,600°C to melt ingredients such as sand and recycled glass. A “free” bottle still takes energy.","Glass Alliance Europe","https://glassallianceeurope.eu/the-world-of-glass/"],
    ["Sending it","Packaging + fuel","An oversized box takes up space on a truck. Smaller packs can fit more bottles per trip and reduce the number of journeys.","US EPA · Shipping","https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P100X04U.TXT"],
    ["Discarding it","Waste","A pump and its bottle may need different recycling routes. Check local guidance. Refilling a reusable bottle avoids making a new one.","US EPA · Reuse","https://www.epa.gov/recycle/reducing-and-reusing-basics"]
  ];
  let record,reason,layer;
  const ticket=page.querySelector(".bill");
  const portrait=page.querySelector(".portrait-print");
  const canvas=portrait.querySelector("canvas");
  const flip=page.querySelector("#flip-ticket");
  const zoom=room.querySelector("#portrait-view");
  const downloads=room.querySelectorAll(".save-print");
  let imageUrl,revision=0;
  function releaseImage(){
    if(imageUrl)URL.revokeObjectURL(imageUrl);
    imageUrl=null;
    zoom.querySelector("img").removeAttribute("src");
    for(const link of downloads){
      link.removeAttribute("href");
      link.setAttribute("aria-disabled","true");
      link.textContent="Preparing…";
    }
  }
  function renderPrint(pledge){
    const version=++revision;
    releaseImage();
    const names=record.samples.join(", ")||record.wish;
    const alt="Your "+record.wish.toUpperCase()+" portrait. Sampled "+names+". "+
      record.blessings+" blessings produced, "+(record.blessings-2)+" added automatically.";
    canvas.setAttribute("aria-label",alt);
    portrait.title="Enlarge your desire portrait";
    portrait.disabled=true;
    wishPrint.print(canvas,record,pledge);
    canvas.toBlob(blob=>publishPrint(blob,version,alt),"image/png");
  }
  // A newer print (version) replaces this one; otherwise enable the enlarged view and Save PNG.
  function publishPrint(blob,version,alt){
    if(version!==revision)return;
    imageUrl=blob?URL.createObjectURL(blob):canvas.toDataURL("image/png");
    const image=zoom.querySelector("img");image.src=imageUrl;image.alt=alt;
    portrait.disabled=false;
    for(const link of downloads){
      link.download="WISHIFY-"+record.wish.toUpperCase()+"-"+record.seed.toString(16).padStart(8,"0")+".png";
      link.href=imageUrl;link.removeAttribute("aria-disabled");link.textContent="Save PNG";
    }
  }
  function showPortrait(on){
    ticket.hidden=on;portrait.hidden=!on;
    flip.textContent=on?["Order details","Hidden costs","My promise"][Number(page.dataset.step)-1]:"View portrait";
  }
  flip.onclick=()=>showPortrait(portrait.hidden);
  portrait.onclick=()=>zoom.showModal();
  zoom.querySelector("#close-print").onclick=()=>zoom.close();
  zoom.addEventListener("click",e=>{if(e.target===zoom)zoom.close();});
  const node=(tag,text,style)=>{
    const el=document.createElement(tag);el.textContent=text;if(style)el.className=style;return el;
  };
  function start(step,title,description,prompt,choices,previous) {
    page.dataset.step=step;
    showPortrait(step===1);
    page.querySelector(".chapter").textContent=["01 / 03     Recognise the pattern","02 / 03     Question the consumption","03 / 03     SDG 12.8"][step-1];
    heading.textContent=title;
    story.textContent=description;
    question.textContent=prompt;question.hidden=!prompt;
    buttons.replaceChildren(...choices.map(choiceButton));
    back.hidden=!previous;back.onclick=previous||null;
    if(!page.hidden)heading.focus({preventScroll:true});
  }
  function choiceButton([label,fn],i){
    const b=node("button",label,"pill "+(i?"pill-violet":"pill-gloss"));
    b.type="button";b.addEventListener("click",fn);return b;
  }
  function receipt(){
    const {blessings,tookRefill,wish}=record;
    orderSummary();
    serial.textContent="WISHIFY  /  "+wish.toUpperCase()+"  /  "+String(blessings).padStart(4,"0");
    renderPrint();
    start(1,"When will more be enough?",receiptStory(),"What kept you here?",[
      ["The feeling",()=>turn(0)],[tookRefill?"The free offer":"Another wish",()=>turn(1)],["Curiosity",()=>turn(2)]
    ]);
  }
  function orderSummary(){
    const {blessings,upgrades,count,duration}=record;
    const summary=node("dl","","tally-lines");
    const rows=[["Your requests",2],["Added automatically",blessings-2],["Blessings produced",blessings],["Extra upgrades",upgrades],["Pop-ups shown",count],["Time in overload",Math.floor(duration/60)+":"+String(duration%60).padStart(2,"0")]];
    for(const [label,n] of rows)summary.append(node("dt",label),node("dd",n));
    paper.replaceChildren(node("h3","Order summary"),summary);
  }
  // Tell the visitor what they did: hands or pointer, refill, extra blessings, closed pop-ups.
  function receiptStory(){
    const {blessings,closed,tookRefill,wish}=record;
    const gesture=record.tracks.slice(1).some(p=>p.length>1)?"Your hands shaped the petals on this receipt. ":record.tracks[0].length>1?"Your movements shaped the petals on this receipt. ":"";
    const invitation=tookRefill?"You said yes to one free refill.":"You came back for a second wish.";
    const result=" I added "+(blessings-2)+" more blessings without asking.";
    const feedback=closed?" You closed "+closed+(closed===1?" pop-up":" pop-ups")+" and triggered "+3*closed+" more.":"";
    return wishPrint.reflections[wish]+" "+gesture+invitation+result+feedback;
  }
  function turn(index) {
    if(page.dataset.step==="3")renderPrint();
    if(reason!==index)layer=0;
    reason=index;
    const {wish,tookRefill}=record;
    const [need,first,second]=wishes[wish];
    hiddenCosts();
    serial.textContent="WISHIFY  /  "+wish.toUpperCase()+"  /  REVERSE";
    start(2,["Can you bottle that feeling?",tookRefill?"Who pays for “free”?":"What comes with “more”?","What did the offer hide?"][reason],
      turnLead(need,tookRefill),"For "+need+", what could you try instead?",[[first,()=>keep(first)],[second,()=>keep(second)]],receipt);
  }
  // The back of the paper: one line per cost; tapping a line shows its source.
  function hiddenCosts(){
    const labels=node("div","","cost-lines");
    const detail=node("p","","cost-detail");
    detail.setAttribute("aria-live","polite");
    const explain=i=>explainCost(labels,detail,i);
    for(const [i,[name,material]] of costs.entries()){
      const row=node("button","");row.type="button";
      row.append(node("span",name),node("strong",material));
      row.addEventListener("click",()=>explain(i));labels.append(row);
    }
    paper.replaceChildren(node("h3","Hidden costs"),node("p","Tap a line to follow a real bottle.","paper-tip"),labels,detail);
    explain(layer);
  }
  function explainCost(labels,detail,i){
    layer=i;
    Array.from(labels.children).forEach((b,j)=>b.setAttribute("aria-pressed",String(j===i)));
    detail.textContent=costs[i][2];
    const source=node("a",costs[i][3],"source");
    source.href=costs[i][4];source.target="_blank";source.rel="noopener noreferrer";
    detail.append(source);
  }
  function turnLead(need,tookRefill){
    return [
      "You came for "+need+". I kept offering copies of the same bottle. Would another one give you what you came for?",
      tookRefill?"A zero on the price tag made it easy to say yes. The materials, packaging and delivery still had a cost.":"I made buying again easier than pausing. Each new bottle still needs materials, packaging and delivery.",
      "You wanted to see what would happen next. I turned that curiosity into an order. In a shop, you can explore without checking out."
    ][reason];
  }
  function keep(action){
    promisePaper(action);
    serial.textContent="WISHIFY  /  "+record.wish.toUpperCase()+"  /  KEEP";
    start(3,"Before asking for more, ask yourself what you truly need.",
      "Every unnecessary purchase requires resources and can generate waste. Your portrait now carries your promise.",
      "Your worth was never in the bottle.",[["New player",()=>{backToShop();newPlayer();}],["Back to shop",()=>backToShop()]],()=>turn(reason));
    renderPrint(action);
    showPortrait(true);
    const goal=node("a","SDG 12.8");
    goal.href="https://sdgs.un.org/goals/goal12";goal.target="_blank";goal.rel="noopener noreferrer";
    page.querySelector(".chapter").replaceChildren("03 / 03     ",goal);
  }
  // The tear-off: the visitor's chosen action and a no-purchase stamp.
  function promisePaper(action){
    const [need,,,tile]=wishes[record.wish];
    const icon=node("span","");wishEffects.setMotif(icon,tile);
    icon.classList.add("paper-motif");icon.setAttribute("aria-hidden","true");
    paper.replaceChildren(node("h3","A wish to keep"),icon,node("p","Next time I want "+need+", I’ll…","paper-plan"),node("strong",action,"paper-action"),node("span","NO PURCHASE NEEDED","free-stamp"));
  }
  return {
    show(details){record=details;reason=null;layer=0;page.hidden=false;receipt();},
    hide(){revision++;releaseImage();if(zoom.open)zoom.close();
      canvas.getContext("2d").clearRect(0,0,canvas.width,canvas.height);
      page.hidden=true;record=null;buttons.replaceChildren();paper.replaceChildren();back.onclick=null;}
  };
}

// ==============================================================================================
// 9. The overload timer, and lowering both hands to finish
// ==============================================================================================

// The warning comes after 12 quiet seconds; any wave, drag or click resets it.
function createOverload(room,finish) {
  const ticket=room.querySelector(".reflection-timer");
  const label=ticket.querySelector(".next-label");
  const guide=room.querySelector("#factory-hint");
  const extension=ticket.querySelector("#extend-play");
  let active=false,preview=false,camera=false,timer;
  let promptAt,lastMotion,previous=[],lastSample=0,raised=false,lowAt=0,edgeAt=0;
  let lastPointer=null,edgeStarted=0;
  function say(el,text){if(el.textContent!==text)el.textContent=text;}
  function resetClock(){
    lastMotion=performance.now();promptAt=lastMotion+12000;ticket.hidden=true;
  }
  function touch() {
    if(active)lastMotion=performance.now();
  }
  function tick() {
    if(!active||document.hidden)return;
    const now=performance.now();
    if(now<promptAt)return;
    ticket.hidden=false;
    const remaining=Math.ceil((Math.max(promptAt,lastMotion)+3000-now)/1000);
    if(remaining<=0){finish("idle");return;}
    say(label,now-lastMotion<380?"Pause to reflect":"Reflection in "+remaining+"s");
  }
  extension.addEventListener("click",()=>{
    if(!active)return;
    resetClock();room.focus({preventScroll:true});
  });
  document.addEventListener("visibilitychange",()=>{if(active&&!document.hidden)resetClock();});

  const isControl=e=>e.target.closest(".prayer-controls, .reflection-timer, .production-cue, .street-link");
  room.addEventListener("pointermove",e=>{
    if(!active||isControl(e))return;
    if(!lastPointer||Math.hypot(e.clientX-lastPointer.x,e.clientY-lastPointer.y)>4){
      lastPointer={x:e.clientX,y:e.clientY};touch();
    }
  });
  room.addEventListener("pointerdown",e=>{
    if(isControl(e)||e.button!==0||e.target.closest(".dream-stage"))return;
    if(!active&&!["idle","production"].includes(room.dataset.phase))return;
    touch();
    const r=room.getBoundingClientRect();
    ritual.impact((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
  });
  function track(hands,time){
    if(!active||!camera)return;
    const palms=hands.map(palmOf);
    const motion=palms.length?Math.max(...palms.map(palmMotion)):0;
    if(motion>.032||palms.length!==previous.length)touch();
    if(loweredBoth(palms,motion,time)||leftThroughBottom(hands,palms,time)){finish("lowered");return;}
    if(time-lastSample>=145||palms.length!==previous.length){
      lastSample=time;previous=palms;
    }
    if(preview)showHandState(palms);
  }
  // Copy coordinates, since trackers reuse landmark objects. A wrist can stay put while the fingers wave.
  function palmOf(h){
    return {x:h[9].x,y:h[9].y,fx:(h[8].x+h[12].x+h[16].x)/3,fy:(h[8].y+h[12].y+h[16].y)/3};
  }
  // Compare against the nearest earlier palm instead of MediaPipe's array order.
  function palmMotion(p){
    return Math.min(...previous.map(q=>Math.max(
      Math.hypot(p.x-q.x,p.y-q.y),.58*Math.hypot(p.fx-q.fx,p.fy-q.fy)
    )));
  }
  // Both palms must settle low or leave through the bottom edge together.
  function loweredBoth(palms,motion,time){
    const both=palms.length===2;
    const y=both?Math.min(...palms.map(p=>p.y)):0;
    if(both&&y<.66)raised=true;
    if(raised&&both&&y>=.775&&motion<.036){
      if(!lowAt)lowAt=time;
      return time-lowAt>=780;
    }
    lowAt=0;
    return false;
  }
  function leftThroughBottom(hands,palms,time){
    if(palms.length===2)watchEdge(hands,palms,time);
    else if(palms.length&&(palms[0].y<.71||time-edgeAt>360))edgeStarted=edgeAt=0;
    else if(!palms.length&&edgeAt&&time-edgeAt>700)return true;
    return false;
  }
  // Two low, central palms with wrists at the edge, not moving sideways, start the exit.
  function watchEdge(hands,palms,time){
    const y=Math.min(...palms.map(p=>p.y));
    const central=palms.every(p=>p.x>.06&&p.x<.94);
    const movingSideways=palms.some(p=>previous.length&&previous.every(q=>Math.abs(q.x-p.x)>.055));
    if(raised&&central&&!movingSideways&&y>.77&&hands.every(h=>h[0].y>.91)) {
      if(!edgeStarted)edgeStarted=time;
      if(time-edgeStarted>=95)edgeAt=time;
    }else edgeStarted=edgeAt=0;
  }
  function showHandState(palms){
    const state=lowAt?"Both hands low":palms.length===0?"Show both hands":palms.length===1?"1 hand visible":"2 hands visible";
    say(guide,state+"  ·  Wave to play, lower both to finish");
  }
  function disconnect(){
    camera=false;raised=false;previous=[];lastSample=lowAt=edgeAt=edgeStarted=0;
  }
  function end(){
    active=false;clearInterval(timer);ticket.hidden=true;lastPointer=null;disconnect();
  }
  return {
    begin(test,live){
      end();active=true;preview=test;camera=live;
      resetClock();timer=setInterval(tick,100);
    },
    track,disconnect,end
  };
}

// ==============================================================================================
// 10. Camera, hand tracking, the golden orb and the free refill
// ==============================================================================================

// Only completed rituals spend a wish; New player clears the shared kiosk session.
const prayer = (() => {
  const room = document.querySelector("#experience");
  const stage = room.querySelector(".dream-stage");
  const camera = room.querySelector("#camera");
  const hint = room.querySelector("#prayer-hint");
  const cue = room.querySelector(".prayer-cue");
  const result = room.querySelector(".outcome");
  const entry = document.querySelector("#entry");
  const enable = entry.querySelector("#allow-camera");
  const note = entry.querySelector("#entry-note");
  const privacy = note.textContent;
  let proceed, dismiss;
  const describe=entry.querySelector("#entry-intro");
  const normalIntro=describe.textContent;
  let preview=false;
  function prepare(name, accept, cancel, test=false) {
    preview=test;
    entry.querySelector("#entry-title").firstChild.nodeValue=test?"Test ":"Claim ";
    describe.textContent=test?"Wave your hands to tear the image. Click to burst. Lower both hands to finish.":normalIntro;
    entry.querySelector("#orb-only").textContent=test?"Test with mouse":"Use the orb instead";
    state = "setup";
    proceed = accept;
    dismiss = cancel;
    entry.querySelector("#entry-title span").textContent = test?"OVERLOAD":name.toUpperCase();
    note.textContent = privacy;
    enable.disabled = false;
    enable.textContent = "Use camera";
    entry.showModal();
  }
  function leaveSetup(entering) {
    if (state !== "setup") return;
    const after = entering ? proceed : dismiss;
    proceed = dismiss = null;
    state = entering ? "opening" : null;
    entry.close();
    after();
  }
  function cancelSetup() {
    stopCamera();
    leaveSetup(false);
  }
  entry.addEventListener("cancel", e => { e.preventDefault(); cancelSetup(); });
  entry.querySelector("#close-entry").addEventListener("click", cancelSetup);
  entry.querySelector("#orb-only").addEventListener("click", () => {
    stopCamera();
    leaveSetup(true);
  });
  enable.addEventListener("click", () => {
    enable.disabled = true;
    enable.textContent = "Connecting…";
    startCamera();
  });
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  let wish, state, granted = null, input = null, pressFrame, cueTimer, hideTimer;
  let generation = 0, handModel = null, stream = null;
  let frame = 0, lastFrame = 0, previousTime = -1, joinedAt = 0;
  const title = () => wish.toUpperCase();
  function tell(message) {
    if (state === "setup") {
      note.textContent = message || privacy;
      return;
    }
    hint.hidden = !message;
    if (hint.textContent !== message) hint.textContent = message;
  }
  function stopCues() {
    clearInterval(cueTimer);
    clearTimeout(hideTimer);
    cue.hidden = true;
  }
  function promptHands() {
    if (state !== "idle" || input || joinedAt || document.hidden) return;
    cue.querySelector("strong").textContent = "Bring your palms together to claim " + title() + ".";
    cue.querySelector("span").textContent = handModel ? "Fingertips up. Hold still for a moment." :
      "Choose Use camera, or press and hold the golden orb.";
    cue.hidden = false;
    hideTimer = setTimeout(() => cue.hidden = true, 3800);
  }
  function cancelPress() {
    if (input === null) return;
    cancelAnimationFrame(pressFrame);
    input = null;
    ritual.load(0);
  }
  function hold(trigger) {
    if (state !== "idle" || input !== null) return;
    input = trigger;
    cue.hidden = true;
    const started = performance.now();
    function charge(now) {
      const ratio = (now - started) / 950;
      ritual.load(Math.min(1, ratio));
      if (ratio >= 1) cast();
      else pressFrame = requestAnimationFrame(charge);
    }
    pressFrame = requestAnimationFrame(charge);
  }
  stage.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0 || state !== "idle") return;
    stage.setPointerCapture(e.pointerId);
    hold(e.pointerId);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    stage.addEventListener(type, e => {
      if (input !== e.pointerId) return;
      cancelPress();
      if (type === "pointerup") tell("Hold the golden orb until the ring closes.");
    });
  }
  stage.addEventListener("contextmenu", e => e.preventDefault());
  stage.addEventListener("keydown", e => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (!e.repeat) hold(e.key);
  });
  stage.addEventListener("keyup", e => { if (input === e.key) cancelPress(); });
  stage.addEventListener("blur", () => { if (typeof input === "string") cancelPress(); });
  room.addEventListener("pointermove", event => {
    if (!["idle","casting","granted","production"].includes(state)) return;
    if (event.target.closest(".production-cue, .prayer-controls, .bill-stage, .reflection-timer, .outcome-actions, .street-link")) return;
    const box = room.getBoundingClientRect();
    ritual.point((event.clientX-box.x)/box.width, (event.clientY-box.y)/box.height);
  });

  function distance(a, b) {
    return Math.hypot((a.x - b.x) * (video.videoWidth / video.videoHeight || 1.33), a.y - b.y);
  }
  function joined(a, b) {
    // Compare hand separation to hand size; fingertips must point up.
    const scale = (distance(a[0], a[12]) + distance(b[0], b[12])) / 2;
    const upright = hand => hand[0].y - hand[12].y > scale * .48 && hand[8].y < hand[5].y && hand[16].y < hand[13].y;
    return scale > .075 && upright(a) && upright(b)
      && distance(a[12], b[12]) < scale * .58 && distance(a[0], b[0]) < scale * .91
      && distance(a[9], b[9]) < scale * .66;
  }


  function track(hands, time) {
    if (!["idle","casting","granted","production"].includes(state)) return;
    const points = hands.map(hand => ({x:(1-hand[9].x)*1404, y:hand[9].y*790}));
    ritual.hands(points);
    if(state==="granted")return trackRefill(hands,time);
    if(state==="production"){play.track(hands,time);return;}
    if (state !== "idle" || input !== null) return;
    if (hands.length === 2 && joined(hands[0], hands[1])) return holdPrayer(time);
    joinedAt = 0;
    ritual.load(0);
    wishSpray.trail(wish, points, time);
    tell(hands.length === 2 ? "Palms together, fingertips pointing up." :
      hands.length ? "One hand found. Bring your other hand into view." : "Show both hands in front of the camera.");
  }

  // Rearm only after the hands part and join again.
  function trackRefill(hands, time) {
    if(hands.length!==2||!joined(hands[0],hands[1])){
      if(!separated)separated=time;
      if(time-separated>320)refillReady=true;
      palmStart=0;
    }else if(refillReady){
      if(!palmStart)palmStart=time;
      if(time-palmStart>520){palmStart=0;refillReady=false;double.click();}
    }else separated=0;
  }
  // Joined palms charge the ring for 420 ms, then the wish is cast.
  function holdPrayer(time) {
    if (!joinedAt) joinedAt = time;
    const amount = (time-joinedAt)/420;
    ritual.load(Math.min(amount,1));
    if (amount >= 1) cast();
    else tell("Hold that pose…");
  }

  function loop(time) {
    if (!stream || !wish || !handModel) return;
    try {
      if (video.readyState >= 2 && time - lastFrame > 60 && previousTime !== video.currentTime) {
        lastFrame = time;
        previousTime = video.currentTime;
        ritual.motion(video);
        track(handModel.detectForVideo(video, time).landmarks, time);
      }
      if (stream) frame = requestAnimationFrame(loop);
    } catch {
      stopCamera("Tracking paused. Hold the gold orb to pray or try the camera again.");
    }
  }

  function stopCamera(message = "") {
    if(state==="granted")result.querySelector(".takeaway").textContent="Your first refill is on the house.";
    generation++;
    cancelAnimationFrame(frame);
    ritual.clearTracking();
    if (input === null) ritual.load(0);
    releaseCamera();
    if(state==="production"){play.disconnect();updateGuide();message="";}
    joinedAt = lastFrame = 0;
    previousTime = -1;
    camera.setAttribute("aria-pressed", "false");
    camera.textContent = "Use camera";
    if (state === "setup") { enable.disabled = false; enable.textContent = "Try camera again"; }
    tell(message);
  }
  function releaseCamera() {
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
    handModel?.close();
    handModel = null;
  }

  camera.addEventListener("click", () => {
    if (camera.getAttribute("aria-pressed") === "true") return stopCamera();
    if (state !== "idle") return;
    startCamera();
  });

  // Each attempt gets a generation number; a newer attempt or a stop makes older ones give up.
  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) return stopCamera("Camera unavailable here. You can still use the golden orb.");
    const request = ++generation;
    camera.setAttribute("aria-pressed", "true"); camera.textContent = "Cancel";
    tell("Allow camera access for hand tracking. Video stays on your device.");
    try {
      if (!(await openStream(request))) return;
      const model = await loadHandModel(request);
      if (!model) return;
      handModel = model;
      camera.textContent = "Stop camera";
      if (state === "setup") leaveSetup(true);
      else frame = requestAnimationFrame(loop);
    } catch (error) { cameraFailed(request, error); }
  }
  async function openStream(request) {
    const media = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }, audio: false
    });
    if (request !== generation) { media.getTracks().forEach(track => track.stop()); return false; }
    stream = media;
    stream.getVideoTracks()[0].addEventListener("ended", () => { if (request === generation) stopCamera(); });
    video.srcObject = stream;
    await video.play();
    if (request !== generation) return false;
    tell("Getting ready to read your hands…");
    return true;
  }
  // MediaPipe hand tracking runs locally from assets/vision.
  async function loadHandModel(request) {
    const { HandLandmarker, FilesetResolver } = await import("./assets/vision/vision_bundle.mjs");
    const files = await FilesetResolver.forVisionTasks(new URL("assets/vision", document.baseURI).href);
    if (request !== generation) return null;
    const model = await HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: "assets/vision/hand_landmarker.task", delegate: "CPU" },
      runningMode: "VIDEO", numHands: 2, minHandDetectionConfidence: .46,
      minHandPresenceConfidence: .45, minTrackingConfidence: .48
    });
    if (request !== generation) { model.close(); return null; }
    return model;
  }
  function cameraFailed(request, error) {
    if (request !== generation) return;
    const reason = error.name === "NotAllowedError" ? "Camera access is off." : "Camera or hand tracking unavailable.";
    stopCamera(reason + (state === "setup" ? " Try again or use the orb instead." : " Hold the gold orb to pray."));
  }


  function cast() {
    if (state !== "idle") return;
    state = "casting";
    room.dataset.phase = state;
    cancelPress();
    stopCues();
    // Keep the camera only while needed; stop it on pause, exit or reflection.
    if (!handModel) stopCamera();
    tell("");
    stage.disabled = true;
    room.focus({ preventScroll: true });
    ritual.grant(!!granted, revealResult);
  }

  // A free refill is a real choice. It never asks for another camera session.
  const double = result.querySelector("#double");
  let tookRefill = false;
  double.addEventListener("click", () => {
    if (state !== "granted") return;
    clearTimeout(offerTimer);
    state = "casting";
    room.dataset.phase = state;
    result.hidden = true;
    room.focus({ preventScroll: true });
    wishEffects.sound(wish,"purchase");
    tookRefill = true;
    ritual.grant(true, revealResult, true);
  });

  const stop=room.querySelector("#break-loop");
  const cueBar=room.querySelector(".production-cue");
  const tally=room.querySelector("#production-tally");
  const directions=room.querySelector("#factory-hint");
  const reflection=createReflection(room);
  let blessings=0, startOverload=0, repeatTimer, adverts, guideTimer;
  let palmStart=0, separated=0, refillReady=false;
  const play=createOverload(room,reason=>{
    if(state!=="production"||room.dataset.phase!=="overload")return;
    room.dataset.finish=reason;
    stop.click();
  });

  function updateGuide() {
    if(state!=="production")return;
    const ready=room.dataset.phase==="overload";
    stop.hidden=!ready||!!handModel;
    if(preview&&ready&&handModel)return;
    if(!ready)directions.textContent=blessings<3?"Normal production":blessings<5?"Mass production":"Excessive production";
    else if(handModel)directions.textContent="Wave to distort the image. Lower both hands to finish.";
    else directions.textContent="Drag to distort. Click to burst. Pause to see your receipt.";
  }

  // One refill starts the run; only an explicit exit shows the receipt.
  function produce() {
    if(state!=="production")return;
    if(!document.hidden) {
      blessings++;
      ritual.order(blessings);
      tally.textContent=title()+" · "+String(blessings).padStart(2,"0")+" blessings";
      if(blessings<7) {
        updateGuide();
        wishEffects.sound(wish,blessings<6?"multiply":"advert");
      }
    }
    repeatTimer=setTimeout(produce,blessings<7?930:2750);
  }
  function stopFactory(){
    clearTimeout(repeatTimer);clearInterval(adverts);clearTimeout(guideTimer);
    stop.hidden=cueBar.hidden=true;
    play.end();
  }
  room.addEventListener("factory-ready",()=>{
    state="production";room.dataset.phase=state;
    blessings=preview?6:1;startOverload=0;
    cueBar.hidden=false;cueBar.classList.remove("explore");
    room.focus({preventScroll:true});
    produce();
  });
  room.addEventListener("overload-ready",()=>{
    startOverload=performance.now();
    delete room.dataset.finish;
    play.begin(preview,!!handModel);
    directions.textContent="System overload";
    guideTimer=setTimeout(()=>{
      cueBar.classList.add("explore");
      updateGuide();
    },1750);
    adverts=setInterval(()=>{
      if(!document.hidden&&!matchMedia("(prefers-reduced-motion: reduce)").matches)wishEffects.sound(wish,"advert");
    },920);
  });

  function showBill(record) {
    const duration=Math.max(0,Math.floor((performance.now()-startOverload)/1000));
    state="receipt";room.dataset.phase=state;
    stopFactory();wishEffects.silence();wishEffects.cue("end");stopCamera();
    reflection.show({wish,blessings,upgrades:blessings*2,duration,tookRefill,...record,...desire.snapshot()});
    if(preview) {
      const why=room.dataset.finish==="lowered"?"Both hands lowered":room.dataset.finish==="idle"?"Countdown finished":"View receipt pressed";
      room.querySelector(".chapter").textContent="TEST  /  "+why+"  /  "+duration+"s";
      room.querySelector(".story").textContent="Test run with simulated orders. "+why+" after "+duration+" seconds.";
    }
  }

  let offerTimer;
  const invitations={
    beauty:["Look at you glow.","A little less luminous? I can fix that."],
    love:["Feel those butterflies?","There they go. Want that first flutter back?"],
    body:["Every move feels like yours.","Lost the rhythm? I saved you another dance."],
    happy:["There’s that lovely rush.","The fizz never lasts. Shall I top you up?"],
    belong:["They saved you a seat.","They’re leaving already. Want a place at the next table?"],
    fame:["Hear that applause? It’s all for you.","Getting quiet, isn’t it? One more encore?"],
    peace:["Just breathe. The world can wait.","Hear it creeping back? I’ve got more quiet."]
  };
  function revealResult(record) {
    if(granted)return showBill(record);
    granted=wish;blessings=1;
    refillReady=false;palmStart=separated=0;
    state="granted";room.dataset.phase=state;
    wishEffects.sound(wish, "purchase");
    result.querySelector(".verdict").textContent = "Congratulations! Your wish came true.";
    const titleNode = result.querySelector("h1");
    titleNode.textContent = title();
    offerRefill();
    result.querySelector(".takeaway").textContent = handModel ?
      "Open your hands, then join them once more. The factory does the rest." : "One free refill starts the whole factory.";
    result.hidden = false;
    titleNode.focus({ preventScroll:true });
  }
  // The rush of the granted wish fades after 2.65 s into the shopkeeper's offer.
  function offerRefill() {
    const meaning=result.querySelector(".meaning");
    const [rush,offer]=invitations[wish];
    const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
    meaning.textContent=still?offer:rush;
    result.classList.toggle("faded",still);
    if(!still)offerTimer=setTimeout(()=>{
      if(state!=="granted")return;
      result.classList.add("faded");
      meaning.textContent=offer;
    },2650);
  }
  function pause() {
    if (!state || state === "lesson") return;
    cancelPress();
    stopCamera();wishEffects.silence();
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  window.addEventListener("pagehide", pause);
  window.addEventListener("blur", cancelPress);
  function enter(id) {
    wish = id;
    palmStart=separated=0;
    tookRefill = false;
    room.querySelector(".temple-bar span").textContent = title();
    state = "arriving";
    room.dataset.phase = state;
    room.querySelector(".prayer-controls").hidden = false;
    stage.disabled = true;
    result.hidden = true;
    tell("");
    wishSpray.place(room);
    ritual.enter(id);
  }
  function arrived() {
    wishEffects.cue("begin");
    state = "idle";
    room.dataset.phase = state;
    stage.disabled = false;
    room.focus({preventScroll:true});
    if (handModel && stream) frame = requestAnimationFrame(loop);
    if(preview){
      granted=wish;tookRefill=true;
      state="casting";room.dataset.phase=state;stage.disabled=true;
      ritual.grant(true,revealResult,true);
    }else cueTimer = setInterval(promptHands, 10000);
  }
  function exit() {
    clearTimeout(offerTimer);
    const outcome = state==="receipt"?"lesson":state;
    if(preview){granted=null;preview=false;}
    stopCues();cancelPress();stopCamera();stopFactory();
    if(state==="production")wishEffects.silence();
    ritual.exit();
    reflection.hide();
    result.hidden = true;
    state = null;
    delete room.dataset.phase;
    wish = null;
    wishSpray.place(document.querySelector(".boutique"));
    return outcome;
  }
  return {prepare, enter, arrived, exit, reset() {granted=null;blessings=0;}, canLeave() {
    return state === "idle" || state === "granted" || state === "lesson" || state==="production" || state==="receipt";
  }};
})();

// ==============================================================================================
// 11. The shop: bottles, dialogue, menu and the opening
// ==============================================================================================

// Each vial sits in a different spot of its 1080px export; frame it with the same 132 × 184 window.
const wishes = [
  { id: "beauty", name: "Beauty", art: "POTION1.png", center: 540, top: 430,
    pitch: "That rare photo you like on the very first take.",
    cost: "Funny how a mirror can turn into a shopping list, isn’t it?",
    tease: "A little light, just here on your cheek…",
    sample: "There’s that glow. How does it feel to put the mirror down?",
    question: "Did you see something you liked, or start looking for flaws?",
    reactions: ["I liked what I saw", "I looked for flaws"],
    keep: "Hold on to that first look. You get to decide what you love about it.",
    alternative: "Mirrors can be loud. Would you like a quiet minute with PEACE?",
    next: "peace", line: "What do you notice when you give yourself a kinder look?" },
  { id: "love", name: "Love", art: "potion2.png", center: 555, top: 434,
    pitch: "That little leap when their name lights up your screen.",
    cost: "I can bottle the butterflies. Listening takes a little longer.",
    tease: "Oh, there go the butterflies…",
    sample: "Feel that flutter? Give it a moment to settle.",
    question: "Did it feel like being close, or waiting for a reply?",
    reactions: ["I felt close", "Still waiting"],
    keep: "Keep that warmth. You deserve it even on the days your phone stays quiet.",
    alternative: "Waiting can be tiring. How about a seat with friends in BELONG?",
    next: "belong", line: "What makes you feel loved when the screen goes dark?" },
  { id: "body", name: "Body", art: "potion3.png", center: 500, top: 451,
    pitch: "The freedom to dance without checking who’s looking.",
    cost: "The ads keep changing the steps. You get to pick the music.",
    tease: "Go on, give those shoulders a little room…",
    sample: "How does it feel to move just for yourself?",
    question: "Was it easier to move, or did you still feel watched?",
    reactions: ["I felt free", "I felt watched"],
    keep: "That little bit of freedom belongs to you. Take it off the dance floor, too.",
    alternative: "We can leave the dance floor. Would a quiet moment with PEACE help?",
    next: "peace", line: "How would you move if nobody were watching?" },
  { id: "happy", name: "Happy", art: "potion4.png", center: 459, top: 545,
    pitch: "The giggles you get when you’re meant to be serious.",
    cost: "The fizz fades quickly. That’s usually when I’m told to offer a refill.",
    tease: "Here comes the fizz…",
    sample: "There it is. Even a tiny laugh counts.",
    question: "Did that lift your mood, or was it a bit too much sparkle?",
    reactions: ["It lifted me", "Too much fizz"],
    keep: "A good moment still counts, even when it’s short. No refill required.",
    alternative: "You don’t have to smile for me. Would you like to try PEACE?",
    next: "peace", line: "What made you smile before anyone asked you to?" },
  { id: "belong", name: "Belong", art: "potion5.png", center: 520, top: 557,
    pitch: "Someone waves you over. They’ve saved you a seat.",
    cost: "I’d read the fine print before laughing at every joke at the table.",
    tease: "Pull up a chair. There’s room for you…",
    sample: "You’re at the table. Can you say what you really think?",
    question: "Could you be yourself there, or were you trying to fit in?",
    reactions: ["I could be myself", "I tried to fit in"],
    keep: "I’m glad there was room for you. You can disagree and still belong.",
    alternative: "A whole table can be a lot. Shall we try a moment for two with LOVE?",
    next: "love", line: "What parts of yourself would you bring to the table?" },
  { id: "fame", name: "Fame", art: "potion6.png", center: 540, top: 512,
    pitch: "The room goes quiet. Everyone wants to hear you.",
    cost: "Applause is our bestseller. Remembering your story is harder to package.",
    tease: "The spotlight’s yours…",
    sample: "There’s the applause. Whose voice can you hear in the crowd?",
    question: "Did you feel heard, or just watched?",
    reactions: ["I felt heard", "Just watched"],
    keep: "I’d love to hear what you had to say, even after the applause stops.",
    alternative: "Let’s step out of the spotlight. How about one familiar face with LOVE?",
    next: "love", line: "Who would you want to hear you after the crowd leaves?" },
  { id: "peace", name: "Peace", art: "potion7.png", center: 555, top: 543,
    pitch: "A minute when nobody needs anything from you.",
    cost: "Between us, you’re allowed to take that minute for free.",
    tease: "Take your time. The shop can wait…",
    sample: "A little quiet. You can stay here for a breath.",
    question: "Was the quiet comforting, or would you like some company?",
    reactions: ["It felt peaceful", "I’d like company"],
    keep: "I’ll keep the counter quiet. You can take as much time as you need.",
    alternative: "Quiet isn’t always what we need. Would you like company with BELONG?",
    next: "belong", line: "What could you set down for a moment?" }
];

const $ = selector => document.querySelector(selector);
const scene = $(".boutique");
const speech = $("#speech-text");
const purchase = $("#purchase");
const experience = $("#experience");
// Only street coordinates travel back; the link always stays on this IDNA site.
const street = new URL("../../landing/index.html", document.baseURI);
const params = new URLSearchParams(location.search);
const streetX = Number(params.get("streetX"));
const streetCamera = Number(params.get("streetCamera"));
if (params.get("streetX")?.trim() && Number.isFinite(streetX)) {
  street.hash = new URLSearchParams({
    x: String(Math.max(65, Math.min(5986, streetX))),
    camera: String(Number.isFinite(streetCamera) ? Math.max(0, Math.min(4131, streetCamera)) : 0)
  }).toString();
}
for (const link of scene.querySelectorAll(".street-link")) link.href = street.href;

const search = $("#search-field");
const searchToggle = $("#search-toggle");
const panels = [...document.querySelectorAll(".top-controls button[aria-expanded]")];
const sampleTime = 1200;
const minimumHold = 210; // Ignore accidental taps. Releasing a brief hold still selects the sample.
scene.style.setProperty("--sample-time", sampleTime + "ms");
let hover = null;
let pressed = null;
let selected = null;
let locked = false;
const replies = $("#replies");
const showFullText = $("#show-full-text");
const keyOf = wish => wish.id;
const titleOf = wish => wish.name.toUpperCase();
let conversation;
let suggested = null;
let previousSample = null;

function print(text, tag = "strong", style = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = style;
  return el;
}

// Each message keeps its own text and cursor, so a preview can interrupt a question safely.
let activeMessage;
let typingFrame;

function messageFor(lines, pace) {
  const nodes = [];
  const letters = [];
  let at = 0;
  for (const line of lines) {
    if (nodes.length) at += 95;
    const row = document.createElement("span");
    row.append(line);
    nodes.push(row);
    at = queueLetters(row, letters, at, pace);
  }
  return { nodes, letters, index: 0, elapsed: 0 };
}

// Empty each text node of a row and queue its letters with typing times.
function queueLetters(row, letters, at, pace) {
  const text = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  while (text.nextNode()) {
    const node = text.currentNode;
    for (const char of node.data) {
      letters.push({ node, row, char, at });
      at += pace + (/[!?…\.]/.test(char) ? 85 : char === "," ? 45 : 0);
    }
    node.data = "";
  }
  return at;
}

function typeNext(now, instant = false) {
  const message = activeMessage;
  message.elapsed = now - message.started;
  writeDueLetters(message, instant);
  if (message.index < message.letters.length) {
    typingFrame = requestAnimationFrame(typeNext);
    return;
  }
  typingFrame = 0;
  finishMessage(message, instant);
}

// Append every letter whose time has come, moving the cursor between rows.
function writeDueLetters(message, instant) {
  while (message.index < message.letters.length) {
    const { node, row, char, at } = message.letters[message.index];
    if (!instant && !motionPreference.matches && at > message.elapsed) break;
    if (row !== message.cursor) {
      message.cursor?.removeAttribute("data-writing");
      row.setAttribute("data-writing", "");
      message.cursor = row;
    }
    node.appendData(char);
    message.index++;
  }
}

// The message is complete: stop the voice and show any replies.
function finishMessage(message, instant) {
  wishEffects.voice(false);
  const moveFocus = document.activeElement === showFullText;
  showFullText.hidden = true;
  message.cursor?.removeAttribute("data-writing");
  speech.setAttribute("aria-busy", "false");
  if (message !== conversation) return;
  replies.classList.toggle("instant", instant);
  replies.hidden = false;
  if (moveFocus) replies.firstElementChild?.focus({ preventScroll: true });
}

// Covers the bubble only while typing, so this click never counts as a reply.
function finishTyping() {
  if (!typingFrame) return;
  cancelAnimationFrame(typingFrame);
  typeNext(performance.now(), true);
}
showFullText.addEventListener("click", finishTyping);

function showMessage(message) {
  if (activeMessage === message) return;
  cancelAnimationFrame(typingFrame);
  activeMessage = message;
  replies.hidden = true;
  showFullText.hidden = motionPreference.matches || message.index === message.letters.length;
  speech.setAttribute("aria-busy", "true");
  speech.parentElement.toggleAttribute("data-detail", message.nodes.length > 1);
  speech.parentElement.toggleAttribute("data-question", message === conversation);
  speech.replaceChildren(...message.nodes);
  const now = performance.now();
  message.started = now - message.elapsed;
  wishEffects.voice(!pressed && message.index < message.letters.length);
  typeNext(now);
}
// Typing pauses in a hidden tab, so the voice does too.
document.addEventListener("visibilitychange", () => {
  wishEffects.voice(!document.hidden && !!typingFrame && !pressed);
});

function say(...lines) {
  // Keep short-lived hints readable before the hold or purchase ends.
  showMessage(messageFor(lines, pressed || locked ? 10 : 13));
}

function resumeConversation() {
  showMessage(conversation);
}

function ask(lines, options, recommendation = null) {
  suggested?.button.classList.remove("is-suggested");
  suggested = recommendation;
  suggested?.button.classList.add("is-suggested");
  conversation = messageFor(lines, 23);
  replies.hidden = true;
  replies.replaceChildren(...options.map(([label, respond]) => replyButton(label, respond)));
  resumeConversation();
}

function replyButton(label, respond) {
  const answer = print(label, "button", "pill pill-violet");
  answer.type = "button";
  answer.addEventListener("click", event => {
    if (replies.hidden || pressed || locked || scene.inert) return;
    respond();
    // Keep keyboard focus in the conversation.
    if (event.detail === 0 && !answer.isConnected) {
      if (replies.hidden) showFullText.focus({ preventScroll: true });
      else replies.firstElementChild?.focus({ preventScroll: true });
    }
  });
  return answer;
}

const paths = {
  close: {
    question: "Who would you like beside you right now?",
    detail: "I’ve got a table full of friends and a little corner just for two.",
    options: [["One special person", "love"], ["A group of friends", "belong"]]
  },
  confident: {
    question: "Picture yourself walking into a room. What feels different?",
    detail: "Is it the way you see yourself, how you move, or who notices you?",
    options: [["I like my reflection", "beauty"], ["I move freely", "body"], ["I get noticed", "fame"]]
  },
  lighter: {
    question: "Would you like a good laugh or a moment to catch your breath?",
    detail: "I keep the fizzy one up top and the quiet one on the shelf below.",
    options: [["Make me laugh", "happy"], ["A little quiet", "peace"]]
  }
};

function greet(welcome = false) {
  ask([welcome ? "Welcome to WISHIFY, darling. What are you wishing for today?" :
    "Let’s find a wish together. What would feel good right now?",
    selected ? "I’ll keep " + titleOf(selected) + " for you until you try another bottle." :
    "Hold any bottle to try it, or tell me what you’re looking for."], [
    ["Connection", () => narrow(paths.close)],
    ["Confidence", () => narrow(paths.confident)],
    ["A lighter day", () => narrow(paths.lighter)],
    ["How do I play?", explain]
  ]);
}

function narrow(path) {
  ask([path.question, path.detail], [
    ...path.options.map(([label, id]) => [label, () => recommend(id)]),
    ["Something else", greet]
  ]);
}

function recommend(id) {
  const wish = wishes.find(item => item.id === id);
  if (wish.button.disabled) {
    search.value = "";
    filterWishes();
  }
  const row = wishes.indexOf(wish) < 4 ? "top" : "bottom";
  ask(["I’d try " + titleOf(wish) + ". " + wish.pitch,
    "I’ve lit it up on the " + row + " shelf. Hold the bottle to try it."], [
    ["What’s the catch?", () => ask([wish.cost, "Try " + titleOf(wish) + " for as long as you like. You can always change your mind."],
      [["Show me again", () => recommend(id)], ["Another feeling", greet]], wish)],
    ["Another feeling", greet], ["How do I play?", explain]
  ], wish);
}

function explain() {
  ask(["Try before you pray. Hold a bottle for a second, then let go.",
    "When you’re ready, click to claim your wish at the temple. It’s free."], [
    ["Help me choose", greet], ["Why the trail?", explainTrail],
    ["What happens next?", explainPrayer]
  ]);
}

function explainPrayer() {
  ask(["Inside the temple, hold the golden orb to claim your wish.",
    "Before entering, you can turn on the camera to pray with your hands instead."],
    [["Help me choose", greet], ["How to sample", explain]]);
}

function declineWish() {
  select(null);
  previousSample = null;
  ask(["I’ll put it back on the shelf for you. Thanks for trying it with me.",
    "Feel free to look around. You can leave with just the memory of it."],
    [["Help me choose", greet], ["Why the trail?", explainTrail]]);
}

function explainTrail() {
  ask(["As you explore, a little piece of each bottle starts following you.",
    "You came looking for them. Now they’re following you. Which would you keep?"], [
    ["Help me choose", greet], ["How to play", explain], ["Can I let go?", () => ask([
      "Of course. Open the menu and choose Reset selection to clear your trail.",
      "You can also leave the bottles right where they are. I won’t mind."],
      [["Start fresh", resetSelection], ["Keep looking", greet]])]
  ]);
}

function describe(wish) {
  const first = document.createElement("span");
  first.append(print(titleOf(wish)), "　" + wish.pitch);
  const hint = wish.button.matches(":focus-visible") ? "Hold Space or Enter to try it." : "Hold to try it. Let go whenever you like.";
  say(first, wish.cost, print(hint, "span", "prompt"));
}

function checkIn(wish) {
  const options = [[wish.reactions[0], () => keepWish(wish)], [wish.reactions[1], () => offerAlternative(wish)]];
  if (previousSample) {
    const last = previousSample;
    options.push(["I prefer " + last.name, () => { previousSample = wish; select(last); keepWish(last); }]);
  }
  options.push(["I’m not sure", () => ask(["Take your time. What part of that feeling would you want to keep?",
    "You can try another wish, or leave this one here. There’s no rush."],
    [["Keep " + wish.name, () => keepWish(wish)], ["Help me choose", greet], ["I’ll pass", declineWish]])]);
  ask([wish.question, "I’ve set " + titleOf(wish) + " aside. We can talk, or you can click to claim it."], options);
}

function offerAlternative(wish) {
  ask([wish.alternative, "I’ll keep " + titleOf(wish) + " selected until you try something else."],
    [["Show me", () => recommend(wish.next)], ["Help me choose", greet], ["I’ll pass", declineWish]]);
}

function keepWish(wish) {
  ask([wish.keep, "Ready for " + titleOf(wish) + "? Click to claim, or try another bottle."],
    [["What happens next?", explainPrayer], ["Try another", greet], ["I’ll pass", declineWish]]);
}

function artFor(wish) {
  const frame = document.createElement("span");
  frame.className = "potion-art";
  const art = new Image();
  art.src = "assets/" + wish.art;
  art.alt = "";
  art.draggable = false;
  art.style.translate = (66 - wish.center) / 10.8 + "% " + (2 - wish.top) / 10.8 + "%";
  frame.append(art, print("", "span", "nozzle"));
  return frame;
}

function react(wish, action) {
  if (!wish) {
    delete scene.dataset.react;
    if (!motionPreference.matches) aim(0, 0);
    return;
  }
  scene.dataset.react = action;
  if (motionPreference.matches) return;
  const rect = wish.button.getBoundingClientRect();
  const room = scene.getBoundingClientRect();
  const head = face.getBoundingClientRect();
  aim(clampDirection((rect.left + rect.width / 2 - head.left - head.width / 2) / (room.width * .68)),
    clampDirection((rect.top + rect.height / 2 - head.top - head.height * .74) / (room.height * .27)));
}

function preview(wish, event) {
  if (locked || pressed || wish.button.disabled || scene.inert || hover === wish) return;
  hover?.button.classList.remove("is-hot");
  hover = wish;
  wishSpray.collect(wish, event);
  wish.button.classList.add("is-hot");
  react(wish, "hover");
  describe(wish);
}

function leave(wish) {
  if (pressed || locked || hover !== wish) return;
  hover = null;
  wish.button.classList.remove("is-hot");
  react(null);
  resumeConversation();
}

function select(wish) {
  selected?.button.classList.remove("is-sampled");
  selected?.button.setAttribute("aria-pressed", "false");
  selected = wish;
  wish?.button.classList.add("is-sampled");
  wish?.button.setAttribute("aria-pressed", "true");
  purchase.setAttribute("aria-disabled", String(!wish));
  purchase.textContent = wish ? "Click to claim" : "Purchase";
  purchase.setAttribute("aria-label", wish ? "Click to claim " + titleOf(wish) : "Purchase");
}

function completeSample() {
  if (!pressed || pressed.done) return;
  const { wish } = pressed;
  pressed.done = true;
  wishSpray.sample(wish.id);
  if (selected && selected !== wish) previousSample = selected;
  select(wish);
  wish.button.classList.add("is-full");
  wishEffects.sound(keyOf(wish), "sample");
  say(wish.sample, "Let go when you’re ready. I’ll save " + titleOf(wish) + " for you.");
}

function hold(wish, input) {
  if (pressed || locked || scene.inert || wish.button.disabled) return;
  showPanel(null);
  preview(wish);
  pressed = { wish, input, start: performance.now(), timer: setTimeout(completeSample, sampleTime) };
  wish.button.classList.add("is-holding");
  wishSpray.start(wish.id, () => wishSpray.position(wish.nozzle));
  react(wish, "hold");
  wishEffects.sound(keyOf(wish), "start");
  const typing = print("Keep holding", "span");
  typing.append(print("...", "span", "typing"));
  say(wish.tease, typing);
}

function release(input, cancelled = false) {
  if (!pressed || pressed.input !== input) return;
  wishSpray.stop();
  clearTimeout(pressed.timer);
  if (!cancelled && performance.now() - pressed.start >= minimumHold) completeSample();
  const { wish, done } = pressed;
  pressed = null;
  hover = null;
  wish.button.classList.remove("is-hot", "is-holding", "is-full");
  react(null);
  if (done) checkIn(wish);
  else if (cancelled) resumeConversation();
  else invite(wish);
}

// A short press only previews; suggest holding the bottle instead.
function invite(wish) {
  ask([titleOf(wish) + " caught your eye? " + wish.pitch,
    "Hold the bottle for a second to see it spray, then let go."],
    [["Tell me more", () => recommend(wish.id)], ["Help me choose", greet]], wish);
}

const perfumeButtons = wishes.map((wish, i) => {
  const button = bottleButton(wish, i);
  $(i < 4 ? ".perfume-grid-top" : ".perfume-grid-bottom").append(button);
  bindBottlePointer(button, wish);
  bindBottleKeys(button, wish);
  return button;
});

// Build one bottle: its label, meter, collage and spray nozzle.
function bottleButton(wish, i) {
  const button = document.createElement("button");
  button.className = "perfume";
  button.type = "button";
  button.setAttribute("aria-label", titleOf(wish) + ". " + wish.pitch + " Hold to sample.");
  button.setAttribute("aria-pressed", "false");
  button.style.setProperty("--arrival-index", i);
  wishEffects.paint(button, keyOf(wish));
  const vial = vialFor(wish);
  button.append(wishEffects.collage(keyOf(wish)), vial);
  wish.button = button;
  wish.nozzle = vial.querySelector(".nozzle");
  wishSpray.register(wish, vial.querySelector("img"));
  return button;
}

function vialFor(wish) {
  const vial = print("", "span", "vial");
  const label = print(titleOf(wish), "span", "perfume-label");
  label.append(print("", "span", "meter"));
  vial.append(artFor(wish), label);
  return vial;
}

function bindBottlePointer(button, wish) {
  button.addEventListener("pointerenter", event => {
    if (event.isPrimary && event.pointerType !== "touch") preview(wish, event);
  });
  button.addEventListener("pointerleave", () => leave(wish));
  button.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || pressed || locked) return;
    button.setPointerCapture(event.pointerId);
    hold(wish, event.pointerId);
    wishSpray.follow(event.clientX, event.clientY);
  });
  button.addEventListener("pointerup", event => release(event.pointerId));
  for (const type of ["pointercancel", "lostpointercapture"]) button.addEventListener(type, event => release(event.pointerId, true));
  button.addEventListener("contextmenu", event => event.preventDefault());
}

// Space or Enter holds a bottle from the keyboard; focus previews it.
function bindBottleKeys(button, wish) {
  button.addEventListener("focus", () => { if (button.matches(":focus-visible")) preview(wish); });
  button.addEventListener("blur", () => {
    if (pressed?.wish === wish && typeof pressed.input === "string") release(pressed.input, true);
    leave(wish);
  });
  button.addEventListener("keydown", event => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) hold(wish, event.key);
  });
  button.addEventListener("keyup", event => release(event.key));
}

wishSpray.place(scene);

function cancelHold() {
  wishSpray.hideDesires();
  if (pressed) release(pressed.input, true);
  else if (hover) leave(hover);
}
window.addEventListener("blur", cancelHold);
document.addEventListener("visibilitychange", () => { if (document.hidden) cancelHold(); });

function showPanel(selectedButton) {
  panels.forEach(button => {
    const open = selectedButton === button;
    button.setAttribute("aria-expanded", String(open));
    document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
  });
}

for (const button of panels) {
  button.addEventListener("click", () => {
    if (!locked && !pressed) showPanel(button.getAttribute("aria-expanded") === "true" ? null : button);
  });
}

scene.addEventListener("click", event => {
  if (!event.target.closest(".top-controls, .popover")) showPanel(null);
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || scene.inert || scene.querySelector("dialog[open]")) return;
  if (!experience.hidden) return backToShop();
  if (locked) return;
  const activePanel = panels.find(button => button.getAttribute("aria-expanded") === "true");
  showPanel(null);
  activePanel?.focus();
  cancelHold();
});

function filterWishes() {
  const term = search.value.trim().toLowerCase();
  for (const wish of wishes) wish.button.disabled = !keyOf(wish).includes(term);
  if (wishes.every(wish => wish.button.disabled)) {
    say("I can’t find that one on my shelves.", "Try a few letters, like “lo” for Love, or clear the search to see all seven.");
  } else resumeConversation();
}

searchToggle.addEventListener("click", () => {
  search.hidden = !search.hidden;
  searchToggle.setAttribute("aria-expanded", String(!search.hidden));
  if (search.hidden) {
    search.value = "";
    filterWishes();
  } else search.focus();
});
search.addEventListener("input", filterWishes);
$("#sound").addEventListener("click", event => {
  const enabled = wishEffects.toggleSound();
  event.currentTarget.textContent = enabled ? "Sound on" : "Sound off";
  event.currentTarget.setAttribute("aria-pressed", String(enabled));
});
const info = $("#wish-info");
$("#about").addEventListener("click", () => {
  showPanel(null);
  info.showModal();
  info.querySelector(".info-scroll").scrollTop = 0;
});
$("#close-info").addEventListener("click", () => info.close());
info.addEventListener("click", event => {
  if (event.target !== info) return;
  const rect = info.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) info.close();
});
function resetSelection() {
  desire.reset();
  wishSpray.resetDesires();
  previousSample = null;
  select(null);
  search.value = "";
  filterWishes();
  showPanel(null);
  $("#menu-toggle").focus();
  greet(true);
}
$("#clear").addEventListener("click", resetSelection);
for (const id of ["#browse"]) {
  $(id).addEventListener("click", () => {
    const first = perfumeButtons.find(button => !button.disabled);
    if (!first) return search.focus();
    showPanel(null);
    first.focus();
    preview(wishes[perfumeButtons.indexOf(first)]);
  });
}

purchase.addEventListener("click", () => {
  if (locked || pressed) return;
  if (!selected) return askToChooseFirst();
  const wish = selected;
  locked = true;
  showPanel(null);
  prayer.prepare(wish.id, () => enterTemple(wish), () => {
    locked = false;
    purchase.focus({ preventScroll:true });
  });
});

function askToChooseFirst() {
  ask(["Let’s find a wish you like first. Hold a bottle for a second, then let go.",
    "The Purchase button will light up. It’s part of the game and costs nothing."],
    [["Help me choose", greet], ["How to play", explain]]);
}

function enterTemple(wish,preview=false) {
  wishSpray.hideDesires();
  showPanel(null);
  react(wish, "hold");
  wish.button.classList.add("is-locked");
  wishEffects.sound(keyOf(wish), "purchase");
  wishEffects.cue("transition");
  wishEffects.music(false);
  say("Come on in. Let’s see where " + titleOf(wish) + " takes you.");
  for (const el of scene.querySelectorAll(":scope > .brand, .top-controls, .perfume-grid, .purchase, .popover")) el.inert = true;
  if (!preview) recordPurchase(wish);
  $(".speech").inert = true;
  ritual.transition(() => openTemple(wish), prayer.arrived).catch(error => templeFailed(wish, error));
}

function recordPurchase(wish) {
  try { sessionStorage.setItem("selectedWish", wish.id); } catch { /* Private browsing can disable storage. */ }
  window.dispatchEvent(new CustomEvent("wishify:purchase", { detail: { wish: wish.id } }));
}

function openTemple(wish) {
  wishEffects.paint(experience, wish.id);
  experience.setAttribute("aria-label", titleOf(wish) + " wish ritual");
  experience.hidden = false;
  prayer.enter(wish.id);
}

// The temple art could not load: give the shop back to the visitor.
function templeFailed(wish, error) {
  console.error("Ritual artwork failed to load", error);
  prayer.exit();
  $("#claim-rain").hidden = true;
  experience.hidden = true;
  for (const el of scene.querySelectorAll("[inert]")) el.inert = false;
  wish.button.classList.remove("is-locked");
  locked = false;
  react(null);
  say("I couldn’t open the temple. Please reload to try again.");
}

function newPlayer() {
  prayer.reset();
  try { sessionStorage.removeItem("selectedWish"); } catch {}
  resetSelection();
}
$("#new-player").addEventListener("click", newPlayer);
function backToShop() {
  if (!prayer.canLeave()) return;
  const outcome = prayer.exit();
  wishEffects.music(true);
  if(outcome==="lesson"){wishSpray.resetDesires();desire.reset();}
  experience.hidden = true;
  const previous = selected;
  reopenShop(previous);
  welcomeBack(outcome, previous);
}

function reopenShop(previous) {
  previous.button.classList.remove("is-locked");
  for (const el of scene.querySelectorAll("[inert]")) el.inert = false;
  locked = false;
  react(null);
  select(null);
  search.value = "";
  filterWishes();
  $("#menu-toggle").focus({ preventScroll: true });
  previousSample = null;
}

// What the shopkeeper says depends on how the ritual ended.
function welcomeBack(outcome, previous) {
  if (outcome === "granted") {
    ask(["Want more???", "You got " + titleOf(previous) + ". I could open another bottle for you…"], [
      ["One more wish", greet], ["I have enough", enough], ["New player", newPlayer]
    ]);
  } else if (outcome === "lesson") {
    ask(["Did you notice how quickly I offered you more?",
      "A wish can tell you what you need. You get to decide whether to buy anything."],
      [["I have enough", enough], ["New player", newPlayer]]);
  } else {
    ask(["Back so soon? I kept your place.", "You can try " + titleOf(previous) + " again or choose a different wish."],
      [["Show me " + previous.name, () => recommend(previous.id)], ["Help me choose", greet]]);
  }
}
function enough() {
  ask(["Then we’re done here, darling. You can leave the rest on the shelf.",
    "Your worth was never in a bottle."], [["New player", newPlayer]]);
}
$("#return").addEventListener("click", backToShop);
$("#continue").addEventListener("click", backToShop);

const mascot = document.querySelector(".mascot");
const face = document.querySelector(".mascot-head");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");

// Two identical runs meet at the loop boundary. Read the message only once.
const ribbon = $(".manifesto");
const track = ribbon.firstElementChild;
const repeat = track.firstElementChild.cloneNode(true);
repeat.setAttribute("aria-hidden", "true");
track.append(repeat);

const rightRibbon = ribbon.cloneNode(true);
rightRibbon.classList.add("manifesto-right");
rightRibbon.setAttribute("aria-hidden", "true");
ribbon.after(rightRibbon);

let targetX = 0;
let targetY = 0;
let gazeX = 0;
let gazeY = 0;
let frame = 0;

function clampDirection(value) {
  return Math.max(-1, Math.min(1, value));
}

function renderGaze() {
  const scale = scene.clientWidth / 974;
  for (const [part, travelX, travelY, turn] of [["head", 9, 5, 3.4], ["body", 3.2, 2, 1.2]]) {
    mascot.style.setProperty(`--${part}-x`, `${gazeX * travelX * scale}px`);
    mascot.style.setProperty(`--${part}-y`, `${gazeY * travelY * scale}px`);
    mascot.style.setProperty(`--${part}-turn`, `${gazeX * turn}deg`);
  }
  // Clamp diagonal as well as straight movement (SVG units).
  const reach = Math.max(1, Math.hypot(gazeX, gazeY));
  mascot.style.setProperty("--iris-x", (5.8 * gazeX / reach) + "px");
  mascot.style.setProperty("--iris-y", (2.35 * gazeY / reach) + "px");
}

function animateGaze() {
  gazeX += (targetX - gazeX) * .14;
  gazeY += (targetY - gazeY) * .14;
  if (Math.abs(targetX - gazeX) + Math.abs(targetY - gazeY) > .003) {
    frame = requestAnimationFrame(animateGaze);
  } else {
    gazeX = targetX;
    gazeY = targetY;
    frame = 0;
  }
  renderGaze();
}

function aim(x, y) {
  targetX = x;
  targetY = y;
  if (!frame) frame = requestAnimationFrame(animateGaze);
}

scene.addEventListener("pointermove", (event) => {
  if (event.isPrimary && !locked && !scene.inert) wishSpray.follow(event.clientX, event.clientY);
  if (hover || pressed || locked || event.pointerType === "touch" || motionPreference.matches) return;
  const room = scene.getBoundingClientRect();
  const head = face.getBoundingClientRect();
  const x = (event.clientX - head.left - head.width / 2) / (room.width * .47);
  const y = (event.clientY - head.top - head.height * .65) / (room.height * .55);
  aim(clampDirection(x), clampDirection(y));
}, { passive: true });

scene.addEventListener("pointerleave", event => {
  if (event.pointerType !== "touch") wishSpray.hideDesires();
  if (!pressed && !locked && !motionPreference.matches) aim(0, 0);
});

motionPreference.addEventListener("change", ({ matches }) => {
  if (!matches) return;
  finishTyping();
  cancelAnimationFrame(frame);
  targetX = targetY = gazeX = gazeY = frame = 0;
  renderGaze();
});

function prepareEntrance() {
  const entrance = document.getElementById("shop-entrance");
  if (getComputedStyle(entrance).display === "none") {
    delete document.documentElement.dataset.intro;
    greet(true);
    return;
  }
  const intro = { entrance, listening: new AbortController() };
  scene.inert = true;
  listenForSkip(intro);
  const begin = () => startIntro(intro);
  if (document.readyState === "complete") begin();
  else window.addEventListener("load", begin, { once: true, signal: intro.listening.signal });
}

// A click, Esc or a switch to reduced motion skips the opening.
function listenForSkip(intro) {
  const finish = () => finishIntro(intro);
  const { signal } = intro.listening;
  intro.entrance.addEventListener("click", finish, { signal });
  document.addEventListener("keydown", event => { if (event.key === "Escape") finish(); }, { signal });
  motionPreference.addEventListener("change", ({ matches }) => { if (matches) finish(); }, { signal });
}

// Clouds part and the bottles pop in; the intro ends with the last bottle.
function startIntro(intro) {
  document.documentElement.dataset.intro = "playing";
  wishEffects.intro();
  const finalBottle = perfumeButtons.at(-1);
  const animation = finalBottle.getAnimations().find(({ animationName }) => animationName === "perfume-pop");
  if (animation) animation.finished.then(() => finishIntro(intro), () => finishIntro(intro));
  else finishIntro(intro);
}

function finishIntro(intro) {
  if (intro.listening.signal.aborted) return;
  const returnFocus = intro.entrance.contains(document.activeElement);
  intro.listening.abort();
  delete document.documentElement.dataset.intro;
  scene.inert = false;
  greet(true);
  if (returnFocus) document.getElementById("menu-toggle").focus({ preventScroll: true });
}

if(location.hash==="#test-overload"||new URLSearchParams(location.search).get("test")==="overload"){
  // A direct rehearsal link. No stored selection or purchase event.
  delete document.documentElement.dataset.intro;
  greet(true);
  const sample=wishes.find(w=>w.id==="love");
  select(sample);locked=true;
  prayer.prepare(sample.id,()=>enterTemple(sample,true),()=>{
    locked=false;select(null);$("#menu-toggle").focus({preventScroll:true});
  },true);
} else prepareEntrance();

// ==============================================================================================
// 12. Interface sounds for every button
// ==============================================================================================

// Interface sounds: a hover tink, a press bubble, confirm bells and open/close sparkles.
(() => {
  const fx = wishEffects;
  const pressable = "button, a.pill, a.street-link";
  const hoverable = ".pill, .icon-button, #close-info, #close-entry, .portrait-print, .reconsider, .finish-street, .skip-intro";
  const ownSound = ".perfume, .dream-stage, #show-full-text, #sound";
  const confirms = "#allow-camera, #orb-only, #double, #extend-play, #break-loop, .save-print";
  const opens = "#about, .portrait-print";
  const closes = "#close-info, #close-entry, #close-print";
  const toggles = "#menu-toggle, #search-toggle";
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");

  const unavailable = el => el.disabled || el.getAttribute("aria-disabled") === "true" || !!el.closest("[inert]");

  function onHover(event) {
    if (event.pointerType !== "mouse" || !mouse.matches) return;
    const el = event.target.closest?.(hoverable);
    if (!el || el.contains(event.relatedTarget) || el.matches(ownSound) || unavailable(el)) return;
    fx.ui("hover");
  }

  // Runs after each button's own handler, so panel state is already updated.
  function onClick(event) {
    const el = event.target.closest?.(pressable);
    if (!el || el.matches(ownSound)) return;
    if (el.id === "purchase") return fx.ui(document.querySelector("#entry")?.open ? "open" : "click");
    if (el.id === "close-info") return; // the guide's close event below covers it
    if (!unavailable(el)) fx.ui(pressSound(el));
  }

  function pressSound(el) {
    if (el.matches(closes)) return "close";
    if (el.matches(opens)) return "open";
    if (el.matches(toggles)) return el.getAttribute("aria-expanded") === "true" ? "open" : "close";
    return el.matches(confirms) ? "confirm" : "click";
  }

  document.addEventListener("pointerover", onHover);
  document.addEventListener("click", onClick);
  // Esc, the close button and a click outside all close the guide.
  document.querySelector("#wish-info")?.addEventListener("close", () => fx.ui("close"));
  // Leaving the claim panel with Esc goes back to the shop.
  document.querySelector("#entry")?.addEventListener("cancel", () => fx.ui("close"));
  document.querySelector("#portrait-view")?.addEventListener("cancel", () => fx.ui("close"));
})();
