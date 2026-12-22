/* Student direction: restore TASTE's tongue / hard-cut objects / square pointers.
   AI-assisted: adapt original settings.js, objects.js, assets.js and pointers.js
   to confirmed order snapshots; cache palette-specific halftones, recolour backgrounds and
   manage one background instance per visit. No foreground typography layer. */
window.createSerotoninReceipt = function (model, onDissolve = () => {}) {
  const cfg = SEROTONIN_CONFIG, W = 1920, H = 1080;
  const fmt = new Intl.NumberFormat('vi-VN').format;
  const region = [[.35,.48],[.65,.48],[.62,.78],[.55,.86],[.45,.86],[.35,.78]];
  const pose = { x: 960, y: 530, w: 0, h: 1080 };
  let sketch, ready = false, loaded = false, active = false, paused = false;
  let time = 0, last = 0, run = 0, ledger = [], objects = [], pointers = [], order = [], cursor = 0;
  let images = {}, prints = {}, endpoints = {}, tongue, tonguePrint, photoKeys = new Set(), seed = 1, total = 0, units = 0;
  let rnd, bg, colours, paletteName, moves = 0, seen = new Set(), backgroundInstances = 0;
  const dissolved = new Set(), masks = {};
  let dissolves = [], stillObjects = [];
  const range = (a, b) => a + (b - a) * rnd();
  function shuffle(values) {
    const a = [...values];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function surface(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function nextLine(excluding) {
    for (let tries = 0; tries < order.length; tries++) {
      const s = order[cursor++ % order.length];
      if (!excluding.some(o => o.line.key === s.key)) return s;
    }
    return order[cursor++ % order.length];
  }
  // Original TASTE: 170–320 px, sqrt distribution, 360 px jumps, 100 candidates.
  // Labels reserve vertical space; the central tongue area remains empty of products.
  function locate(o, others) {
    const img = images[o.line.id], edge = 170 + Math.sqrt(rnd()) * 150, ratio = img.width / img.height;
    o.w = ratio >= 1 ? edge : edge * ratio; o.h = ratio >= 1 ? edge / ratio : edge;
    let best, score = -Infinity;
    for (let k = 0; k < 100; k++) {
      const left = rnd() < .5;
      const x = range((left ? 24 : 1280) + Math.max(230, o.w) / 2, (left ? 640 : 1896) - Math.max(230, o.w) / 2);
      const y = range(94 + o.h / 2, 895 - o.h / 2);
      let mark = Number.isFinite(o.x) && Math.hypot(x - o.x, y - o.y) < 360 ? -4 : 0;
      for (const n of others) {
        const a = Math.max(0, (Math.max(230, o.w) + Math.max(230, n.w)) / 2 + 12 - Math.abs(x - n.x));
        const b = Math.max(0, (o.h + n.h) / 2 + 94 - Math.abs(y - n.y));
        mark -= a * b / Math.max(1, Math.min(o.w * o.h, n.w * n.h));
      }
      if (mark > score) { score = mark; best = { x: Math.round(x), y: Math.round(y) }; }
      if (mark === 0) break;
    }
    Object.assign(o, best);
    o.next = time + range(180, 300); o.showAt = time + range(35, 65);
  }
  function anchor() {
    const edge = Math.floor(rnd() * region.length), a = region[edge], b = region[(edge + 1) % region.length];
    const u = Math.sqrt(rnd()) * .82, v = rnd();
    return { x: pose.x + ((1 - u) * .5 + u * ((1 - v) * a[0] + v * b[0]) - .5) * pose.w,
      y: pose.y + ((1 - u) * .67 + u * ((1 - v) * a[1] + v * b[1]) - .5) * pose.h };
  }
  function newPointer(index) {
    return { objectIndex: index, anchor: anchor(), size: range(38, 84), visible: true, showAt: 0, changeAt: time + range(300, 480) };
  }
  function updatePointers() {

    for (const p of pointers) {
      if (p.visible && time >= p.changeAt) { p.visible = false; p.showAt = time + 45; }
      if (!p.visible && time >= p.showAt) {
        const available = objects.map((_, i) => i).filter(i => time >= objects[i].showAt && (objects.length === 1 || i !== p.objectIndex));
        if (!available.length) continue;
        p.objectIndex = available[Math.floor(rnd() * available.length)]; p.anchor = anchor(); p.size = range(38, 84);
        p.visible = rnd() > .12; p.showAt = time + 45; p.changeAt = time + 480 * range(.8, 1.2);
      }
    }

  }
  function update() {
    // Mode, seed and colour treatment stay fixed until a new visit.
    if (model.reduced || paused) return;
    objects.forEach((o, index) => {
      if (time < o.next || dissolves.some(d => d.key === o.line.key)) return;
      o.line = nextLine(objects.filter(n => n !== o)); locate(o, objects.filter(n => n !== o)); moves++;
      for (const p of pointers) if (p.objectIndex === index) { p.visible = false; p.showAt = o.showAt + 45; p.changeAt = p.showAt; }
    });
    updatePointers();
  }
  // True dot-screen halftone: source luminance controls circle area; original
  // transparency masks the print. Cache each ink pair, never recolour per frame.
  function screenPrint(image, paper, ink, edge = 320, pitch = 4) {
    const scale = Math.min(1, edge / Math.max(image.width, image.height));
    const w = Math.round(image.width * scale), h = Math.round(image.height * scale);
    const c = surface(w, h), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(image, 0, 0, w, h);
    const data = x.getImageData(0, 0, w, h).data;
    x.globalCompositeOperation = 'source-in'; x.fillStyle = paper; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-over'; x.fillStyle = ink;
    const half = Math.floor(pitch / 2);
    for (let y = half; y < h; y += pitch) for (let xx = half; xx < w; xx += pitch) {
      const i = (y * w + xx) * 4; if (data[i + 3] < 10) continue;
      const light = (data[i] * .2126 + data[i + 1] * .7152 + data[i + 2] * .0722) / 255;
      x.beginPath(); x.arc(xx, y, pitch * .64 * Math.sqrt(1 - light), 0, Math.PI * 2); x.fill();
    }
    x.globalCompositeOperation = 'destination-in'; x.drawImage(image, 0, 0, w, h);
    x.globalCompositeOperation = 'source-over';
    return c;
  }
  function solidEndpoint(image) {
    const c = surface(80, 80), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(image, 0, 0, 80, 80);
    const d = x.getImageData(0, 0, 80, 80).data; let best = { x: .5, y: .5 }, score = Infinity;
    for (let y = 0; y < 80; y += 2) for (let xx = 0; xx < 80; xx += 2) {
      const i = (y * 80 + xx) * 4, n = (xx / 80 - .5) ** 2 + (y / 80 - .5) ** 2;
      if (d[i + 3] > 200 && Math.min(d[i], d[i + 1], d[i + 2]) < 220 && n < score) { score = n; best = { x: xx / 80, y: y / 80 }; }
    }
    return best;
  }
  function drawObject(c, o, all = false) {
    if (!all && (time < o.showAt || dissolved.has(o.line.key))) return;
    const s = o.line; seen.add(s.key);
    c.drawImage(photoKeys.has(s.key) ? images[s.id] : prints[s.id][paletteName], o.x - o.w / 2, o.y - o.h / 2, o.w, o.h);
  }
  function drawLabel(c, o, all = false) {
    if (!all && (time < o.showAt || dissolved.has(o.line.key))) return;
    const s = o.line, labelWidth = Math.max(230, o.w);
    c.save(); c.textAlign = 'center'; c.textBaseline = 'top';
    const top = o.y + o.h / 2 + 5;
    c.fillStyle = colours.cream; c.fillRect(o.x - labelWidth / 2, top, labelWidth, 74);
    c.strokeStyle = colours.purple; c.lineWidth = 2; c.strokeRect(o.x - labelWidth / 2, top, labelWidth, 74);
    c.fillStyle = colours.purple; c.font = 'bold 18px Britti'; c.fillText(s.name, o.x, top + 5, labelWidth - 12);
    c.fillStyle = colours.ink; c.font = '15px Britti'; c.fillText(`${s.orderId}.${s.index} · ×${s.quantity} · ${fmt(s.unitPrice)} ea.`, o.x, top + 29, labelWidth - 12);
    c.font = 'bold 18px Britti'; c.fillText(`${fmt(s.lineTotal)} VND${s.discount ? ' · voucher applied' : ''}`, o.x, top + 50, labelWidth - 12);
    c.restore();
  }
  // A clicked cutout splits into smaller square cells, then returns elsewhere.
  function dissolve(o) {
    if (!active || model.endingStage !== 'receipt' || dissolved.has(o.line.key)) return;
    dissolved.add(o.line.key); onDissolve();
    dissolves.push({key:o.line.key, object:o, start:performance.now(), x:o.x-o.w/2, y:o.y-o.h/2, w:o.w, h:o.h});
    document.getElementById('a11y-status').textContent = o.line.name + ' is moving to another spot.';
    sketch.loop(); sketch.redraw();
  }
  function drawDissolves(c) {
    const now = performance.now(), duration = model.reduced ? 180 : 1700;
    c.save();
    dissolves = dissolves.filter(d => {
      const t = Math.min(1, (now-d.start)/duration);
      if (t === 1) {
        locate(d.object, visibleObjects().filter(o=>o!==d.object));
        d.object.showAt=time; d.object.next=time+900;
        dissolved.delete(d.key);
        for(const p of pointers){p.visible=true;p.showAt=time;p.changeAt=time+500;}
        return false;
      }
      if(model.reduced)return true;
      const mask=masks[d.object.line.id], inks=[colours.pink,colours.blue,colours.green,colours.yellow,'#ffffff'];
      const size=[40,20,10,5,2.5][Math.min(4,Math.floor(t*5))];
      for(let y=0;y<d.h;y+=size)for(let x=0;x<d.w;x+=size){
        const mx=Math.min(79,Math.floor((x+size/2)/d.w*80)),my=Math.min(79,Math.floor((y+size/2)/d.h*80));
        if(mask[(my*80+mx)*4+3]<30)continue;
        const noise=(Math.sin(x*12.9898+y*78.233)*43758.5453)%1;
        if(t>.65&&Math.abs(noise)<(t-.65)/.35)continue;
        const block=Math.floor(x/40)+Math.floor(y/40)*13, drift=Math.max(0,t-.35)*28;
        c.globalAlpha=Math.min(1,(1-t)*3);
        c.fillStyle=inks[(block+Math.floor(x/size)+Math.floor(y/size))%inks.length];
        c.fillRect(d.x+x+Math.sin(block*4.7)*drift,d.y+y+Math.cos(block*2.3)*drift,size*.82,size*.82);
      }
      return true;
    });
    c.restore();
  }
  function visibleObjects() { return model.reduced ? stillObjects : objects; }
  function hitObject(x,y) {
    return visibleObjects().slice().reverse().find(o => {
      if (dissolved.has(o.line.key) || (!model.reduced && time<o.showAt)) return false;
      const u=(x-o.x+o.w/2)/o.w,v=(y-o.y+o.h/2)/o.h;
      return u>=0&&u<1&&v>=0&&v<1&&masks[o.line.id][(Math.floor(v*80)*80+Math.floor(u*80))*4+3]>30;
    });
  }
  // Animate the original photo and its tracking points with the same stepped tilt.
  function tongueAngle() {
    if (model.reduced) return 0;
    // Hard cuts with brief overshoots and uneven holds, matching TASTE's stepped motion.
    const beat=time%2200, poses=[[0,0],[300,.07],[410,.05],[850,-.075],[960,-.055],[1450,.035],[1560,.025],[1900,0]];
    for(let i=poses.length-1;i>=0;i--)if(beat>=poses[i][0])return poses[i][1];
    return 0;
  }
  function movingAnchor(a) {
    const angle=tongueAngle(), x=a.x-pose.x, y=a.y-pose.y;
    return { x:pose.x+x*Math.cos(angle)-y*Math.sin(angle), y:pose.y+x*Math.sin(angle)+y*Math.cos(angle) };
  }
  function drawPointer(c, p, o, all = false) {
    if (!all && (!p.visible || time < o.showAt || dissolved.has(o.line.key))) return;
    const a = movingAnchor(p.anchor), ep = endpoints[o.line.id], bx = o.x + (ep.x - .5) * o.w, by = o.y + (ep.y - .5) * o.h;
    const half = p.size / 2, reach = Math.max(Math.abs(bx - a.x), Math.abs(by - a.y), 1);
    c.save(); c.strokeStyle = colours.yellow; c.fillStyle = colours.yellow; c.lineWidth = 3.2;

    c.beginPath(); c.moveTo(a.x + (bx - a.x) * half / reach, a.y + (by - a.y) * half / reach); c.lineTo(bx, by); c.stroke();
    c.fillRect(bx - 2, by - 2, 4, 4); c.lineWidth = 2.8; c.strokeRect(a.x - half, a.y - half, p.size, p.size);
    c.lineWidth = 1.8; c.beginPath(); c.moveTo(a.x - half, a.y - half); c.lineTo(a.x + half, a.y + half); c.moveTo(a.x + half, a.y - half); c.lineTo(a.x - half, a.y + half); c.stroke();
    c.font = '16px Britti'; c.textAlign = 'left'; c.fillText(`${o.line.orderId}.${o.line.index}`, a.x + half + 4, a.y - half); c.restore();
  }
  function exportObjects() {
    const rows = Math.max(1, Math.ceil(ledger.length / 4)), cellH = 850 / rows;
    return ledger.map((line, i) => {
      const r = makeSerotoninRandom(line.key), x = [168, 448, 1472, 1752][i % 4], y = 80 + cellH / 2 + Math.floor(i / 4) * cellH;
      const image = images[line.id], edge = Math.max(40, Math.min(230, cellH - 85)), scale = edge / Math.max(image.width, image.height);
      return { line, x, y, w: image.width * scale, h: image.height * scale, showAt: 0,
        pointer: { anchor: { x: 810 + r() * 270, y: 610 + r() * 220 }, size: 34 + r() * 20, visible: true } };
    });
  }
  function render(c, all = false) {
    if (!bg || !tonguePrint) return;
    // Saving never advances animation/randomness. Background remains internally generative in draw().
    bg.draw(c, W, H, all || model.reduced || paused ? bg.lastPaint ?? 0 : time);
    const list = all ? exportObjects() : visibleObjects();
    if (!all) drawDissolves(c);
    for (const o of list) if (all || !dissolved.has(o.line.key)) drawObject(c, o, all || model.reduced);
    c.save();
    c.translate(pose.x, pose.y); c.rotate(tongueAngle());
    c.drawImage(tonguePrint, -pose.w / 2, -pose.h / 2, pose.w, pose.h); c.restore();
    if (all || model.reduced) {
      for (const o of list) if (all || !dissolved.has(o.line.key)) drawPointer(c, o.pointer, o, true);
    } else {
      for (const p of pointers) drawPointer(c, p, objects[p.objectIndex]);
    }
    // Receipt labels sit above other side cutouts so a jumping image cannot erase a price.
    for (const o of list) if (all || !dissolved.has(o.line.key)) drawLabel(c, o, all || model.reduced);
    // Functional receipt framing only. Intentionally no SerotoninPrint.headline / TASTE typography.
    c.save(); c.fillStyle = colours.purple; c.fillRect(0, 0, W, 68); c.fillRect(0, 1000, W, 80);
    c.fillStyle = colours.cream; c.font = '31px Commonsans'; c.fillText('Your receipt', 72, 44);
    c.textAlign = 'right'; c.font = '21px Britti'; c.fillText(`${model.orders.length} ${model.orders.length === 1 ? 'order' : 'orders'} · ${units} ${units === 1 ? 'item' : 'items'} · ${fmt(total)} VND`, 1848, 43);
    c.textAlign = 'left'; c.font = '21px Britti'; c.fillText('Click an item. It dissolves, then returns elsewhere.', 72, 1048);
    if (!ledger.length) {
      c.fillStyle = colours.cream; c.fillRect(65, 370, 470, 190); c.fillStyle = colours.purple;
      c.font = '32px Commonsans'; c.fillText('No confirmed purchases.', 88, 418);
      c.font = '21px Britti'; c.fillText('Total: 0 VND', 88, 465);
    }
    c.restore();
  }
  // Release cached canvases when a visit ends or a new receipt starts.
  function clearResources() {
    bg?.dispose(); bg = null; tonguePrint = null; tongue = null;
    photoKeys.clear(); dissolved.clear(); dissolves=[]; stillObjects=[]; for (const key of Object.keys(masks)) delete masks[key];
    for (const pair of Object.values(prints)) for (const c of Object.values(pair)) { c.width = c.height = 0; }
    images = {}; prints = {}; endpoints = {}; objects = []; pointers = []; seen.clear();
  }
  sketch = new p5(p => {
    p.setup = () => { p.pixelDensity(1); const canvas=p.createCanvas(W, H).parent('receipt-stage');
      canvas.elt.addEventListener('pointerdown',e=>{const box=canvas.elt.getBoundingClientRect(),o=hitObject((e.clientX-box.left)*W/box.width,(e.clientY-box.top)*H/box.height);if(o)dissolve(o);});
      canvas.elt.addEventListener('pointermove',e=>{const box=canvas.elt.getBoundingClientRect();canvas.elt.style.cursor=hitObject((e.clientX-box.left)*W/box.width,(e.clientY-box.top)*H/box.height)?'pointer':'default';});
      document.getElementById('receipt-stage').addEventListener('keydown',e=>{if(e.target!==e.currentTarget||!['Enter',' '].includes(e.key))return;e.preventDefault();const o=visibleObjects().find(o=>!dissolved.has(o.line.key)&&(model.reduced||time>=o.showAt));if(o)dissolve(o);}); p.frameRate(30); ready = true; p.noLoop(); };
    p.draw = () => {
      if (!active || !loaded) return;
      const now = performance.now(); if (!paused && !model.reduced) time += Math.min(100, now - last); last = now;
      update(); render(p.drawingContext); if ((paused || model.reduced) && !dissolves.length) p.noLoop();
    };
  });
  // A receipt keeps one palette and pattern until the next visit.
  return {
    async start(lines, { defer = false } = {}) {
      const token = ++run; active = loaded = false; sketch.noLoop(); clearResources();
      ledger = lines.map(s => ({ ...s })); seed = model.seed; rnd = makeSerotoninRandom(SerotoninPrint.hash(ledger.map(s => s.key).join('/'), seed));
      time = moves = cursor = 0; paused = false; total = ledger.reduce((n, s) => n + s.lineTotal, 0); units = ledger.reduce((n, s) => n + s.quantity, 0);
      colours = SerotoninEndingPalette.colours(); paletteName = SerotoninEndingPalette.choose(seed);
      order = shuffle(ledger);
      const loadedTongue = await SerotoninAssets.image('assets/redesign/Tongue.PNG');
      const loadedImages = await Promise.all([...new Set(ledger.map(s => s.id))].map(async id => [id, await SerotoninAssets.image(`assets/redesign/${ledger.find(s => s.id === id).image}.webp`)]));
      if (token !== run || model.phase !== 'ending') return;
      tongue = loadedTongue; pose.w = pose.h * tongue.width / tongue.height; tonguePrint = tongue;
      // Stable per-purchase mixture, shared by animated positions and PNG export.
      // Shuffle uses the visit/purchase seed; two or more lines always include both.
      photoKeys = new Set(order.filter((_, i) => i % 2 === 1).map(s => s.key));
      for (const [id, image] of loadedImages) { const mask=surface(80,80).getContext('2d');mask.drawImage(image,0,0,80,80);masks[id]=mask.getImageData(0,0,80,80).data; images[id] = image; prints[id] = { pink: screenPrint(image, '#ffffff', colours.blue), purple: screenPrint(image, '#ffffff', colours.green), blue: screenPrint(image, '#ffffff', colours.yellow) }; endpoints[id] = solidEndpoint(image); }
      bg = new TasteBackground({ seed, palette: SerotoninEndingPalette.treatment(paletteName, colours), purchaseTotal: total,
        purchaseRows: ledger.map(s => `${s.quantity}x ${s.name} / ${fmt(s.lineTotal)} VND`) });
      backgroundInstances++;
      for (let i = 0; i < Math.min(8, ledger.length); i++) {
        const o = { line: nextLine(objects) }; locate(o, objects); o.showAt = 0; objects.push(o); pointers.push(newPointer(i));
      }
      stillObjects = exportObjects();
      loaded = true; if (!defer) this.reveal();
    },
    reveal() { if (!loaded) return; active = true; last = performance.now(); if (ready) { sketch.loop(); sketch.redraw(); } },
    stop() { run++; active = loaded = false; sketch.noLoop(); clearResources(); ledger = []; order = []; },
    suspend() { sketch.noLoop(); },
    resume() { if (active && loaded) { last = performance.now(); sketch.loop(); sketch.redraw(); } },
    toggle() { paused = !paused; if(paused){objects.forEach(o=>{o.showAt=Math.min(o.showAt,time);});pointers.forEach(p=>{p.visible=true;p.showAt=time;});} last = performance.now(); if (active) { sketch.loop(); sketch.redraw(); } return paused; },
    save() {
      if (!loaded) return; const out = surface(W, H); render(out.getContext('2d'), true);
      out.toBlob(blob => { if (!blob) return; const a = document.createElement('a'), url = URL.createObjectURL(blob); a.href = url; a.download = `serotonin-purchases-${seed.toString(16)}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); });
    },
    get state() {
      return { active, loaded, paused, time, seed, total, units, dissolved:[...dissolved], dissolving:dissolves.length, frames: sketch.frameCount, fps: Math.round(sketch.frameRate()),
        lines: ledger.map(s => ({ ...s })), objects: visibleObjects().map(o => ({ id: o.line.id, key: o.line.key, x: o.x, y: o.y, w: o.w, h: o.h, visible: time >= o.showAt && !dissolved.has(o.line.key) })),
        pointers: pointers.map(p => ({ ...p, anchor: { ...p.anchor } })), tongue: !!tonguePrint, tongueTreatment: 'original photo', tongueAngle: tongueAngle(), pointerColour: colours?.yellow,
        productTreatments: ledger.map(s => ({ key: s.key, id: s.id, treatment: photoKeys.has(s.key) ? 'original' : `${paletteName} halftone` })), cachedTongues: 0,
        background: bg?.mode, backgroundSeed: bg?.seed, backgroundBeat: bg?.beat, backgroundInstances, palette: paletteName, paletteBase: bg?.palette.base, backgroundInks: bg?.palette.inks.slice(),
        backgroundRows: bg?.purchaseRows?.slice(), backgroundTotal: bg?.purchaseTotal, foregroundTypography: false, moves, seen: [...seen], cachedPrints: Object.keys(prints).length };
    }
  };
};
