(() => {
  'use strict';
  const cfg = window.IDNA_STREET,
    $ = (id) => document.getElementById(id),
    frame = $('street-frame'),
    world = $('street-world'),
    girl = $('girl'),
    sprite = girl.firstElementChild;
  const keys = new Set(),
    heldPointers = new Map(),
    dialogs = [...document.querySelectorAll('.street-panel')],
    media = matchMedia('(prefers-reduced-motion: reduce)');
  let x = -90,
    v = 0,
    camera = 0,
    facing = 1,
    active = null,
    ready = false,
    intro = true,
    introTime = 0,
    previous = 0,
    time = 0,
    navigating = false,
    reduced = media.matches;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n)),
    maxCamera = cfg.width - cfg.viewportWidth;
  const returnParams = new URLSearchParams(location.hash.slice(1));
  const returning = returnParams.has('x') && Number.isFinite(Number(returnParams.get('x')));
  if (returning) {
    x = clamp(Number(returnParams.get('x')), 65, cfg.width - 65);
    camera = clamp(Number(returnParams.get('camera')) || x - 960, 0, maxCamera);
    intro = false;
  }
  function resize() {
    frame.style.transform = `scale(${Math.min(innerWidth / 1920, innerHeight / 1080)})`;
    dialogs
      .filter((d) => d.open)
      .forEach((d) => {
        const r = d.getBoundingClientRect();
        place(d, r.left, r.top);
      });
  }
  function clearInput() {
    keys.clear();
    heldPointers.clear();
    v = 0;
  }
  function paused() {
    return dialogs.some((d) => d.open) || document.hidden;
  }
  function motion(value) {
    reduced = value;
    document.body.classList.toggle('reduced-motion', value);
    setToggle($('less-motion'), value);
  }
  function setToggle(button, on) {
    button.setAttribute('aria-pressed', String(on));
    button.querySelector('.setting-state').textContent = on ? 'On' : 'Off';
  }
  for (const shop of cfg.shops) {
    const el = document.createElement('div');
    el.className = 'storefront';
    el.id = 'shop-' + shop.id;
    el.style.left = shop.x + 'px';
    el.style.width = shop.width + 'px';
    el.style.height = shop.height + 'px';
    const img = new Image();
    img.src = '../edited-media/assets/' + encodeURIComponent(shop.asset);
    img.alt = shop.name + ' — ' + shop.member;
    img.draggable = false;
    el.append(img);
    $('storefronts').append(el);
    shop.element = el;
  }
  function updateShop() {
    const next = intro
      ? null
      : cfg.shops.find((s) => x >= s.x + 60 && x <= s.x + s.width - 60) || null;
    if (next === active) return;
    active?.element.classList.remove('active');
    active = next;
    active?.element.classList.add('active');
    $('enter-shop').disabled = !active;
    $('shop-prompt').textContent = active ? active.name : 'Find a glowing shop';
    $('enter-shop').setAttribute(
      'aria-label',
      active ? 'Enter ' + active.name : 'Find a glowing shop'
    );
    $('street-announcement').textContent = active
      ? active.name + ' is glowing. Press Space to enter.'
      : '';
  }
  function draw() {
    world.style.transform = `translate3d(${-camera}px,0,0)`;
    girl.style.transform = `translate3d(${x - 65}px,0,0)`;
    const speed = Math.min(Math.abs(v) / cfg.maxSpeed, 1),
      bob = reduced ? 0 : Math.sin(time * 13) * speed * 2,
      tilt = reduced ? 0 : (v / cfg.maxSpeed) * 2;
    sprite.style.transform = `translateY(${bob}px) scaleX(${facing}) rotate(${tilt * facing}deg)`;
  }

  function enterStreet(dt) {
    introTime += dt;
    const progress = Math.min(1, introTime / 2.2),
      ease = 1 - Math.pow(1 - progress, 3),
      old = x;
    x = -90 + (cfg.startX + 90) * ease;
    v = dt ? (x - old) / dt : 0;
    if (progress === 1) {
      intro = false;
      v = 0;
    }
  }
  function walkDirection() {
    const left = keys.has('ArrowLeft') || [...heldPointers.values()].includes(-1);
    const right = keys.has('ArrowRight') || [...heldPointers.values()].includes(1);
    return Number(right) - Number(left);
  }
  // AI assisted in calculating acceleration and gradual stopping from elapsed time.
  function moveCharacter(dt) {
    const direction = walkDirection();
    if (direction) {
      v = clamp(v + direction * cfg.acceleration * dt, -cfg.maxSpeed, cfg.maxSpeed);
      facing = direction;
    } else {
      v *= Math.exp(-cfg.friction * dt);
      if (Math.abs(v) < 3) v = 0;
    }
    x += v * dt;
    if (x < 65 || x > cfg.width - 65) {
      x = clamp(x, 65, cfg.width - 65);
      v = 0;
    }
  }
  // AI assisted in easing the camera toward the character within the street boundaries.
  function followCharacter(dt) {
    const target = clamp(x - 960, 0, maxCamera);
    camera += (target - camera) * (1 - Math.exp(-7 * dt));
    if (Math.abs(target - camera) < 0.1) camera = target;
    updateShop();
    draw();
  }
  function advanceStreet(dt) {
    if (!ready || paused() || navigating) return;
    time += dt;
    if (intro) enterStreet(dt);
    else moveCharacter(dt);
    followCharacter(dt);
  }
  function tick(stamp) {
    requestAnimationFrame(tick);
    const interval = 1000 / 30,
      elapsed = stamp - previous;
    if (elapsed < interval) return;
    previous = stamp - (elapsed % interval);
    advanceStreet(Math.min(elapsed / 1000 || 0, 0.04));
  }
  function enter() {
    if (!ready || intro || !active || navigating || paused()) return;
    const shop = active;
    clearInput();
    if (!shop.url) {
      $('preview-title').textContent = shop.name;
      $('preview-member').textContent = shop.member;
      openDialog('shop-preview');
      return;
    }
    const destination = new URL(shop.url, location.href);
    // Return coordinates are understood by Serotonin; other shops can use returnTo.
    const returnURL = new URL('index.html', location.href);
    returnURL.hash = new URLSearchParams({ x: x.toFixed(2), camera: camera.toFixed(2) }).toString();
    destination.searchParams.set('returnTo', returnURL.href);
    destination.searchParams.set('streetX', x.toFixed(2));
    destination.searchParams.set('streetCamera', camera.toFixed(2));
    navigating = true;
    const go = () => location.assign(destination.href);
    window.IDNASound ? window.IDNASound.leave(go) : go();
  }
  function place(dialog, left, top) {
    const r = dialog.getBoundingClientRect();
    dialog.style.left = clamp(left, 8, Math.max(8, innerWidth - r.width - 8)) + 'px';
    dialog.style.top = clamp(top, 8, Math.max(8, innerHeight - r.height - 8)) + 'px';
  }
  function openDialog(id) {
    clearInput();
    const d = $(id);
    dialogs.forEach((other) => {
      if (other.open) other.close();
    });
    d.showModal();
    const r = d.getBoundingClientRect();
    place(d, (innerWidth - r.width) / 2, (innerHeight - r.height) / 2);
    d.tabIndex = -1;
    d.focus({ preventScroll: true });
  }
  document
    .querySelectorAll('[data-dialog]')
    .forEach((b) => (b.onclick = () => openDialog(b.dataset.dialog)));
  for (const d of dialogs) {
    d.querySelectorAll('.panel-close,.panel-done').forEach((b) => (b.onclick = () => d.close()));
    const bar = d.querySelector('.panel-titlebar');
    let drag = null;
    bar.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button')) return;
      const r = d.getBoundingClientRect();
      drag = { id: e.pointerId, x: e.clientX - r.x, y: e.clientY - r.y };
      bar.setPointerCapture(e.pointerId);
      bar.classList.add('dragging');
      e.preventDefault();
    });
    bar.addEventListener('pointermove', (e) => {
      if (drag?.id === e.pointerId) place(d, e.clientX - drag.x, e.clientY - drag.y);
    });
    const release = () => {
      drag = null;
      bar.classList.remove('dragging');
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) =>
      bar.addEventListener(t, release)
    );
    bar.addEventListener('keydown', (e) => {
      if (e.target !== bar || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key))
        return;
      e.preventDefault();
      const r = d.getBoundingClientRect(),
        step = e.shiftKey ? 48 : 16;
      place(
        d,
        r.x + (e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0),
        r.y + (e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0)
      );
    });
    d.addEventListener('close', () => {
      clearInput();
      release();
    });
    d.addEventListener('click', (e) => {
      const r = d.getBoundingClientRect();
      if (
        e.target === d &&
        (e.clientX < r.x || e.clientX > r.right || e.clientY < r.y || e.clientY > r.bottom)
      )
        d.close();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (paused() || !ready || intro) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      frame.focus({ preventScroll: true });
      keys.add(e.key);
    }
    if (e.code === 'Space' && !e.target.closest('button,a,input')) {
      e.preventDefault();
      if (!e.repeat) enter();
    }
  });
  document.addEventListener('keyup', (e) => keys.delete(e.key));
  for (const [id, dir] of [
    ['move-left', -1],
    ['move-right', 1]
  ]) {
    const button = $(id);
    button.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || intro || !ready || paused()) return;
      e.preventDefault();
      frame.focus({ preventScroll: true });
      button.setPointerCapture(e.pointerId);
      heldPointers.set(e.pointerId, dir);
    });
    const stop = (e) => heldPointers.delete(e.pointerId);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) =>
      button.addEventListener(t, stop)
    );
  }
  $('enter-shop').onclick = enter;
  $('less-motion').onclick = () => motion(!reduced);
  media.addEventListener('change', (e) => motion(e.matches));
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', () => {
    clearInput();
    previous = performance.now();
  });
  window.addEventListener('resize', resize);
  window.addEventListener('pageshow', () => {
    navigating = false;
    clearInput();
  });
  motion(reduced);
  resize();
  draw();
  requestAnimationFrame(tick);
  // Progress reflects decoded scene/UI artwork and fonts, not a simulated timer.
  const loadingStarted = performance.now(),
    loading = $('street-loading');
  const assets = [...document.querySelectorAll('#street-frame img')],
    total = assets.length + 1;
  let loaded = 0;
  const report = () => {
    const percent = Math.round((++loaded / total) * 100);
    $('loading-progress').setAttribute('aria-valuenow', String(percent));
    $('loading-fill').style.transform = `scaleX(${percent / 100})`;
  };
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
  Promise.all([
    ...assets.map(async (i) => {
      await i.decode();
      report();
    }),
    document.fonts.ready.then(report)
  ])
    .then(async () => {
      // A brief opening beat keeps cached loads from flashing; returns stay quick.
      await delay((reduced ? 0 : returning ? 250 : 1200) - (performance.now() - loadingStarted));
      loading.classList.add('is-complete');
      await delay(reduced ? 0 : 450);
      loading.hidden = true;
      document.querySelector('.street-header').inert = false;
      document.querySelector('.street-hud').hidden = false;
      if (reduced && !returning) {
        x = cfg.startX;
        intro = false;
      }
      ready = true;
      previous = performance.now();
      draw();
      welcome();
      updateShop();
    })
    .catch(() => {
      loading.classList.add('has-error');
      $('loading-status').textContent = 'The street could not load. Please refresh to try again.';
    });
  // The ☰ button opens a small settings menu; a click outside or Esc closes it.
  const menu = $('settings-menu'),
    menuButton = $('settings-toggle');
  function showMenu(open) {
    menu.hidden = !open;
    menuButton.setAttribute('aria-expanded', String(open));
    if (open) menu.querySelector('button').focus({ preventScroll: true });
  }
  menuButton.onclick = () => showMenu(menu.hidden);
  document.addEventListener('pointerdown', (e) => {
    if (!menu.hidden && !e.target.closest('#settings-menu,#settings-toggle')) showMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      showMenu(false);
      menuButton.focus({ preventScroll: true });
    }
  });
  // First arrival this session: the welcome guide opens once the street has loaded (not when coming back from a shop).
  function welcome() {
    let seen = true;
    try {
      seen = sessionStorage.getItem('idna-welcome') === 'seen';
      sessionStorage.setItem('idna-welcome', 'seen');
    } catch {
      seen = false;
    }
    if (!returning && !seen) openDialog('instructions');
  }
  window.IDNALanding = {
    getState: () => ({
      ready,
      intro,
      x,
      velocity: v,
      camera,
      facing,
      activeShop: active?.id || null,
      paused: paused(),
      reduced,
      worldWidth: cfg.width,
      shops: cfg.shops.map((s) => ({ id: s.id, x: s.x, width: s.width, connected: !!s.url }))
    })
  };
})();
