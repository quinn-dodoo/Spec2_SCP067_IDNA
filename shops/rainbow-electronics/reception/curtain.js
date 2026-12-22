'use strict';

// Paint one pixel per bead. The hills, cloud banks and pines are colours
// in the strings, so they part with the curtain when a visitor brushes it.
function mountainView(columns, rows) {
  const map = document.createElement('canvas');
  map.width = columns;
  map.height = rows;
  const pen = map.getContext('2d');
  const tall = rows > columns;
  pen.scale(columns / 600, rows / 240);

  function wash(top, bottom, from, to) {
    const gradient = pen.createLinearGradient(0, from, 0, to);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    return gradient;
  }

  function fill(colour, shape) {
    pen.fillStyle = colour;
    pen.fill(new Path2D(shape));
  }

  function hill(colour, path) {
    fill(colour, path + 'V242H-2Z');
  }

  // Curled tops and long, low tails echo the clouds on Chinese textiles.
  function cloud(x, y, scale, colour) {
    pen.save();
    pen.translate(x, y);
    pen.scale(scale, Math.abs(scale) * (tall ? .56 : 1));
    fill(colour, 'M-66 5Q-52 1-29 1C-26-7-18-9-11-6C-8-24 22-25 24-8Q39-11 44 0L77 4L36 7H-43Z');
    fill(colour, 'M-41 13Q-23 8 15 12Q-11 17-41 13Z');
    pen.restore();
  }

  // The crown has three flat tufts above a bent, windswept trunk.
  function pine(x, y, s) {
    pen.save();
    pen.translate(x, y);
    pen.scale(s, Math.abs(s) * (tall ? .55 : 1));
    fill('#2236ba', 'M-4 3Q7-13-4-23L-18-30L-15-33L-3-28L6-40L9-38L2-24L19-29L20-25L5-18Q10-8 3 3Z');
    fill('#2236ba', 'M-13-37Q-9-47 0-46Q10-56 19-46Q28-46 33-39Q16-34-13-37M-32-28Q-27-40-18-35Q-10-38-5-30Q-14-26-32-28M10-23Q14-31 23-30Q32-35 39-26Q24-21 10-23');
    pen.restore();
  }

  pen.fillStyle = wash('#86d346', '#f4fa9b', 0, 100);
  pen.fillRect(0, 0, 600, 240);
  cloud(93, 32, .84, '#fbffdb');
  cloud(335, 33, -.74, '#fbffdb');
  cloud(573, 51, .78, '#fbffdb');

  // Distant jade peaks fade into a valley of mist.
  hill(wash('#72cf79', '#c5f795', 40, 123),
    'M-2 70L12 63L26 46L47 33L67 55L78 51L87 61L101 69L124 57L148 60L185 33L204 48L219 53L246 36L262 48L274 48L307 76L346 55L358 38L368 31L391 54L411 67L425 62L461 83L490 65L510 42L522 36L549 69L571 75L602 53');
  hill(wash('#26ac92', '#a2efae', 50, 156),
    'M-2 52L11 64L19 87L44 96L64 84L89 91L132 64L164 76L173 70L194 89L210 97L233 85Q253 75 265 52L273 45L282 47L290 62L299 66L311 92L327 103L352 85L364 84L388 61L416 87L427 84L448 99L485 110L507 87L519 81L530 62L543 58L558 89L572 97L602 82');
  cloud(255, 95, .92, '#d9ffbf');
  cloud(11, 103, -.86, '#edffcd');
  cloud(512, 90, 1.15, '#d9ffbf');

  // Steeper crags with staggered shoulders and a second layer of cloud.
  hill(wash('#148fa5', '#79e1c4', 82, 187),
    'M-2 104L23 116L37 110L51 89L68 79L88 103L92 120L109 132L128 117L147 81L172 100L188 95L220 127L239 110L256 101L270 114L279 115L294 135L303 132L324 105L332 86L343 78L355 91L367 124L399 137L430 124L480 140L507 113L537 129L563 117L578 100L592 70L602 64');
  cloud(310, 137, -1.02, '#bcf9cb');
  cloud(572, 142, .96, '#bcf9cb');
  cloud(72, 151, 1.1, '#bcf9cb');

  hill(wash('#1769c9', '#37b9b3', 128, 219),
    'M-2 126L10 134L23 154L40 174L62 162L84 140L100 139L113 126L142 150L180 174L199 166L227 138L246 135L265 150L277 156L283 164L303 169L318 160L327 163L354 142L368 162L381 151L393 137L407 149L446 176L495 147L529 176L568 150L585 151L602 132');
  hill(wash('#2843c5', '#0f50d1', 155, 240),
    'M-2 166L12 173L20 183L29 186L45 205L102 218L195 194L225 177L241 180L263 202L274 208L291 203L305 185L322 180L338 165L351 153L373 166L409 208L501 215L547 195L562 184L572 185L584 165L602 155');
  pine(16, 181, .95);
  pine(320, 184, -.75);
  pine(582, 171, -.91);
  return map;
}

