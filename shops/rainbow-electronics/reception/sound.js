'use strict';

// Local media elements work both on the team site and in a file:// preview.
const shopSound = (() => {
  const menu = document.getElementById('menu');
  const info = document.getElementById('project-info');
  const control = document.getElementById('sound-switch');
  const tv = document.getElementById('television');
  const ui = {
    hover: .065, click: .155, confirm: .094, 'panel-open': .076,
    'panel-close': .087, 'sound-on': .122, 'sound-off': .119
  };
  const effects = {
    'fine-tune': .071, 'tube-on': .094, 'tube-off': .085,
    hairline: .119, 'signal-tear': .069
  };
  const cues = new Map();
  const fades = new WeakMap();
  const music = loop('after-hours');
  const voice = loop('counter-voice');
  let enabled = true;
  let speaking = false;
  let previous = document.body.dataset.scene;
  let ripple;

  function loop(name) {
    const clip = new Audio('sounds/' + name + '.wav');
    clip.volume = 0;
    clip.loop = true;
    return clip;
  }

  function prepare(name, path, level) {
    const clip = new Audio('sounds/' + path + '.wav');
    cues.set(name, { clips: [clip], last: -Infinity, level });
  }
  for (const [name, level] of Object.entries(ui)) prepare(name, 'ui/ui-' + name, level);
  for (const [name, level] of Object.entries(effects)) prepare(name, name, level);

  function ready() {
    return !document.hidden && (navigator.userActivation?.hasBeenActive ?? true);
  }

  // Start each ramp at the current gain, including when another fade is interrupted.
  function fade(clip, target, duration) {
    cancelAnimationFrame(fades.get(clip));
    const start = performance.now();
    const from = clip.volume;
    function step(now) {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      clip.volume = from + (target - from) * (.5 - .5 * Math.cos(Math.PI * t));
      if (t < 1) fades.set(clip, requestAnimationFrame(step));
      else if (!target) clip.pause();
    }
    fades.set(clip, requestAnimationFrame(step));
  }

  // Let tails ring over the next strike. Bound the number of overlapping sounds.
  function cue(name, spacing = 90) {
    if (!ready() || (!enabled && name !== 'sound-off')) return;
    const bank = cues.get(name);
    const now = performance.now();
    if (now - bank.last < spacing) return;
    const { clips, level } = bank;
    if (clips.every(c => !c.paused) && clips.length < 3) clips.push(clips[0].cloneNode());
    const clip = clips.find(c => c.paused);
    if (!clip) return;
    bank.last = now;
    cancelAnimationFrame(fades.get(clip));
    clip.volume = level / Math.sqrt(1 + clips.filter(c => !c.paused).length);
    clip.currentTime = 0;
    clip.play().catch(() => {});
  }

  function settle(name, ms) {
    for (const clip of cues.get(name).clips) {
      if (!clip.paused) fade(clip, 0, ms);
    }
  }

  function mixLoops() {
    if (!ready() || !enabled) return;
    const desk = document.body.dataset.scene === 'reception';
    const panel = info.open || menu.matches(':popover-open');
    const talk = desk && speaking && !panel;
    const starting = music.paused;
    if (starting) music.play().catch(() => {});
    fade(music, talk || panel ? .026 : desk ? .053 : .042, starting ? 1100 : 360);
    if (talk && voice.paused) voice.play().catch(() => {});
    if (!voice.paused) fade(voice, talk ? .048 : 0, talk ? 125 : 95);
  }

  function quiet(immediate) {
    clearTimeout(ripple);
    const silence = clip => {
      if (!immediate) return fade(clip, 0, 85);
      cancelAnimationFrame(fades.get(clip));
      clip.pause();
      clip.volume = 0;
    };
    silence(voice);
    silence(music);
    for (const { clips } of cues.values()) clips.forEach(silence);
  }

  function setSpeaking(active) {
    speaking = active;
    mixLoops();
  }

  control.addEventListener('click', () => {
    enabled = !enabled;
    control.setAttribute('aria-pressed', String(enabled));
    control.textContent = enabled ? 'Sound on' : 'Sound off';
    if (enabled) mixLoops();
    else quiet(false);
    cue(enabled ? 'sound-on' : 'sound-off', 0);
  });

  // Opening a panel also sends scenechange. Only power the set on a real crossing.
  stage.addEventListener('scenechange', () => {
    const scene = document.body.dataset.scene;
    if (previous === 'reception' && scene !== 'reception') {
      settle('fine-tune', 110);
      cue('tube-on');
    } else if (previous !== 'reception' && scene === 'reception') {
      clearTimeout(ripple);
      for (const name of ['hairline', 'signal-tear', 'tube-on']) settle(name, 140);
      cue('tube-off');
    }
    previous = scene;
    mixLoops();
  });

  // One crack per accepted purchase. A cluster of rapid taps shares a digital tail.
  stage.addEventListener('attachment', () => {
    if (!enabled || !ready()) return;
    cue('hairline', 55);
    clearTimeout(ripple);
    ripple = setTimeout(() => {
      if (document.body.dataset.scene === 'artwork' && !stage.inert) cue('signal-tear', 400);
    }, 138);
  });

  function tune() {
    if (!tv.inert && document.body.dataset.scene === 'reception') cue('fine-tune', 1200);
  }
  tv.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') tune(); });
  tv.addEventListener('focus', () => { if (tv.matches(':focus-visible')) tune(); });
  document.addEventListener('visibilitychange', () => document.hidden ? quiet(true) : mixLoops());
  function unlock() {
    if (music.paused || (speaking && voice.paused)) mixLoops();
  }
  for (const event of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(event, unlock);

  document.addEventListener('pointerover', event => {
    const button = event.target.closest('button, .sign');
    if (!button || event.pointerType !== 'mouse' || button.contains(event.relatedTarget)) return;
    if (!button.matches('#television, #sound-switch, :disabled, [aria-disabled="true"], [inert] *')) cue('hover', 110);
  });

  // Native close events cover Escape and clicks outside a panel too.
  let menuAction = false;
  menu.addEventListener('click', event => {
    menuAction = !!event.target.closest('#replay, .watch, .to-reception');
  });
  menu.addEventListener('toggle', event => {
    if (event.newState === 'open') cue('panel-open');
    else if (!menuAction && !info.open) cue('panel-close');
    menuAction = false;
  });
  info.addEventListener('close', () => cue('panel-close'));
  document.querySelector('.toolbar-info').addEventListener('click', () => cue('panel-open'));
  document.addEventListener('click', event => {
    const button = event.target.closest('button, .sign, #spoken-line');
    if (!button) return;
    if (button.matches('#choose-products, .sign')) cue('confirm');
    if (button.matches('#replay, #spoken-line')) cue('click');
    if (button.matches('#replies button') && document.body.dataset.scene === 'reception') cue('click');
  });
  return { setSpeaking };
})();
