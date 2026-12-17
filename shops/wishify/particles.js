"use strict";

// A single, transparent 1404 × 790 layer follows the reception's aspect ratio.
// All coordinates below are in artwork units, independent of display scale.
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

  // Vector masks traced on a 270 × 380 view of the user's own full-size PNGs.
  // Keep the original photographic collage, including its tint and grain.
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
    function prepare() {
      if (!image.naturalWidth) return;
      const parts = fragments[wish.id].map(([x, y, w, h, path]) => {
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
        pen.strokeStyle = "#fff9";
        pen.lineWidth = 1.5;
        pen.stroke(mask);
        return cut;
      });
      bank.set(wish.id, parts);
    }
    if (image.complete) prepare();
    else image.addEventListener("load", prepare, { once: true });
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
    const reception = mode === "spray";
    const strong = mode === "prayer";
    const count = reduced.matches ? Math.min(2, quantity) : quantity;
    for (let i = 0; i < count; i++) {
      const phase = random(0, tau);
      const angle = reception ? random(-.82, .81) : phase;
      const speed = reception ? random(3.05, 7.6) : strong ? random(4.2, 12.8) : random(2.5, 4);
      const kind = Math.random();
      const photo = assets && kind < .52 ? choose(assets) : null;
      const size = photo ? random(23, 56) : kind < .82 ? random(30, 60) : random(9, 32);
      const group = Math.floor(random(0, 3));
      const side = reception ? 1 : Math.sign(Math.cos(angle));
      particles.push({
        x: origin.x, y: origin.y, ox: origin.x, oy: origin.y, side,
        vx: speed * Math.cos(angle), vy: speed * Math.sin(angle) + (reception && origin.y < 190 ? 1.35 : -.85),
        age: 0, life: reduced.matches ? 24 : random(66, 126),
        phase, group, reception, behavior: theme.behavior, mode, photo,
        motif: !photo && kind < .82 ? choose(theme.pieces) : null,
        points: theme.behavior === "burst" ? 8 : choose([4, 5, 6]),
        angle: random(-.55, .55), spin: random(-.024, .024),
        color: choose(palette), size: size * (strong ? 1.34 : mode === "trail" ? .61 : 1)
      });
    }
    particles.splice(0, Math.max(0, particles.length - capacity));
    wake();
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

  function step(p, dt, time) {
    p.age += dt;
    const t = p.age * .064 + p.phase;
    const dx = p.x - p.ox, dy = p.y - p.oy;
    const offset = p.reception && p.oy < 190 ? 82 : 0;
    let drag = 1;
    switch (p.behavior) {
      case "orbit": {
        // Curl towards a moving elliptical orbit after leaving the nozzle.
        const radius = p.reception ? 58 + p.group * 30 : 136 + p.group * 54;
        const a = p.phase + p.age * .046;
        const cx = p.reception ? 175 + p.age * 1.5 : 0;
        p.vx += (cx + Math.cos(a) * radius - dx) * .0031 * dt;
        p.vy += (offset + Math.sin(a) * radius * .71 - dy) * .0035 * dt;
        drag = .94;
        p.angle += .034 * dt;
        break;
      }
      case "attraction":
        p.vx += ((p.reception ? 266 : 0) - dx) * (p.reception ? .00089 : .00042) * dt;
        p.vy += (offset + Math.cos(t) * 44 - dy) * (p.reception ? .00145 : .00059) * dt;
        drag = p.reception ? .986 : .994;
        break;
      case "stretch":
        p.vy += Math.cos(t) * .17 * dt;
        p.vx += Math.sin(t) * .045 * dt;
        break;
      case "bounce": {
        const floor = (p.reception ? 529 : 590) - p.size * .38;
        p.vy += .184 * dt;
        if (p.y > floor && p.vy > 0) { p.y = floor; p.vy *= -.84; }
        break;
      }
      case "cluster": {
        const angle = p.group * tau / 3;
        const x = (p.reception ? 200 : 0) + Math.cos(angle) * (p.reception ? 102 : 256) + Math.cos(p.phase) * 36;
        const y = Math.sin(angle) * (p.reception ? 78 : 170) + Math.sin(p.phase) * 34;
        p.vx += (x - dx) * .0023 * dt;
        p.vy += (y - dy) * .0023 * dt;
        drag = .956;
        break;
      }
      case "burst":
        p.vx += p.side * .087 * dt;
        p.vy += Math.sin(t) * .175 * dt;
        p.angle += .031 * dt;
        break;
      case "flow": {
        const a = (noise(p.x * .004, p.y * .006 + time * .00033) - .5) * 5.25;
        const mix = 1 - .97 ** dt;
        p.vx += (Math.cos(a) * p.side * 2.4 - p.vx) * mix;
        p.vy += (Math.sin(a) * 2.25 - p.vy) * mix;
        break;
      }
    }
    p.vx *= drag ** dt;
    p.vy *= drag ** dt;
    const step = reduced.matches ? .37 * dt : dt;
    p.x += p.vx * step;
    p.y += p.vy * step;
    p.angle += p.spin * step;
  }

  function vector(p, size) {
    const radius = size * .5;
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    fill.addColorStop(0, "#fff");
    fill.addColorStop(.83, p.color);
    fill.addColorStop(1, "#fff");
    ctx.fillStyle = fill;
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = .8;
    ctx.beginPath();
    if (p.behavior === "flow" || p.behavior === "attraction") {
      ctx.ellipse(0, 0, radius * .82, radius, 0, 0, tau);
    } else if (p.behavior === "bounce" && p.group !== 1) {
      ctx.roundRect(-radius * .28, -radius, radius * .56, size, 1.5);
    } else {
      for (let i = 0; i < p.points * 2; i++) {
        const a = i * Math.PI / p.points;
        const r = i % 2 ? radius * (.17 + .05 * p.group) : radius;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();
  }

  function draw(p) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.age / 4, (p.life - p.age) / 33);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    let size = p.size * Math.min(1, .22 + p.age * .065);
    if (p.behavior === "stretch") {
      const warp = Math.sin(p.age * .12 + p.phase);
      ctx.scale(1 + warp * .55, 1 - warp * .25);
    }
    if (p.behavior === "bounce") size *= 1 + Math.sin(p.age * .15) * .2;
    if (p.behavior === "burst") size *= 1 + p.age * .008;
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

  // Desire follows you. Keep one piece per discovery, in discovery order.
  // These use the same photograph masks, motif sheet and clock as the spray.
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
  // Use the very same clipped cutout (including the lips for LOVE) after
  // leaving the counter. Hover discoveries and actual samples stay distinct.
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
    const { tile, photo, size } = keepsakes[wish.id];
    const piece = document.createElement("span");
    piece.dataset.desire = wish.id;
    piece.style.width = size * 100 / W + "cqw";
    const cutout = bank.get(wish.id)?.[photo];
    if (cutout) {
      piece.append(cutout);
    } else {
      const vector = document.createElement("i");
      wishEffects.setMotif(vector, tile);
      piece.append(vector);
    }
    const box = room.getBoundingClientRect();
    const x = (cx - box.x) * W / box.width;
    const y = (cy - box.y) * H / box.height;
    collected.set(wish.id, { piece, x, y, cx: x, cy: y, age: 0, size });
    orbit.append(piece);
    wake();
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
    for (const item of collected.values()) {
      // Later pieces lag farther behind when moving and settle into a loose
      // ring when the pointer stops, leaving its centre open for picking.
      const ease = still ? 1 : 1 - (.75 + i * .024) ** dt;
      item.cx += (centerX - item.cx) * ease;
      item.cy += (centerY - item.cy) * ease;
      const a = -2.25 + i * tau / count + phase;
      const distance = radius + (still ? 0 : Math.sin(phase * 5 + i * 2) * 6);
      const slide = still ? 1 : 1 - .81 ** dt;
      item.x += (item.cx + Math.cos(a) * distance - item.x) * slide;
      item.y += (item.cy + Math.sin(a) * distance - item.y) * slide;
      item.age += dt;
      const appear = still ? 1 : Math.min(1, item.age / 22);
      const scale = .12 + .88 * (1 - (1 - appear) ** 3) + Math.sin(appear * Math.PI) * .21;
      const lift = Math.sin(appear * Math.PI) * 36;
      const turn = Math.sin(a * 2 + i) * 13;
      const x = item.x * 100 / item.size;
      const y = (item.y - lift) * 100 / item.size;
      item.piece.style.transform = "translate3d(" + x + "%," + y + "%,0) rotate(" + turn + "deg) scale(" + scale + ")";
      i++;
    }
    return !still;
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
    if (stream && time >= stream.next) {
      const interval = reduced.matches ? 240 : 60;
      const batches = Math.min(2, 1 + Math.floor((time - stream.next) / interval));
      stream.next = Math.max(time, stream.next + batches * interval);
      emit(stream.name, stream.point(), batches * (stream.mode === "prayer" ? 3 : 2), stream.mode);
    }
    const following = moveDesires(dt);
    if (particles.length) ctx.clearRect(0, 0, W, H);
    let kept = 0;
    for (const p of particles) {
      step(p, dt, time);
      if (p.age >= p.life || p.x < -100 || p.x > W + 100 || p.y < -100 || p.y > H + 100) continue;
      draw(p);
      particles[kept++] = p;
    }
    particles.length = kept;
    frame = stream || kept || following ? requestAnimationFrame(tick) : 0;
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