// Stamp the holes and reflections just once, at layout time.
function threadTexture(columns, rows, unit) {
  const cloth = document.createElement('canvas');
  cloth.width = columns * unit;
  cloth.height = rows * unit;
  const pen = cloth.getContext('2d');
  pen.imageSmoothingEnabled = false;
  pen.drawImage(mountainView(columns, rows), 0, 0, cloth.width, cloth.height);

  const tile = document.createElement('canvas');
  tile.width = tile.height = unit;
  const bead = tile.getContext('2d');
  bead.scale(unit, unit);
  bead.fillStyle = 'white';
  bead.fillRect(.42, 0, .16, 1);
  bead.beginPath();
  bead.arc(.5, .5, .427, 0, Math.PI * 2);
  bead.fill();
  pen.globalCompositeOperation = 'destination-in';
  pen.fillStyle = pen.createPattern(tile, 'repeat');
  pen.fillRect(0, 0, cloth.width, cloth.height);

  bead.clearRect(0, 0, 1, 1);
  bead.fillStyle = 'rgba(39,34,175,.42)';
  bead.fillRect(.43, 0, .14, .085);
  bead.fillRect(.43, .915, .14, .085);
  bead.fillStyle = 'rgba(255,255,255,.68)';
  bead.beginPath();
  bead.arc(.35, .34, .10, 0, Math.PI * 2);
  bead.fill();
  pen.globalCompositeOperation = 'source-over';
  pen.fillStyle = pen.createPattern(tile, 'repeat');
  pen.fillRect(0, 0, cloth.width, cloth.height);
  return cloth;
}

(() => {
  const wall = document.querySelector('.wall');
  const canvas = document.getElementById('beads');
  const ctx = canvas.getContext('2d');
  const pointer = { x: 0, y: 0, active: false };
  let cloth, strings, unit, frame, previous, area;

  function layout() {
    cancelAnimationFrame(frame);
    frame = 0;
    pointer.active = false;
    area = wall.getBoundingClientRect();
    if (!area.width || !area.height) {
      strings = cloth = null;
      return;
    }
    const columns = area.width < area.height ? 96 : 188;
    unit = Math.max(6, Math.round(area.width / columns * Math.min(1.5, devicePixelRatio)));
    canvas.width = columns * unit;
    canvas.height = Math.ceil(canvas.width * area.height / area.width);
    cloth = threadTexture(columns, Math.ceil(canvas.height / unit), unit);
    strings = Array.from({ length: columns }, () => ({ shift: 0, speed: 0, bend: 0 }));
    ctx.drawImage(cloth, 0, 0);
  }

  // Distances are in bead widths. Keep the response independent of screen size.
  function target(index) {
    const dx = index + .5 - pointer.x;
    if (!pointer.active || Math.abs(dx) >= 12) return 0;
    return (dx < 0 ? -1 : 1) * (1 - Math.abs(dx) / 12) * 4.9;
  }

  function swing(s, pull, dt) {
    const stiffness = pull ? 240 : 76;
    s.speed += ((pull - s.shift) * stiffness - s.speed * (pull ? 21 : 8)) * dt;
    s.shift += s.speed * dt;
    if (pull) s.bend += (pointer.y - s.bend) * Math.min(1, 23 * dt);
    if (pull && Math.abs(s.bend - pointer.y) > .08) return true;
    if (Math.abs(s.shift - pull) + Math.abs(s.speed) > .025) return true;
    s.shift = pull;
    s.speed = 0;
    return false;
  }

  // The upper length rotates from the rail. Below the contact point the
  // remaining beads hang straight down, rising slightly as the string swings.
  function hang(x, s) {
    const length = Math.min(cloth.height, Math.max(6, Math.round(s.bend)) * unit);
    const dx = s.shift * unit;
    const dy = Math.sqrt(length * length - dx * dx);
    ctx.setTransform(dy / length, -dx / length, dx / length, dy / length, x + unit / 2, 0);
    ctx.drawImage(cloth, x, 0, unit, length, -unit / 2, 0, unit, length);
    ctx.resetTransform();
    const tail = cloth.height - length;
    if (tail) ctx.drawImage(cloth, x, length, unit, tail, x + dx, dy, unit, tail);
  }

  // Copy resting runs as one strip, even during a fast sweep across the room.
  function draw(first, last) {
    const left = Math.max(0, first - 7), right = Math.min(strings.length, last + 8);
    ctx.clearRect(left * unit, 0, (right - left) * unit, canvas.height);
    for (let i = left; i < right;) {
      if (strings[i].shift) {
        hang(i * unit, strings[i]);
        i++;
        continue;
      }
      const x = i * unit;
      while (i < right && !strings[i].shift) i++;
      const w = i * unit - x;
      ctx.drawImage(cloth, x, 0, w, canvas.height, x, 0, w, canvas.height);
    }
  }

  function tick(now) {
    const dt = Math.max(0, Math.min(.033, (now - previous) / 1000));
    previous = now;
    let moving = false, first = strings.length, last = -1;
    for (let i = 0; i < strings.length; i++) {
      const s = strings[i], pull = target(i);
      if (!s.shift && !s.speed && !pull) continue;
      first = Math.min(first, i);
      last = i;
      if (swing(s, pull, dt)) moving = true;
    }
    if (last >= first) draw(first, last);
    frame = moving ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame || !strings) return;
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function release() {
    if (!pointer.active) return;
    pointer.active = false;
    wake();
  }

  function touch(event) {
    if (!strings || reducedMotion.matches || document.body.dataset.scene !== 'reception') return;
    const x = event.clientX - area.left, y = event.clientY - area.top;
    if (x < 0 || x > area.width || y < 0 || y > area.height || event.target.closest('button, dialog, .tray')) return release();
    pointer.x = x / area.width * strings.length;
    pointer.y = y / area.width * strings.length;
    if (!pointer.active) for (const s of strings) s.bend = pointer.y;
    pointer.active = true;
    wake();
  }

  new ResizeObserver(layout).observe(wall);
  document.addEventListener('pointermove', touch);
  document.addEventListener('pointerdown', touch);
  document.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') release(); });
  document.addEventListener('pointercancel', release);
  document.documentElement.addEventListener('pointerleave', release);
  window.addEventListener('blur', release);
  reducedMotion.addEventListener('change', layout);
  stage.addEventListener('scenechange', release);
})();
