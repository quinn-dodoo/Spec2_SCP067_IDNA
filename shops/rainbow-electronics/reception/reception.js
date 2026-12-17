'use strict';

(() => {
  const lobby = document.getElementById('reception');
  const tv = document.getElementById('television');
  const signal = installSignal(tv, reducedMotion);
  const welcomeBack = shopDialogue(tv, reducedMotion);
  const receipt = document.getElementById('project-info');
  const outside = document.getElementById('outside');
  const portrait = document.getElementById('portrait');
  const ctx = portrait.getContext('2d');
  const session = Math.floor(Math.random() * 0x100000000);

  // Pexels ID and the crop in that original JPEG. The final exposure is a blink.
  const crops = [
    [24403535, 65, 45, 393, 228], [32039798, 21, 148, 454, 295],
    [9929043, 46, 42, 446, 268], [1651332, 48, 57, 439, 263],
    [11700451, 63, 34, 352, 199], [5595566, 70, 58, 333, 191],
    [3881485, 0, 174, 436, 267], [4823600, 43, 224, 363, 252],
    [9882541, 40, 11, 398, 371], [6200395, 45, 125, 476, 389],
    [28491940, 0, 116, 540, 450], [16786435, 0, 99, 540, 463],
    [6186364, 172, 78, 278, 176]
  ];

  async function printEye([id, x, y, width, height]) {
    const photo = new Image();
    photo.src = eyePhotos[id];
    await photo.decode();
    const print = productImages.analyze(photo, { x, y, width, height }, String(id));
    if (print) ditherEye(print.image);
    return print;
  }

  // Build the outer contour from staggered prints, from crown through jaw.
  // The last pair sit in front at eye level. One occasionally blinks.
  const chin = [292, 266, 134, 65];
  const anchors = [
    [292, 32, 139, 78], [236, 61, 109, 78], [383, 53, 98, 79],
    [212, 92, 85, 86], [427, 106, 89, 75],
    [210, 157, 98, 74], [414, 151, 93, 91],
    [242, 211, 107, 71], [368, 214, 100, 81], chin,
    [312, 185, 89, 77], [285, 75, 131, 76],
    [234, 137, 117, 76], [347, 124, 144, 93]
  ];

  // Vary the overlaps each visit without letting the chin drift off the neck.
  const mirror = grainAt(71, session) < .5;
  const layout = anchors.map(([x, y, w, h], order) => {
    const offset = n => grainAt(order * 4 + n, session) - .5;
    const width = w + offset(0) * 27, height = h + offset(1) * 14;
    const cx = x + w / 2 + offset(2) * 18;
    const top = Math.min(339 - height, Math.max(30, y + offset(3) * 17));
    return [(mirror ? 720 - cx : cx) - width / 2, top, width, height];
  });

  function trackingBox([left, top, width, height], order) {
    const seed = hashCell(order, session);
    const edgeX = left + width / 2, edgeY = top + height / 2;
    const bounds = {
      left, top, right: left + width, bottom: top + height, broad: true, angle: 0,
      edgeX, edgeY, outwardX: (edgeX - 360) / 116, outwardY: (grainAt(22, seed) - .5) * .7
    };
    return { bounds, seed, order, jaw: anchors[order] === chin, at: -1000, main: order === layout.length - 1 };
  }

  const boxes = layout.map(trackingBox);
  const deck = [];
  let blink;
  let animation;
  const ascii = document.createElement('canvas');
  ascii.width = 720;
  ascii.height = 360;
  const type = ascii.getContext('2d');
  type.font = 'bold 10px Consolas, monospace';
  let previousTick = -1;

  function underprint(tick) {
    if (previousTick === tick) return;
    previousTick = tick;
    type.fillStyle = '#141414';
    type.fillRect(0, 0, 720, 360);
    for (let y = 10; y < 360; y += 10) for (let x = 143; x < 580; x += 7) {
      const key = hashCell(y * 720 + x, tick + session);
      const tone = key % ink.length;
      const glyphs = glyphPalettes[0][tone];
      const shade = 48 + 200 * tone / (ink.length - 1);
      type.fillStyle = 'rgb(' + shade + ',' + shade + ',' + shade + ')';
      type.fillText(glyphs[(key >>> 8) % glyphs.length], x, y);
    }
  }

  function exposure(box, time) {
    if (box.main && blink && time % 4230 > 4110) return blink;
    const interval = (box.main ? 3990 : 1270) + grainAt(12, box.seed) * 1850;
    const cut = Math.floor((time + box.seed % 1100) / interval);
    return deck[(box.order * 7 + cut) % deck.length];
  }

  // A dropped exposure reveals type only within that moving rectangle.
  function printType(x, y, w, h, time) {
    underprint(Math.floor(time / 117));
    ctx.drawImage(ascii, x, y, w, h, x, y, w, h);
  }

  function paintExposure(box, time, animate) {
    box.product = exposure(box, time);
    const frame = glitchWindow(box.bounds, box, time, animate);
    // Hold the lower edge within a few pixels of the stationary moustache.
    if (box.jaw) {
      const shift = clamp(frame.y + frame.height, 330, 341) - frame.y - frame.height;
      frame.y += shift;
      frame.edgeY += shift;
    }
    if (!box.main && frame.flicker && grainAt(frame.step + 50, box.seed) < .18) {
      return printType(frame.x, frame.y, frame.width, frame.height, time);
    }
    const { width, height } = frame.image;
    frame.crease = { x: width / 2, y: height / 2 };
    frame.turn = 0;
    frame.zoom = Math.max(frame.width / width, frame.height / height) *
      (1.02 + .07 * grainAt(frame.step, box.seed));
    drawScanWindow(ctx, frame);
  }

  // Displace only the photographic pixels so the tears stay monochrome.
  function tearEdges(time) {
    const tick = Math.floor(time / 95);
    for (let i = 0; i < 4; i++) {
      const key = hashCell(i, tick + session);
      const y = 50 + grainAt(11, key) * 239;
      const height = 2 + grainAt(25, key) ** 2 * 9;
      const offset = (grainAt(9, key) - .5) * 48;
      ctx.drawImage(portrait, 0, y * 2, 1440, height * 2, offset, y, 720, height);
    }
  }

  function drawPortrait(time, animate) {
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 720, 360);
    if (deck.length) for (const box of boxes) paintExposure(box, time, animate);
    else for (const rect of layout) printType(...rect, time);
    if (animate) tearEdges(time);
  }

  let lastFrame = -Infinity;
  function playReception(time) {
    if (time - lastFrame > 40) {
      drawPortrait(time, true);
      lastFrame = time;
    }
    signal(time);
    animation = requestAnimationFrame(playReception);
  }

  function syncReception() {
    cancelAnimationFrame(animation);
    if (document.hidden || outside.open || receipt.open || document.body.dataset.scene !== 'reception') return;
    if (reducedMotion.matches) drawPortrait(0, false);
    else animation = requestAnimationFrame(playReception);
  }

  // A missing photo can drop out of the deck without disabling the TV or receipt.
  Promise.all(crops.map(crop => printEye(crop).catch(() => null))).then(prints => {
    blink = prints.pop();
    deck.push(...prints.filter(Boolean));
    deck.sort((a, b) => hashCell(+a.name, session) - hashCell(+b.name, session));
    syncReception();
  });
  reducedMotion.addEventListener('change', syncReception);
  document.addEventListener('visibilitychange', syncReception);
  syncReception();

  const info = lobby.querySelector('.toolbar-info');
  info.addEventListener('click', () => {
    receipt.showModal();
    info.setAttribute('aria-expanded', 'true');
    receipt.querySelector('.project-content').scrollTop = 0;
    syncReception();
  });
  // Keep the current artwork and basket when leaving and re-entering the shop.
  lobby.querySelector('.exit').addEventListener('click', () => {
    dismissTrays();
    outside.showModal();
    syncReception();
  });
  outside.addEventListener('close', syncReception);
  receipt.addEventListener('click', event => {
    if (event.target === receipt) receipt.close();
  });
  receipt.addEventListener('close', () => {
    info.setAttribute('aria-expanded', 'false');
    info.focus({ preventScroll: true });
    syncReception();
  });

  // A small contact sheet mirrors the current arm. Replaced slots reuse their thumbnails.
  const sheet = document.getElementById('contact-sheet');
  const total = document.getElementById('item-count');
  const note = document.getElementById('purchase-note');
  const thumbnails = new Map();
  stage.addEventListener('attachment', ({ detail: { slot, product } }) => {
    const tile = thumbnails.get(slot) || document.createElement('canvas');
    tile.width = tile.height = 115;
    tile.setAttribute('aria-label', product.name);
    const { width, height } = product.image;
    const side = Math.min(width, height);
    tile.getContext('2d').drawImage(product.image, (width-side)/2, (height-side)/2, side, side, 0, 0, 115, 115);
    thumbnails.set(slot, tile);
    sheet.prepend(tile);
    total.hidden = false;
    total.textContent = thumbnails.size;
    note.textContent = thumbnails.size + (thumbnails.size === 1 ? ' fragment on the arm.' : ' fragments on the arm.');
  });

  function dismissTrays() {
    for (const tray of lobby.querySelectorAll('.tray:popover-open')) tray.hidePopover();
  }
  for (const button of lobby.querySelectorAll('.watch')) {
    button.addEventListener('click', () => {
      dismissTrays();
      tv.click();
    });
  }

  let zoom = [];
  function setScene(scene) {
    document.body.dataset.scene = scene;
    lobby.inert = scene !== 'reception';
    stage.inert = scene !== 'artwork';
    stage.dispatchEvent(new Event('scenechange'));
    syncReception();
  }

  function finish(scene) {
    if (scene === 'reception' && document.body.dataset.scene === 'artwork') welcomeBack(thumbnails.size);
    setScene(scene);
    for (const effect of zoom) effect.cancel();
    zoom = [];
    const focus = scene === 'artwork' ? stage : tv;
    focus.focus({ preventScroll: true });
  }

  function zoomThroughGlass() {
    const glass = tv.getBoundingClientRect();
    const dx = glass.left + glass.width / 2 - innerWidth / 2;
    const dy = glass.top + glass.height / 2 - innerHeight / 2;
    const scale = Math.min(glass.width / innerWidth, glass.height / innerHeight);
    const timing = { duration: 950, easing: 'cubic-bezier(.62,0,.25,1)', fill: 'both' };
    // Both layers track the same point, so the live canvas expands out of the tube.
    const small = 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')';
    const large = 'translate(' + -dx / scale + 'px,' + -dy / scale + 'px) scale(' + 1 / scale + ')';
    zoom = [
      lobby.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: large }], timing),
      stage.animate([
        { transform: small, opacity: 0, borderRadius: '16%' },
        { opacity: 1, offset: .44 },
        { transform: 'translate(0,0) scale(1)', opacity: 1, borderRadius: '0%' }
      ], timing)
    ];
    zoom[1].onfinish = () => {
      if (document.body.dataset.scene === 'zoom') finish('artwork');
    };
  }

  function enter() {
    if (document.body.dataset.scene !== 'reception') return;
    dismissTrays();
    if (receipt.open) receipt.close();
    if (reducedMotion.matches || !stage.animate) return finish('artwork');
    setScene('zoom');
    zoomThroughGlass();
  }

  // Back and Escape return to the desk. Re-entering resumes the same artwork.
  if (location.hash === '#artwork') history.replaceState(null, '', location.href.split('#')[0]);
  tv.addEventListener('click', () => {
    // Embedded previews may restrict history changes. Escape still works there.
    try { history.pushState({ artwork: true }, '', '#artwork'); }
    catch (error) { if (error.name !== 'SecurityError') throw error; }
    enter();
  });
  window.addEventListener('popstate', () => {
    if (history.state?.artwork) enter();
    else if (document.body.dataset.scene !== 'reception') finish('reception');
  });
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.repeat || document.body.dataset.scene === 'reception') return;
    if (history.state?.artwork) history.back();
    else finish('reception');
  });
})();
