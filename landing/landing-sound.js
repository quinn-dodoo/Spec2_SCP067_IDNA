// IDNA street sound: the background loop and the shared interface sounds.
// Written with AI assistance (Claude); reviewed and edited by Tran Thanh Tam.
// The interface sounds are the same files the shops use, so every page sounds alike.
"use strict";
window.IDNASound = (() => {
  const base = new URL("sounds/", document.currentScript?.src || location.href);
  const version = "street-2";
  // Gains match WISHIFY, so moving between the street and a shop keeps the same level.
  const ui = {
    hover: ["ui/ui-hover.wav", .065],
    click: ["ui/ui-click.wav", .155],
    confirm: ["ui/ui-confirm.wav", .094],
    open: ["ui/ui-panel-open.wav", .076],
    close: ["ui/ui-panel-close.wav", .087],
    on: ["ui/ui-sound-on.wav", .122],
    off: ["ui/ui-sound-off.wav", .119]
  };
  // The street loop is quieter on disk than the shop music, so it plays a little higher.
  const music = { file: "music/idna-street-loop.mp3", level: .1, start: 0, end: 27.151375 };
  const cache = new Map();
  let audio = null, master = null, musicGain = null, musicSource = null;
  // Music and sound effects switch separately; the browser remembers both.
  let musicOn = readSetting("idna-music"), effectsOn = readSetting("idna-effects");
  let started = false, lastHover = 0, quietClose = 0;

  function readSetting(key) {
    try { return localStorage.getItem(key) !== "off"; } catch { return true; }
  }
  function saveSetting(key, on) {
    try { localStorage.setItem(key, on ? "on" : "off"); } catch { /* storage may be blocked */ }
  }
  function context() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    if (!audio) {
      audio = new Context();
      master = audio.createGain();
      master.connect(audio.destination);
    }
    if (audio.state === "suspended" && !document.hidden) audio.resume().catch(() => {});
    return audio;
  }
  function load(path) {
    const ctx = context();
    if (!ctx) return Promise.resolve(null);
    if (!cache.has(path)) {
      cache.set(path, fetch(new URL(path + "?v=" + version, base))
        .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(data => new Promise((done, fail) => ctx.decodeAudioData(data, done, fail)))
        .catch(() => null));
    }
    return cache.get(path);
  }

  function play(name) {
    const [file, gain] = ui[name] || [];
    if (!file || (!effectsOn && name !== "off")) return;
    load(file).then(buffer => {
      if (!buffer) return;
      const source = audio.createBufferSource(), level = audio.createGain();
      source.buffer = buffer;
      level.gain.value = gain;
      source.connect(level).connect(master);
      source.start();
    });
  }

  function startMusic() {
    if (!musicOn || musicSource) return;
    load(music.file).then(buffer => {
      if (!buffer || !musicOn || musicSource) return;
      const source = audio.createBufferSource(), gain = audio.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = music.start;
      source.loopEnd = Math.min(music.end, buffer.duration);
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(music.level, audio.currentTime, .35);
      source.connect(gain).connect(master);
      source.start(0, music.start);
      musicSource = source; musicGain = gain;
    });
  }
  function stopMusic(fade = .3) {
    if (!musicSource) return;
    const source = musicSource;
    musicGain.gain.setTargetAtTime(0, audio.currentTime, fade / 4);
    setTimeout(() => source.stop(), fade * 1000 + 50);
    musicSource = musicGain = null;
  }

  // Browsers allow sound only after the first press, so the loop starts there.
  function firstGesture() {
    if (started) return;
    started = true;
    context();
    Object.values(ui).forEach(([file]) => load(file));
    startMusic();
  }
  function setMusic(on) {
    musicOn = on;
    saveSetting("idna-music", on);
    play("click");
    if (on) startMusic(); else stopMusic();
  }
  function setEffects(on) {
    effectsOn = on;
    saveSetting("idna-effects", on);
    play(on ? "on" : "off");
  }

  function hover(e) {
    if (e.pointerType !== "mouse") return;
    const button = e.target.closest("button:not(:disabled)");
    if (!button || button.contains(e.relatedTarget)) return;
    const now = performance.now();
    if (now - lastHover < 70) return;
    lastHover = now;
    play("hover");
  }
  function press(e) {
    const target = e.target.closest("button, input");
    if (!target || target.disabled) return;
    if (target.matches(".panel-done")) { quietClose = performance.now(); play("confirm"); }
    else if (target.matches("#less-motion")) play("click");
    else if (target.matches("#music-setting")) setMusic(!musicOn);
    else if (target.matches("#effects-setting")) setEffects(!effectsOn);
    else return;
    showSettings();
  }
  // The settings menu sounds like a panel: a sparkle up when it opens, down when it closes.
  function watchMenu() {
    const menu = document.getElementById("settings-menu");
    if (!menu) return;
    new MutationObserver(() => play(menu.hidden ? "close" : "open"))
      .observe(menu, { attributes: true, attributeFilter: ["hidden"] });
  }
  function showSettings() {
    for (const [id, on] of [["music-setting", musicOn], ["effects-setting", effectsOn]]) {
      const button = document.getElementById(id);
      if (!button) continue;
      button.setAttribute("aria-pressed", String(on));
      button.querySelector(".setting-state").textContent = on ? "On" : "Off";
    }
  }
  function watchDialogs() {
    for (const dialog of document.querySelectorAll("dialog")) {
      new MutationObserver(() => { if (dialog.open) play("open"); })
        .observe(dialog, { attributes: true, attributeFilter: ["open"] });
      dialog.addEventListener("close", () => {
        if (performance.now() - quietClose > 400) play("close");
      });
    }
  }
  function watchMovement() {
    for (const id of ["move-left", "move-right"]) {
      document.getElementById(id)?.addEventListener("pointerdown", e => {
        if (e.button === 0) play("click");
      });
    }
  }
  function watchVisibility() {
    document.addEventListener("visibilitychange", () => {
      if (!audio) return;
      if (document.hidden) audio.suspend().catch(() => {});
      else audio.resume().catch(() => {});
    });
  }

  // Called by the street before it opens a shop: a confirm chime, then the music fades.
  function leave(go) {
    if (!audio) return go();
    play("confirm");
    stopMusic(.2);
    setTimeout(go, 220);
  }

  addEventListener("pointerdown", firstGesture, { capture: true });
  addEventListener("keydown", firstGesture, { capture: true });
  document.addEventListener("pointerover", hover);
  document.addEventListener("click", press);
  document.addEventListener("DOMContentLoaded", () => {
    watchDialogs(); watchMenu(); watchMovement(); watchVisibility(); showSettings();
  });
  return { play, leave, setMusic, setEffects, get music() { return musicOn; }, get effects() { return effectsOn; } };
})();
