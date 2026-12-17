// One-time bitmap illustrations, at about two display pixels per dot in full HD.
// A threshold map turns fractional ink coverage into pixels of solid colour.
const ditherEye = (() => {
  'use strict';
  const ink = '#150e40', violet = '#5700ff', pink = '#ff00c3', blue = '#002bff';
  const gold = '#ffce00', white = '#ffffff', lime = '#b7e44a', blush = '#ffe1f3';
  const clamp = n => Math.min(1, Math.max(0, n));
  const bayer = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  function threshold(x, y) {
    const fine = bayer[(y & 3) * 4 + (x & 3)];
    const coarse = bayer[(y >> 2 & 3) * 4 + (x >> 2 & 3)];
    return (fine + (coarse + .5) / 16) / 16;
  }

  // The drawing coordinates are independent of the output resolution.
  function bitmap(id, scale) {
    const canvas = document.getElementById(id);
    const {width, height} = canvas;
    const mask = document.createElement('canvas');
    mask.width = width;
    mask.height = height;
    const stencil = mask.getContext('2d', {willReadFrequently: true});
    stencil.scale(scale, scale);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(width, height);
    const pixels = new Uint32Array(image.data.buffer);
    const levels = new Float32Array(pixels.length);
    for (let i = 0; i < pixels.length; i++) levels[i] = threshold(i % width, i / width | 0);

    function put(i, x, y, inks, tone) {
      const density = clamp(tone(x, y)) * (inks.length - 1);
      pixels[i] = inks[Math.floor(density + levels[i])];
    }

    function shape(path, colours, tone = () => 0, strokeWidth = 0) {
      const inks = colours.map(hex => parseInt('ff'+hex.slice(5)+hex.slice(3,5)+hex.slice(1,3),16));
      stencil.clearRect(0, 0, width / scale, height / scale);
      if (strokeWidth) {
        stencil.lineWidth = strokeWidth;
        stencil.lineCap = 'round';
        stencil.stroke(path);
      } else stencil.fill(typeof path === 'string' ? new Path2D(path) : path);
      const data = stencil.getImageData(0, 0, width, height).data;
      for (let i = 0; i < pixels.length; i++) {
        if (data[4*i+3] < 128) continue;
        put(i, (i % width + .5) / scale, (Math.floor(i / width) + .5) / scale, inks, tone);
      }
    }

    function rect(x, y, w, h, r, ...paint) {
      const path = new Path2D();
      path.roundRect(x, y, w, h, r);
      shape(path, ...paint);
    }
    function pair(path, colours, tone, centre = 90) {
      const half = new Path2D(path);
      const both = new Path2D(half);
      both.addPath(half, new DOMMatrix([-1,0,0,1,centre*2,0]));
      shape(both, colours, (x,y) => tone(centre - Math.abs(centre-x),y));
    }
    const line = (path, width, inks, tone) => shape(path, inks, tone, width);
    return {shape, rect, pair, line, finish: () => ctx.putImageData(image, 0, 0)};
  }

  function dial({rect, shape}, cy, r, tilt) {
    const cx = 144;
    rect(cx-r, cy-r+1, 2*r, 2*r, r, [ink]);
    rect(cx-r, cy-r, 2*r, 2*r, r, [pink, gold, white],
      (x,y) => .6 + (cx-x + cy-y) / (r*1.65));
    const a = tilt * r * .53, b = r * .53, w = tilt * .75;
    shape(`M${cx-a-w} ${cy+b-.75}l${2*w} 1.5 ${a*2} ${-b*2} ${-2*w} -1.5Z`, [ink]);
  }

  function controls(art) {
    const {rect} = art;
    rect(134,48,20,106,1,[ink, violet, pink], (x,y) => .02 + .58 * (x-134)/20 + .3 * (y-48)/106);
    [57,76,94,112].forEach((y,i) => dial(art, y, i===0 ? 7.3 : 5.2, i%2 ? -1 : 1));
    for (const y of [67,85,103,121]) rect(135,y,18,.65,0,[blush]);
    for (let y=125; y<153; y+=3.5) rect(136,y,16,1.5,.75,[ink]);
    rect(38,161,91,20,1,[violet,pink,gold], (x,y) => (x-38)/130+(y-161)/22);
    rect(39,162,89,18,1,[white,blush,gold], (x,y) => .14+(y-162)/20);
    rect(103,162,1,18,0,[pink]);
    rect(137,165,12,12,6,[ink]);
    rect(140,168,6,6,3,[lime]);
  }

  function television() {
    const art = bitmap('cabinet', 2);
    const {shape,rect} = art;
    shape('M106 46L110 0H110.8L108 46Z', [white]);
    rect(104,39,6,6,1,[pink]);
    for (const x of [14,121]) rect(x,184,25,11,3,[ink,violet], (x,y) => (y-188)/9);
    // A worn golden shell with pools of pink and white ink.
    rect(0,42,160,147,3,[white,gold,pink,violet], (x,y) =>
      .14 + .45*(y-42)/147 + .19*(x/160) - .16*Math.cos((x+y)/27));
    rect(5,47,150,108,1,[white,blush,pink], (x,y) =>
      .36 + .25*Math.sin((x-y)/21) + .48 * Math.pow(1-x/155,4));
    rect(5,157,150,27,1,[gold,white,pink], (x,y) =>
      .14+.51*(y-157)/27+.31*Math.sin(x/12));
    rect(14,49,118,104,5,[violet,pink,blush,white], (x,y) =>
      .25+.6*(y-49)/104+.16*Math.sin(x/19));
    // A black backing keeps the edge of the animated glass dark.
    shape('M22 57Q73 51 123 57Q128 58 129 65Q133 102 129 137Q128 145 123 146Q73 151 22 146Q17 145 16 137Q12 102 16 65Q17 58 22 57Z', ['#000000']);
    controls(art);
    art.finish();
  }

  // Skin for the current high-collared shop jacket. The curves use the same
  // coordinate space as the eye windows, even on a compact phone layout.
  function coat({pair, shape, rect}) {
    const halves = (path, inks, tone) => pair(path, inks, tone, 360);
    shape('M246 459Q357 419 474 459L449 513H271Z', [ink,violet], (x,y) => (y-436)/29);
    shape('M327 294H393Q387 444 417 493L360 532L303 493Q333 444 327 294Z',
      [violet, pink, blush, white], (x,y) => (y-290)/146 - Math.abs(x-360)/330);
    halves('M4 690C9 599 24 553 79 535L251 480L360 514V690Z',
      [ink,blue,violet,ink], (x,y) => .39 + .32 * Math.sin((x-92)/119) + .18*(y-565)/125);
    halves('M145 690H4C9 599 24 553 79 535Q120 572 145 690Z',
      [pink, violet, blue, ink], (x,y) => .06 + .56*(y-550)/140 + .4*x/145);
    halves('M6 670Q13 556 79 535Q53 552 37 599Q22 650 6 670Z',
      [blush,pink,violet], (x,y) => (y-523)/132);
    rect(352,541,16,149,0,[pink]);
    rect(358,541,4,149,0,[gold]);
  }

  function collar({pair, rect, line}) {
    const trim = [gold,white,gold,'#ff8a48'];
    const halves = (path, inks, tone) => pair(path, inks, tone, 360);
    halves('M247 459Q309 466 360 515V574Q288 551 247 482Z',
      trim, (x,y) => (x-247)/115);
    halves('M247 459Q309 466 360 515V531Q303 482 248 471Z',
      [white,blush], (x,y) => (x-247)/122);
    halves('M250 477Q303 486 357 537V567Q292 546 250 477Z',
      [blush,pink,violet], (x,y) => (y-457)/106);
    for (const y of [541,602,663]) {
      const knot = new Path2D();
      const size = y === 541 ? .34 : .83;
      const loop = new Path2D('M-7 0H-54C-80 0-68-23-53-13L-33 0L-53 13C-68 23-80 0-54 0');
      for (const sign of [-1,1]) knot.addPath(loop, new DOMMatrix([sign*size,0,0,size,360,y]));
      line(knot, 6 * size, trim, (x,v) => .34 + (v-y)/(32*size));
      const r = 12 * size;
      rect(360-r,y-r,2*r,2*r,r,[white,gold,pink], (x,v) => .47 + (v-y)/(r*2));
    }
  }

  function clerk() {
    const suit = bitmap('uniform', .6);
    coat(suit);
    collar(suit);
    suit.finish();
    const whiskers = bitmap('whiskers', .6);
    const black = '#0a0718', plum = '#180e3d';
    // The moustache sits at the resting edge of the jaw, independent of the eye prints.
    whiskers.pair('M355 334C352 319 320 320 302 337C274 363 291 418 260 460C310 421 287 364 329 349Q354 341 355 334Z',
      [black,plum,violet], (x,y) => .04 + .97 * clamp((y-339)/117), 360);
    whiskers.pair('M318 348C285 382 308 416 274 463C318 419 293 381 318 348Z',
      [plum,violet], (x,y) => (y-365)/80, 360);
    whiskers.finish();
  }

  // Each background repeats a narrow strip. Resize just the strip instead
  // of processing a full screen of pixels on each animation frame.
  function printRamp(id, node, stops) {
    const inks = stops.map(([at, colour]) => [at, parseInt('ff'+colour.slice(5)+colour.slice(3,5)+colour.slice(1,3),16)]);
    let lastHeight;
    const resize = () => {
      const height = node.clientHeight;
      if (!height || height === lastHeight) return;
      lastHeight = height;
      const strip = document.createElement('canvas');
      strip.width = 16;
      strip.height = height;
      const ctx = strip.getContext('2d');
      const frame = ctx.createImageData(16, height);
      const pixels = new Uint32Array(frame.data.buffer);
      for (let y = 0; y < height; y++) {
        const t = (y+.5)/height;
        const i = inks.findIndex(([edge]) => edge >= t);
        const [a, c] = inks[i-1], [b, d] = inks[i];
        for (let x = 0; x < 16; x++) pixels[y*16+x] = threshold(x,y) < (t-a)/(b-a) ? d : c;
      }
      ctx.putImageData(frame,0,0);
      document.body.style.setProperty('--'+id, 'url('+strip.toDataURL()+')');
    };
    resize();
    new ResizeObserver(resize).observe(node);
  }

  // A printed starburst, with the same ordered ink blend as the cabinet.
  function playBadge() {
    const {shape, finish} = bitmap('play-badge', 1);
    function star(rx, ry, cy) {
      const path = new Path2D();
      for (let n=0; n<32; n++) {
        const a = Math.PI * (n-.3)/16, k = n%2 ? .78 : 1;
        path.lineTo(48 + k*rx*Math.cos(a), cy + k*ry*Math.sin(a));
      }
      path.closePath();
      return path;
    }
    shape(star(48,41,46), [ink]);
    shape(star(48,41,42), [ink]);
    shape(star(45,38,42), [gold, lime, white], (x,y) => .62 + (42-y)/59);
    shape('M38 22L72 42L38 62Z', [violet]);
    finish();
  }

  function room() {
    printRamp('wall-print', document.querySelector('.wall'), [
      [0,blue],[.21,blue],[.38,'#2f53ff'],[.57,'#728bff'],[.78,'#b3bfff'],[1,white]
    ]);
  }

  // Only the receptionist gets these five greys. Do this once per eye photo.
  function eyePrint(canvas) {
    const context = canvas.getContext('2d');
    const frame = context.getImageData(0,0,canvas.width,canvas.height);
    const data = frame.data;
    for (let i=0; i<data.length; i+=4) {
      const pixel = i/4;
      const level = threshold(pixel % canvas.width, Math.floor(pixel/canvas.width));
      const grey = Math.round(Math.floor(4 * data[i] / 255 + level) * 255/4);
      data[i] = data[i+1] = data[i+2] = grey;
    }
    context.putImageData(frame,0,0);
  }

  playBadge();
  television();
  clerk();
  room();
  return eyePrint;
})();
