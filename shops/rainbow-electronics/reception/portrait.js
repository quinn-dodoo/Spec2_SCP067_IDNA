'use strict';

// The eyes remain photographic. The monochrome prints tear and blink independently of the jacket.
function startPortrait(signal, infoPanel) {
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
    // Hold the lower edge within a few pixels of the resting moustache.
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
    if (document.hidden || infoPanel.open || document.body.dataset.scene !== 'reception') return;
    if (reducedMotion.matches) drawPortrait(0, false);
    else animation = requestAnimationFrame(playReception);
  }

  // A missing photo can drop out of the deck without disabling the TV or Info panel.
  Promise.all(crops.map(crop => printEye(crop).catch(() => null))).then(prints => {
    blink = prints.pop();
    deck.push(...prints.filter(Boolean));
    deck.sort((a, b) => hashCell(+a.name, session) - hashCell(+b.name, session));
    syncReception();
  });
  reducedMotion.addEventListener('change', syncReception);
  document.addEventListener('visibilitychange', syncReception);
  syncReception();

  return syncReception;
}
