// Part 1. Products, prices, timing and return position.
window.SEROTONIN_CONFIG = {
  shopId: 'serotonin-club',
  width: 1920,
  height: 1080,
  fps: 30,
  threshold: 15,
  screenLagAt: 10,
  purchaseThreshold: 10,
  failureMs: 3600,
  blackoutMs: 650,
  // Adds drive visual pressure; ten cumulatively confirmed units trigger the ending.
  ending: { typeMs: 45, leadInMs: 1500, transitionMs: 750 },
  livePacing: {
    chatRhythm: { burst: [220, 480], normal: [700, 1300], lull: [1900, 3200] },
    dealMin: 6500,
    dealMax: 8500,
    speechMin: 3000,
    speechMax: 4200,
    pauseMin: 220,
    pauseMax: 480,
    collageMin: 850,
    collageMax: 1400
  },
  // Shared IDNA landing page; return coordinates are restored below.
  streetUrl: '../../landing/index.html',
  receptionLine:
    'We’re closing the shop for our Mega Live Sale! We’ve got loads of deals on our livestream. Want to check it out?',
  sounds: {
    receptionMusic: 'sounds/music/serotonin-reception-bgm.wav',
    liveMusic: 'sounds/music/serotonin-bgm.wav',
    swoosh: 'sounds/scenes/swoosh.wav',
    pop: 'sounds/scenes/pop.wav',
    beep: 'sounds/scenes/beep.wav',
    lost: 'sounds/scenes/connection-lost.wav',
    noise: 'sounds/scenes/noise.wav',
    blip: 'sounds/receipt/receipt-blip.wav',
    host: 'sounds/voice/host-barking.wav',
    typing: 'sounds/scenes/words-typing.wav',
    add: 'sounds/scenes/add-to-cart.wav',
    confirm: 'sounds/scenes/chot-don.wav',
    walking: 'sounds/scenes/walking.wav',
    ambience: 'sounds/receipt/receipt-ambience.wav'
  },
  // Prices are fictional VND values based on the Illustrator layouts. A product has one price across both views.
  products: [
    {
      id: 'shoes',
      name: 'Boo Shoes',
      tagline: 'Boo Shoes on sale!',
      price: 400000,
      oldPrice: 500000,
      sale: 20,
      image: 'IMG_0477',
      soldOut: false
    },
    {
      id: 'star',
      name: 'Star-girl clip',
      tagline: 'Star-girl clip',
      price: 45000,
      oldPrice: 60000,
      sale: 25,
      image: 'IMG_0510',
      soldOut: true
    },
    {
      id: 'bra',
      name: 'Fantastic Bra',
      tagline: 'Fantastic Bra',
      price: 180000,
      oldPrice: 225000,
      sale: 20,
      image: 'IMG_0489',
      soldOut: false
    },
    {
      id: 'fish',
      name: 'Fishy clipsy',
      tagline: 'Fishy clipsy',
      price: 23000,
      oldPrice: 50000,
      sale: 54,
      image: 'IMG_0460',
      soldOut: false
    },
    {
      id: 'coat',
      name: 'Red coat',
      tagline: 'Red coat on sale!',
      price: 800000,
      oldPrice: 1600000,
      sale: 50,
      image: 'IMG_0495',
      soldOut: false
    },
    {
      id: 'charm',
      name: 'Lucky charm bracelet',
      tagline: 'Lucky charm bracelet',
      price: 90000,
      oldPrice: 120000,
      sale: 25,
      image: 'IMG_0509',
      soldOut: true
    },
    {
      id: 'sandals',
      name: 'Sandie’s Sandals',
      tagline: 'Sandie’s Sandals',
      price: 50000,
      oldPrice: 100000,
      sale: 50,
      image: 'IMG_0505',
      soldOut: false
    },
    {
      id: 'lemon-tea',
      name: 'Lemon tea',
      tagline: 'Lemon tea',
      price: 35000,
      oldPrice: 50000,
      sale: 30,
      image: 'IMG_0478',
      soldOut: false
    },
    {
      id: 'satin-cami',
      name: 'Mint satin cami',
      tagline: 'Mint satin cami',
      price: 120000,
      oldPrice: 160000,
      sale: 25,
      image: 'IMG_0479',
      soldOut: false
    },
    {
      id: 'red-cardigan',
      name: 'Cherry cardigan set',
      tagline: 'Cherry cardigan set',
      price: 240000,
      oldPrice: 300000,
      sale: 20,
      image: 'IMG_0480',
      soldOut: false
    },
    {
      id: 'gingham-pouch',
      name: 'Gingham pouch',
      tagline: 'Gingham pouch',
      price: 80000,
      oldPrice: 100000,
      sale: 20,
      image: 'IMG_0482',
      soldOut: false
    },
    {
      id: 'white-tank',
      name: 'Everyday tank',
      tagline: 'Everyday tank',
      price: 75000,
      oldPrice: 100000,
      sale: 25,
      image: 'IMG_0483',
      soldOut: false
    },
    {
      id: 'black-bag',
      name: 'Little black bag',
      tagline: 'Little black bag',
      price: 280000,
      oldPrice: 350000,
      sale: 20,
      image: 'IMG_0484',
      soldOut: false
    },
    {
      id: 'blue-pyjamas',
      name: 'Cloud pyjamas',
      tagline: 'Cloud pyjamas',
      price: 180000,
      oldPrice: 240000,
      sale: 25,
      image: 'IMG_0485',
      soldOut: false
    },
    {
      id: 'cloud-frame',
      name: 'Cloud photo frame',
      tagline: 'Cloud photo frame',
      price: 60000,
      oldPrice: 80000,
      sale: 25,
      image: 'IMG_0487',
      soldOut: false
    },
    {
      id: 'grey-skirt',
      name: 'Grey day skirt',
      tagline: 'Grey day skirt',
      price: 150000,
      oldPrice: 200000,
      sale: 25,
      image: 'IMG_0488',
      soldOut: false
    },
    {
      id: 'striped-tote',
      name: 'Stripe club tote',
      tagline: 'Stripe club tote',
      price: 120000,
      oldPrice: 160000,
      sale: 25,
      image: 'IMG_0491',
      soldOut: false
    },
    {
      id: 'scars-cap',
      name: 'Scars cap',
      tagline: 'Scars cap',
      price: 90000,
      oldPrice: 120000,
      sale: 25,
      image: 'IMG_0492',
      soldOut: false
    },
    {
      id: 'corset-tee',
      name: 'Layered corset tee',
      tagline: 'Layered corset tee',
      price: 160000,
      oldPrice: 200000,
      sale: 20,
      image: 'IMG_0493',
      soldOut: false
    },
    {
      id: 'pink-layer',
      name: 'Pink daydream top',
      tagline: 'Pink daydream top',
      price: 140000,
      oldPrice: 200000,
      sale: 30,
      image: 'IMG_0494',
      soldOut: false
    },
    {
      id: 'pink-candle',
      name: 'Pink candle',
      tagline: 'Pink candle',
      price: 90000,
      oldPrice: 120000,
      sale: 25,
      image: 'IMG_0496',
      soldOut: false
    },
    {
      id: 'dot-shirt',
      name: 'Dotty shirt',
      tagline: 'Dotty shirt',
      price: 120000,
      oldPrice: 150000,
      sale: 20,
      image: 'IMG_0497',
      soldOut: false
    },
    {
      id: 'washed-cap',
      name: 'Washed denim cap',
      tagline: 'Washed denim cap',
      price: 90000,
      oldPrice: 120000,
      sale: 25,
      image: 'IMG_0498',
      soldOut: false
    },
    {
      id: 'yellow-layer',
      name: 'Sunshine layered top',
      tagline: 'Sunshine layered top',
      price: 140000,
      oldPrice: 200000,
      sale: 30,
      image: 'IMG_0499',
      soldOut: false
    },
    {
      id: 'denim-shorts',
      name: 'Patchwork shorts',
      tagline: 'Patchwork shorts',
      price: 180000,
      oldPrice: 240000,
      sale: 25,
      image: 'IMG_0500',
      soldOut: false
    },
    {
      id: 'blue-tee',
      name: 'Blue mood tee',
      tagline: 'Blue mood tee',
      price: 120000,
      oldPrice: 160000,
      sale: 25,
      image: 'IMG_0501',
      soldOut: false
    },
    {
      id: 'glasses',
      name: 'Everyday glasses',
      tagline: 'Everyday glasses',
      price: 100000,
      oldPrice: 125000,
      sale: 20,
      image: 'IMG_0502',
      soldOut: false
    },
    {
      id: 'bangle',
      name: 'Tortoiseshell bangle',
      tagline: 'Tortoiseshell bangle',
      price: 45000,
      oldPrice: 60000,
      sale: 25,
      image: 'IMG_0503',
      soldOut: false
    },
    {
      id: 'nail-stickers',
      name: 'Nail sticker party',
      tagline: 'Nail sticker party',
      price: 30000,
      oldPrice: 50000,
      sale: 40,
      image: 'IMG_0504',
      soldOut: false
    },
    {
      id: 'pink-set',
      name: 'Pink layer set',
      tagline: 'Pink layer set',
      price: 150000,
      oldPrice: 200000,
      sale: 25,
      image: 'IMG_0506',
      soldOut: false
    },
    {
      id: 'bracelet-stack',
      name: 'Sparkle bracelet stack',
      tagline: 'Sparkle bracelet stack',
      price: 60000,
      oldPrice: 80000,
      sale: 25,
      image: 'IMG_0507',
      soldOut: false
    },
    {
      id: 'camera',
      name: 'Pocket memory camera',
      tagline: 'Pocket memory camera',
      price: 600000,
      oldPrice: 800000,
      sale: 25,
      image: 'IMG_0508',
      soldOut: false
    }
  ],
  usernames: [
    'peach.exe',
    'mimi',
    'starry.quynh',
    'luna',
    'buybyebye',
    'clubkid',
    'minty',
    'cloudnine',
    'elle',
    'kim',
    'daydream',
    'nova',
    'lilac.luv'
  ],
  comments: [
    '{item} is so my style ✨',
    'I only came to watch…',
    'That {item} would complete my look',
    'The sale is tempting 👀',
    'Do I want it or the feeling?',
    'One more little thing 💗',
    'Wait, how much is {item}?',
    'My cart is becoming a personality',
    'I already have something like that',
    'The colours!! ✦'
  ]
};
window.makeSerotoninRandom = function (seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
};

// AI-assisted deterministic review URL; ordinary visits always use a fresh cryptographic seed.
window.getSerotoninSeed = function () {
  const value = new URLSearchParams(location.search).get('seed');
  return value !== null && /^\d{1,10}$/.test(value)
    ? Number(value) >>> 0
    : crypto.getRandomValues(new Uint32Array(1))[0];
};

// Preserve the exact street position when arriving from the IDNA landing page.
(() => {
  const params = new URLSearchParams(location.search),
    x = Number(params.get('streetX')),
    camera = Number(params.get('streetCamera'));
  if (params.has('streetX') && Number.isFinite(x)) {
    const state = new URLSearchParams({
      x: String(Math.max(65, Math.min(5986, x))),
      camera: String(Math.max(0, Math.min(4131, Number.isFinite(camera) ? camera : 0)))
    });
    SEROTONIN_CONFIG.streetUrl = '../../landing/index.html#' + state.toString();
  }
})();

// Part 2. Visible product rows.
/* Virtual rows keep the DOM bounded; appended batches never reorder visible items. */
window.createSerotoninCatalogue = function ({ products, getSeed }) {
  const grid = document.getElementById('product-grid'),
    search = document.getElementById('product-search'),
    empty = document.getElementById('no-results');
  const spacer = document.createElement('div'),
    windowEl = document.createElement('div');
  spacer.className = 'catalogue-spacer';
  windowEl.className = 'catalogue-window';
  grid.append(spacer, windowEl);
  grid.tabIndex = 0;
  grid.setAttribute('aria-label', 'Endless product catalogue');
  let items = [],
    sequence = [],
    batchOrders = [],
    batch = 0,
    random,
    width = 0,
    rowStep = 280,
    raf = 0,
    previousOrder = '',
    cards = new Map();
  const columns = 3,
    top = 32,
    bottom = 24,
    gap = 24,
    byId = new Map(products.map((p) => [p.id, p]));
  // Shuffle only new batches; existing rows keep their positions.
  function appendBatch(first = false) {
    let next = items.map((p) => p.id);
    if (!first && next.length > 1) {
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      if (next[0] === sequence.at(-1)?.id) {
        const j = 1 + Math.floor(random() * (next.length - 1));
        [next[0], next[j]] = [next[j], next[0]];
      }
      if (next.join('|') === previousOrder) {
        [next[next.length - 1], next[next.length - 2]] = [
          next[next.length - 2],
          next[next.length - 1]
        ];
        if (next[0] === sequence.at(-1)?.id) next.push(next.shift());
      }
    }
    previousOrder = next.join('|');
    batchOrders.push(next.slice());
    if (batchOrders.length > 8) batchOrders.shift();
    for (const id of next) sequence.push({ id, batch });
    batch++;
  }
  // Sold-out tiles remain visible but cannot be added.
  function makeCard(entry, index) {
    const p = byId.get(entry.id),
      card = document.createElement('article');
    card.className = 'product-card' + (p.soldOut ? ' sold-out' : '');
    card.dataset.product = p.id;
    card.dataset.index = index;
    card.dataset.batch = entry.batch;
    if (p.soldOut)
      card.innerHTML = `<button class="sold-card" disabled aria-label="${p.name} — Sold Out"><img class="sold-tile" src="../../edited-media/assets/Item_Soldout.svg" alt="${p.name} — Sold Out"></button>`;
    else
      card.innerHTML = `<div class="product-art"><img class="product-image" src="assets/redesign/${p.image}.webp" alt="${p.name}" loading="lazy" decoding="async"></div><span class="discount">SALE ${p.sale}%</span><h2>${p.tagline}</h2><span class="price-tag">${p.price / 1000}k</span><button class="round-plus add-item" data-add="${p.id}" aria-label="Add ${p.name} to cart"><span aria-hidden="true"></span></button>`;
    return card;
  }
  // AI assisted in keeping only visible catalogue rows mounted as the user scrolls.
  function render() {
    raf = 0;
    if (!items.length || !grid.clientWidth) return;
    width = grid.clientWidth;
    const cardWidth = (width - 2 * gap) / columns;
    rowStep = cardWidth + gap;
    // Add the next complete pass while two rows still remain below the viewport.
    while (
      top + Math.ceil(sequence.length / columns) * rowStep <
      grid.scrollTop + grid.clientHeight + rowStep * 2
    )
      appendBatch();
    const first = Math.max(0, Math.floor((grid.scrollTop - top) / rowStep) - 2),
      last = Math.min(
        Math.ceil(sequence.length / columns),
        Math.ceil((grid.scrollTop + grid.clientHeight - top) / rowStep) + 3
      );
    spacer.style.height = top + Math.ceil(sequence.length / columns) * rowStep + bottom + 'px';
    windowEl.style.height = spacer.style.height;
    const keep = new Set();
    for (let row = first; row < last; row++)
      for (let col = 0; col < columns; col++) {
        const index = row * columns + col,
          entry = sequence[index];
        if (!entry) continue;
        keep.add(index);
        let card = cards.get(index);
        if (!card) {
          card = makeCard(entry, index);
          cards.set(index, card);
          windowEl.append(card);
        }
        card.style.width = cardWidth + 'px';
        card.style.height = cardWidth + 'px';
        card.style.left = col * (cardWidth + gap) + 'px';
        card.style.top = top + row * rowStep + 'px';
      }
    for (const [index, card] of cards)
      if (!keep.has(index) && !card.contains(document.activeElement)) {
        card.remove();
        cards.delete(index);
      }
  }
  function queue() {
    if (!raf) raf = requestAnimationFrame(render);
  }
  // Search starts a fresh sequence; focusing a deal clears the search.
  function reset() {
    const query = search.value.trim().toLocaleLowerCase();
    items = products.filter((p) => `${p.name} ${p.tagline}`.toLocaleLowerCase().includes(query));
    random = makeSerotoninRandom(getSeed() ^ 0x51f2ab);
    sequence = [];
    batchOrders = [];
    batch = 0;
    previousOrder = '';
    cards.clear();
    windowEl.replaceChildren();
    grid.scrollTop = 0;
    empty.hidden = items.length > 0;
    spacer.style.height = '0px';
    windowEl.style.height = '0px';
    if (items.length) {
      appendBatch(true);
      render();
    }
  }
  function focus(id) {
    search.value = '';
    reset();
    const index = sequence.findIndex((p) => p.id === id);
    if (index < 0) return;
    grid.scrollTop = Math.floor(index / 3) * rowStep;
    render();
    const card = cards.get(index);
    card?.classList.add('highlight');
    card?.querySelector('button')?.focus({ preventScroll: true });
  }
  grid.addEventListener('scroll', queue, { passive: true });
  grid.addEventListener('focusout', queue);
  new ResizeObserver(queue).observe(grid);
  return {
    reset,
    refresh: render,
    focus,
    get state() {
      return {
        batchCount: batch,
        orders: batchOrders.map((a) => a.slice()),
        renderedCards: cards.size,
        sequenceLength: sequence.length,
        filteredCount: items.length,
        rowStep
      };
    }
  };
};

// Part 3. Receipt printing and halftone treatment.
/* Adapted from the student's TASTE objects.js and typography.js: alpha-masked
   luminance halftone, tracking marks, and stepped outline typography. */
window.SerotoninPrint = (() => {
  const cache = new WeakMap(),
    slugs = [
      'JUST ONE MORE',
      'A NEW YOU?',
      'WANT / NEED',
      'BUY THE FEELING',
      'YOUR NEXT ERA',
      'ALMOST YOURS'
    ];
  // AI assisted in adapting the TASTE luminance mask to the product photographs.
  function halftone(image) {
    if (cache.has(image)) return cache.get(image);
    const out = document.createElement('canvas'),
      scale = 360 / Math.max(image.width, image.height);
    out.width = Math.round(image.width * scale);
    out.height = Math.round(image.height * scale);
    const c = out.getContext('2d', { willReadFrequently: true });
    c.drawImage(image, 0, 0, out.width, out.height);
    const pixels = c.getImageData(0, 0, out.width, out.height).data;
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#b4ef00';
    c.fillRect(0, 0, out.width, out.height);
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#6500be';
    for (let y = 2; y < out.height; y += 4)
      for (let x = 2; x < out.width; x += 4) {
        const i = (y * out.width + x) * 4;
        if (pixels[i + 3] < 15) continue;
        const lum = (pixels[i] * 0.2126 + pixels[i + 1] * 0.7152 + pixels[i + 2] * 0.0722) / 255;
        c.beginPath();
        c.arc(x, y, 2.45 * Math.sqrt(1 - lum), 0, Math.PI * 2);
        c.fill();
      }
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(image, 0, 0, out.width, out.height);
    c.globalCompositeOperation = 'source-over';
    cache.set(image, out);
    return out;
  }
  // Seed each purchase stamp so its artwork stays repeatable.
  function hash(text, seed = 1) {
    for (const char of text) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
    return seed || 1;
  }
  function stamp(product, index, seed, time) {
    const key = hash(product.id + ':' + index, seed),
      r = makeSerotoninRandom(key);
    return Object.freeze({
      index,
      id: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      slogan: slugs[Math.floor(r() * slugs.length)],
      key,
      time
    });
  }
  // Drawing helpers retained for the original TASTE composition.
  function tracker(c, x, y, tx, ty, label) {
    c.save();
    c.strokeStyle = '#7500ff';
    c.fillStyle = '#7500ff';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(tx, ty);
    c.stroke();
    c.strokeRect(tx - 12, ty - 12, 24, 24);
    c.beginPath();
    c.moveTo(tx - 12, ty - 12);
    c.lineTo(tx + 12, ty + 12);
    c.moveTo(tx + 12, ty - 12);
    c.lineTo(tx - 12, ty + 12);
    c.stroke();
    c.font = '14px Britti';
    c.fillText(label, tx + 17, ty - 12);
    c.restore();
  }
  function headline(c, text, x, y, width, height, mode = 0) {
    c.save();
    c.translate(x, y);
    c.font = '100px Commonsans';
    c.textBaseline = 'top';
    const w = c.measureText(text).width;
    c.scale(width / w, height / 100);
    c.lineJoin = 'round';
    if (mode % 2) {
      c.lineWidth = 3;
      c.strokeStyle = '#7500ff';
      c.strokeText(text, 0, 0);
      c.translate(-3, -3);
      c.fillStyle = '#b4ef00';
      c.fillText(text, 0, 0);
    } else {
      c.lineWidth = 1.3;
      c.strokeStyle = '#7500ff';
      c.strokeText(text, 0, 0);
    }
    c.restore();
  }
  function plan(ledger, seed) {
    const r = makeSerotoninRandom(hash(ledger.map((s) => s.key).join('/'), seed)),
      slots = Array.from({ length: ledger.length }, (_, i) => i);
    for (let i = slots.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [slots[i], slots[j]] = [slots[j], slots[i]];
    }
    const cols = 5,
      rows = Math.max(1, Math.ceil(ledger.length / cols)),
      cellH = Math.min(210, 630 / rows);
    return ledger.map((s, i) => {
      const slot = slots[i];
      return {
        ...s,
        x: 112 + (slot % cols) * 207 + (r() - 0.5) * 20,
        y: 200 + Math.floor(slot / cols) * cellH + (r() - 0.5) * 15,
        w: 142 + r() * 28,
        h: cellH - 56,
        angle: (r() - 0.5) * 0.16,
        ink: r() < 0.55
      };
    });
  }
  return { halftone, hash, stamp, tracker, headline, plan };
})();

// Part 4. Seven backgrounds adapted from TASTE.
/* Original TASTE backgrounds.js, quinn-dodoo/TASTE, GPL-3.0-only.
   AI-assisted Serotonin adaptation: colour tokens + real receipt rows only.
   Seven mode algorithms, random sequence, geometry, density, held-frame timing
   and strip displacement remain original. One instance lives for one ending. */
{
  const root = globalThis;
  // Student direction: varied word backgrounds on reload, with abrupt jumps and no trails.
  // AI support: the seven mode implementations, seeded variation and frame timing below.
  const MODES = ['redaction', 'mosaic', 'shards', 'receipts', 'scatter', 'automata', 'rain'];
  const WORDS = [
    'WANT',
    'NEED',
    'MORE',
    'OWNED',
    'DESIRE',
    'BUY',
    'REPEAT',
    'IDENTITY',
    'CONSUME',
    'REPAIR',
    'REPLACE',
    'ENOUGH?',
    'SELF',
    'WASTE',
    'TASTE'
  ];
  const PHRASES = [
    'YOU ARE WHAT YOU CONSUME',
    'THE THINGS YOU OWN END UP OWNING YOU',
    'WANT IS NOT NEED',
    'SATISFACTION EXPIRED',
    'ADD TO CART / REMOVE YOURSELF',
    'WHO AM I WITHOUT IT?',
    'DESIRE IS A LOOP',
    'REPAIR > REPLACE',
    'NEW LOOK / SAME HUNGER'
  ];
  const INKS = ['#dce3ff', '#7daaff', '#aec3ff', '#d5ff38', '#ff567e'];
  const W = 960,
    H = 540,
    TAU = Math.PI * 2;
  const wrap = (n, m) => ((n % m) + m) % m;
  // Mulberry32 by Tommy Ettinger (CC0); see THIRD_PARTY_NOTICES.md.
  function randomSource(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let n = Math.imul(state ^ (state >>> 15), state | 1);
      n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Student direction (Course foundation): random selection from arrays.
  // AI-assisted: avoid the previous mode and support repeatable seeds for checking results.
  function chooseMode(random, previous, requested) {
    if (MODES.includes(requested)) return requested;
    const choices = MODES.filter((mode) => mode !== previous);
    return choices[Math.floor(random() * choices.length)];
  }
  function readSeed(query) {
    if (query !== null && /^\d{1,10}$/.test(query)) return Number(query) >>> 0;
    return root.crypto.getRandomValues(new Uint32Array(1))[0];
  }
  function previousMode() {
    try {
      return root.sessionStorage.getItem('taste-background');
    } catch {
      return null;
    }
  }
  function rememberMode(mode) {
    try {
      root.sessionStorage.setItem('taste-background', mode);
    } catch {}
  }
  function backgroundSurface() {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    return canvas;
  }
  class TasteBackground {
    constructor(options = {}) {
      this.configureSession(options);
      this.palette = options.palette || { base: '#0019ff', inks: INKS, reverse: '#001257' };
      this.purchaseRows = options.purchaseRows || [];
      this.purchaseTotal = options.purchaseTotal ?? null;
      this.createSurfaces();
      this.time = 0;
      this.lastPaint = null;
      this.nextJump = 0;
      this.beat = -1;
      this.speed = this.range(0.65, 1.3);
      this.spacing = this.range(12, 20);
      this.items = [];
      this.initialize();
    }
    configureSession(options) {
      const params = new URLSearchParams(root.location ? root.location.search : '');
      const inputMode = options.mode || params.get('background');
      const requested = { vortex: 'shards', swarm: 'scatter' }[inputMode] || inputMode;
      this.seed = options.seed ?? readSeed(params.get('seed'));
      this.random = randomSource(this.seed);
      this.mode = chooseMode(this.random, previousMode(), requested);
      rememberMode(this.mode);
    }
    createSurfaces() {
      this.canvas = backgroundSurface();
      this.ctx = this.canvas.getContext('2d');
      this.sliceCanvas = backgroundSurface();
      this.sliceContext = this.sliceCanvas.getContext('2d');
    }
    // AI-assisted: recolouring does not initialise the mode or consume randomness.
    setPalette(palette) {
      this.palette = palette;
    }
    dispose() {
      this.canvas.width = this.canvas.height = 0;
      this.sliceCanvas.width = this.sliceCanvas.height = 0;
      this.items = [];
      this.history = [];
      this.purchaseRows = [];
    }
    range(a, b) {
      return a + this.random() * (b - a);
    }
    pick(list) {
      return list[Math.floor(this.random() * list.length)];
    }
    // AI-assisted: derive repeatable values from the seed for each beat and text fragment.
    hash(n) {
      let h = Math.imul((n | 0) ^ this.seed, 1597334677);
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
    }
    // Initialise only the selected mode; loops build its words, tiles or streams.
    initialize() {
      const initializers = {
        redaction: 'initRedaction',
        mosaic: 'initMosaic',
        shards: 'initShards',
        receipts: 'initReceipts',
        scatter: 'initScatter',
        automata: 'initAutomata',
        rain: 'initRain'
      };
      this[initializers[this.mode]]();
    }
    initRedaction() {
      for (let y = -16, row = 0; y < H + 30; y += this.spacing, row++) {
        let x = this.range(-90, 0);
        while (x < W) {
          const word = this.pick(WORDS),
            width = word.length * 6 + 8;
          this.items.push({ x, y, width, word, row });
          x += width;
        }
      }
    }
    initMosaic() {
      this.message = this.pick(PHRASES) + ' / ' + this.pick(PHRASES) + ' / ';
      this.tile = Math.floor(this.range(11, 17));
    }
    initShards() {
      for (let i = 0; i < 32; i++)
        this.items.push({
          width: this.range(90, 230),
          rows: Math.floor(this.range(3, 10)),
          phrase: this.pick(PHRASES)
        });
    }
    initReceipts() {
      for (let x = -40; x < W; x += this.range(95, 170)) {
        this.items.push({
          x,
          width: this.range(80, 145),
          offset: this.range(0, H),
          phase: this.range(0, TAU),
          phrase: this.pick(PHRASES)
        });
      }
    }
    initScatter() {
      for (let i = 0; i < 480; i++)
        this.items.push({ x: this.range(0, W), y: this.range(0, H), word: this.pick(WORDS) });
    }
    // Set up cellular automata with rules 30, 90, 110 or 150.
    initAutomata() {
      this.columns = 96;
      this.rows = 54;
      this.generation = -1;
      this.rule = this.pick([30, 90, 110, 150]);
      this.cells = Array.from({ length: this.columns }, () => (this.random() < 0.25 ? 1 : 0));
      this.history = [];
      for (let i = 0; i < this.rows; i++) this.stepCells();
    }
    initRain() {
      for (let i = 0; i < 125; i++)
        this.items.push({
          x: this.range(0, W),
          y: this.range(0, H),
          speed: this.range(18, 65),
          length: this.range(90, 300),
          word: this.pick(PHRASES),
          alpha: this.range(0.25, 0.7)
        });
    }
    // AI-assisted: calculate each cell from its neighbours and retain recent rows.
    stepCells() {
      const cells = this.cells,
        n = cells.length;
      this.cells = cells.map(
        (cell, i) => (this.rule >> (cells[(i + n - 1) % n] * 4 + cell * 2 + cells[(i + 1) % n])) & 1
      );
      // Occasionally flip a cell to keep the pattern active.
      if (this.random() < 0.28) this.cells[Math.floor(this.random() * n)] ^= 1;
      this.history.unshift(this.cells);
      this.history.length = Math.min(this.rows, this.history.length);
    }
    // Student direction: hard, stuttering changes rather than smooth or ghost-like movement.
    // AI-assisted: hold each frame, clear to solid blue and displace strips from that frame.
    draw(target, width, height, now) {
      if (this.lastPaint === null || now >= this.nextJump) this.paintFrame(now);
      target.save();
      target.imageSmoothingEnabled = false;
      target.drawImage(this.canvas, 0, 0, width, height);
      target.restore();
    }
    paintFrame(now) {
      this.beat++;
      this.time = this.beat * 0.31;
      this.lastPaint = now;
      const hold = this.beat % 11 === 7 ? 165 : 48 + this.hash(this.beat * 971) * 62;
      this.nextJump = now + hold / this.speed;
      this.clearFrame();
      this[this.mode]();
      this.ctx.globalAlpha = 1;
      this.cutStrips();
    }
    clearFrame() {
      // Opaque reset: no trails survive between the held frames.
      const c = this.ctx;
      c.globalAlpha = 1;
      c.fillStyle = this.palette.base;
      c.fillRect(0, 0, W, H);
      c.textBaseline = 'top';
      c.font = '10px Britti, sans-serif';
    }
    cutStrips() {
      // Copy from the current frame only: displaced strips never leave a ghost.
      const c = this.ctx,
        tick = this.beat * 2017;
      this.sliceContext.drawImage(this.canvas, 0, 0);
      for (let i = 0; i < 5; i++) {
        const y = Math.floor(this.hash(tick + i * 7) * (H - 28));
        const height = 3 + Math.floor(this.hash(tick + i * 7 + 1) * 22);
        const shift = Math.round((this.hash(tick + i * 7 + 2) - 0.5) * 360);
        c.fillStyle = this.palette.base;
        c.fillRect(0, y, W, height);
        c.drawImage(this.sliceCanvas, 0, y, W, height, shift, y, W, height);
      }
    }
    // Redaction: reveal or cover word groups, then shift their rows on each beat.
    redaction() {
      const sparse = Math.floor(this.beat / 6) % 3 === 1;
      for (const [i, item] of this.items.entries()) {
        const group = Math.floor(item.x / 140) + Math.floor(item.y / 55) * 11;
        const state = this.hash(group * 379 + this.beat * 151);
        if (state < (sparse ? 0.65 : 0.18) || this.hash(i + this.beat * 109) < 0.14) continue;
        this.paintRedactedWord(item, i, state);
      }
    }
    paintRedactedWord(item, i, state) {
      const c = this.ctx,
        beat = this.beat;
      const x = Math.round(item.x + (this.hash(item.row * 37 + beat * 71) - 0.5) * 105),
        y = Math.round(item.y);
      const ink =
        this.hash(i + beat * 29) > 0.94 ? this.palette.inks[3 + (i % 2)] : this.palette.inks[i % 3];
      c.globalAlpha = state > 0.65 ? 0.8 : 0.5;
      c.fillStyle = ink;
      if (state > 0.5) {
        c.fillRect(x, y, item.width - 2, 11);
        c.fillStyle = this.palette.reverse;
      }
      c.fillText(item.word, x + 2, y + 1);
    }
    // Mosaic: form character tiles and break the grid with gaps and row offsets.
    mosaic() {
      const dense = Math.floor(this.beat / 5) % 3 === 0;
      const size = this.tile + (dense ? 3 : 0);
      this.ctx.font = `${size - 1}px Britti, sans-serif`;
      for (let row = 0; row < H / size; row++) {
        for (let col = -12; col < W / (size * 0.66) + 12; col++)
          this.mosaicCell(row, col, size, dense);
      }
    }
    mosaicCell(row, col, size, dense) {
      const group = Math.floor(col / 9) + Math.floor(row / 4) * 97;
      const block = this.hash(group * 337 + this.beat * 139);
      if (block < (dense ? 0.15 : 0.56) || this.hash(row * 701 + col + this.beat * 17) < 0.08)
        return;
      this.paintMosaicCell(row, col, size, group, block);
    }
    paintMosaicCell(row, col, size, group, block) {
      const c = this.ctx,
        beat = this.beat;
      const shift = Math.round((this.hash(row * 59 + beat * 103) - 0.5) * 18) * size * 0.66;
      const x = Math.round(col * size * 0.66 + shift),
        y = row * size;
      const index = row * 137 + col,
        accent = this.hash(group + beat * 41) > 0.92;
      c.globalAlpha = block > 0.8 ? 0.8 : 0.55;
      c.fillStyle = accent ? this.palette.inks[3 + (col & 1)] : this.palette.inks[wrap(index, 3)];
      c.fillRect(x, y, size * 0.66 - 1, size - 1);
      c.fillStyle = this.palette.reverse;
      c.fillText(this.message[wrap(index + beat * 13, this.message.length)], x, y);
    }
    // Shards: clip paragraph fragments and snap them to new positions.
    shards() {
      this.ctx.font = '9px Britti, sans-serif';
      for (const [i, fragment] of this.items.entries()) {
        const key = i * 977 + this.beat * 211;
        if (this.hash(key) >= 0.2) this.paintShard(fragment, i, key);
      }
    }
    paintShard(fragment, index, key) {
      const c = this.ctx;
      const x = Math.floor((this.hash(key + 1) * W) / 24) * 24 - 48;
      const y = Math.floor((this.hash(key + 2) * H) / 12) * 12;
      c.save();
      c.beginPath();
      c.rect(x, y, fragment.width, fragment.rows * 11);
      c.clip();
      for (let row = 0; row < fragment.rows; row++)
        this.paintShardRow(fragment, index, key, row, x, y);
      c.restore();
    }
    paintShardRow(fragment, index, key, row, x, y) {
      const c = this.ctx;
      c.globalAlpha = 0.55 + this.hash(key + row + 3) * 0.3;
      c.fillStyle = row === 0 && index % 7 === 0 ? this.palette.inks[3] : this.palette.inks[0];
      const shift = this.hash(key + row * 17) > 0.7 ? 36 : 0;
      c.fillText(fragment.phrase + ' / ' + fragment.phrase, x - shift, y + row * 11);
    }
    // Receipts: repeat columns with stepped vertical movement and sideways tears.
    receipts() {
      const c = this.ctx;
      for (const [i, strip] of this.items.entries()) {
        c.save();
        c.beginPath();
        c.rect(strip.x, 0, strip.width, H);
        c.clip();
        for (let row = -3; row < 42; row++) this.receiptRow(strip, i, row);
        c.restore();
      }
    }
    receiptRow(strip, index, row) {
      const y = Math.round(wrap(row * 17 + strip.offset + this.beat * 34, H + 48) - 24);
      const tear = Math.sin(y * 0.035 + this.time + strip.phase);
      if (tear < -0.65) return;
      const shift = Math.round((this.hash(index * 311 + row + this.beat * 67) - 0.5) * 90);
      this.paintReceiptRow(strip, index, row, y, tear, shift);
    }
    paintReceiptRow(strip, index, row, y, tear, shift) {
      const c = this.ctx;
      c.globalAlpha = 0.28 + (tear + 1) * 0.15;
      c.fillStyle = row % 9 === 0 ? this.palette.inks[3] : this.palette.inks[1];
      c.fillRect(strip.x + shift, y, strip.width - 3, 14);
      c.fillStyle = this.palette.reverse;
      c.font = '9px Britti, sans-serif';
      const text =
        row % 9 === 0
          ? this.purchaseTotal === null
            ? `TOTAL: ${String(Math.floor(this.time) + index * 73).padStart(5, '0')}`
            : `TOTAL: ${new Intl.NumberFormat('vi-VN').format(this.purchaseTotal)} VND`
          : this.purchaseRows.length
            ? this.purchaseRows[wrap(index + row, this.purchaseRows.length)]
            : strip.phrase;
      c.fillText(text, strip.x + shift + 3, y + 2);
    }
    // Student direction: scattered words should jerk, with no swirling movement or trails.
    // Scatter: shift words on each held frame and clear their previous positions.
    scatter() {
      this.ctx.font = '8px Britti, sans-serif';
      for (const [i, point] of this.items.entries()) {
        const key = i * 131 + this.beat * 997;
        if (this.hash(key) >= 0.24) this.paintScatterWord(point, i, key);
      }
    }
    paintScatterWord(point, index, key) {
      const c = this.ctx,
        beat = this.beat;
      const x = Math.round(wrap(point.x + (this.hash(key + 1) - 0.5) * 270, W));
      const y = Math.round(wrap(point.y + (this.hash(key + 2) - 0.5) * 130, H));
      c.globalAlpha = index % 3 === 0 ? 0.85 : 0.55;
      c.fillStyle = index % 37 === 0 ? this.palette.inks[3] : this.palette.inks[0];
      c.fillText(beat % 4 === 0 ? WORDS[(index + beat) % WORDS.length] : point.word, x, y);
    }
    // Automata: turn the evolving cell history into a field of letters and blocks.
    automata() {
      while (this.generation < this.beat * 3) {
        this.stepCells();
        this.generation++;
      }
      this.ctx.font = '8px Britti, sans-serif';
      for (let row = 0; row < this.history.length; row++) {
        for (let col = 0; col < this.columns; col++) {
          if (this.history[row][col]) this.paintAutomatonCell(row, col);
        }
      }
    }
    paintAutomatonCell(row, col) {
      const c = this.ctx,
        x = col * 10,
        y = row * 10;
      c.globalAlpha = 0.2 + (1 - row / this.rows) * 0.4;
      c.fillStyle = row % 17 === 0 ? this.palette.inks[3] : this.palette.inks[1];
      if ((col + row) % 5 === 0) c.fillRect(x, y, 8, 8);
      else c.fillText('WANTMORE'[(row + col) % 8], x, y);
    }
    // Rain: wrap phrase fragments into streams that move in discrete steps.
    rain() {
      this.ctx.font = '6px Britti, sans-serif';
      for (const stream of this.items) {
        for (let row = 0; row < stream.length / 8; row++) this.paintRainRow(stream, row);
      }
    }
    paintRainRow(stream, row) {
      const c = this.ctx;
      const y = Math.round(
        wrap(stream.y + this.beat * stream.speed * 0.8 - row * 8, H + stream.length) - stream.length
      );
      const x = Math.round(
        stream.x + (this.hash(Math.floor(stream.x) + this.beat * 17) - 0.5) * 45
      );
      c.globalAlpha = stream.alpha * (1 - (row * 8) / stream.length);
      c.fillStyle = row === 0 ? this.palette.inks[3] : this.palette.inks[0];
      const offset = wrap(row * 3 + Math.floor(this.time * 0.4), stream.word.length);
      c.fillText((stream.word + stream.word).slice(offset, offset + 3), x, y);
    }
  }
  TasteBackground.MODES = MODES;
  TasteBackground.randomSource = randomSource;
  TasteBackground.chooseMode = chooseMode;
  root.TasteBackground = TasteBackground;
  if (typeof module !== 'undefined') module.exports = TasteBackground;
}

// Part 5. Receipt colours.
/* AI assisted adaptation: read the existing Serotonin CSS palette once per visit.
   Independent colour randomness never resets TASTE's pattern random generator. */
window.SerotoninEndingPalette = (() => {
  const names = ['pink', 'purple', 'blue'];
  // Read the current shop colours once for the receipt.
  function colours() {
    const css = getComputedStyle(document.documentElement),
      read = (name) => css.getPropertyValue(name).trim();
    return {
      yellow: read('--yellow'),
      pink: read('--pink'),
      green: read('--lime'),
      blue: read('--blue'),
      purple: read('--purple'),
      cream: read('--cream'),
      ink: read('--ink')
    };
  }
  // Map the selected accent to the photo treatment.
  function treatment(name, c = colours()) {
    return { name, base: c[name], inks: Array(5).fill('#ffffff'), reverse: c[name] };
  }
  // Avoid repeating the previous receipt palette in this browser session.
  function choose(seed) {
    const requested = new URLSearchParams(location.search).get('palette');
    if (names.includes(requested)) return requested;
    let previous;
    try {
      previous = sessionStorage.getItem('serotonin-ending-palette');
    } catch {}
    const options = names.filter((n) => n !== previous),
      rnd = makeSerotoninRandom(seed ^ 0x71dba4);
    const name = options[Math.floor(rnd() * options.length)];
    try {
      sessionStorage.setItem('serotonin-ending-palette', name);
    } catch {}
    return name;
  }
  return { names, colours, treatment, choose };
})();

// Part 6. Shopping excitement meter.
/* Every successful add peaks the meter; its continuous pink fill rises smoothly
   and follows the decay on the shared live session clock. */
window.createSerotoninSatisfaction = function () {
  const bar = document.getElementById('serotonin-level');
  const fill = document.getElementById('serotonin-fill');
  const baseline = 18,
    decay = 11;
  let value = baseline,
    adds = 0,
    elapsed = 0,
    rising = false,
    riseSerial = 0;
  function render(force = false) {
    if (!rising || force) fill.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
    bar.setAttribute('aria-valuenow', String(Math.round(value)));
    bar.setAttribute(
      'aria-valuetext',
      `${Math.round(value)} out of 100. Fictional shopping excitement.`
    );
  }
  return {
    add() {
      const serial = ++riseSerial;
      adds++;
      value = 100;
      rising = true;
      fill.style.transitionDuration = '180ms';
      render(true);
      // Let the short rise reach its peak, then smoothly join the already-decaying value.
      const finishRise = () =>
        requestAnimationFrame(() => {
          if (serial !== riseSerial) return;
          rising = false;
          fill.style.transitionDuration = '110ms';
          render();
        });
      const transition = fill.getAnimations().find((a) => a.transitionProperty === 'clip-path');
      if (transition) transition.finished.then(finishRise).catch(finishRise);
      else finishRise();
    },
    // AI assisted in calculating decay per second without depending on frame rate.
    tick(ms) {
      elapsed += ms;
      if (adds) value = Math.max(baseline, value - (decay * ms) / 1000);
      render();
    },
    // Reset both the visible meter and any pending rise animation.
    reset() {
      riseSerial++;
      rising = false;
      value = baseline;
      adds = 0;
      elapsed = 0;
      render(true);
    },
    get state() {
      return { value, adds, elapsed, decay };
    }
  };
};

// Part 7. Receipt composition, product dissolution and export.
/* Student direction: restore TASTE's tongue / hard-cut objects / square pointers.
   AI assisted: adapt original settings.js, objects.js, assets.js and pointers.js
   to confirmed order snapshots; cache palette-specific halftones, recolour backgrounds and
   manage one background instance per visit. No foreground typography layer. */
window.createSerotoninReceipt = function (model, onDissolve = () => {}) {
  const cfg = SEROTONIN_CONFIG,
    W = 1920,
    H = 1080;
  const fmt = new Intl.NumberFormat('vi-VN').format;
  const region = [
    [0.35, 0.48],
    [0.65, 0.48],
    [0.62, 0.78],
    [0.55, 0.86],
    [0.45, 0.86],
    [0.35, 0.78]
  ];
  const pose = { x: 960, y: 530, w: 0, h: 1080 };
  let sketch,
    ready = false,
    loaded = false,
    active = false,
    paused = false;
  let time = 0,
    last = 0,
    run = 0,
    ledger = [],
    objects = [],
    pointers = [],
    order = [],
    cursor = 0;
  let images = {},
    prints = {},
    endpoints = {},
    tongue,
    tonguePrint,
    photoKeys = new Set(),
    seed = 1,
    total = 0,
    units = 0;
  let rnd,
    bg,
    colours,
    paletteName,
    moves = 0,
    seen = new Set(),
    backgroundInstances = 0;
  const dissolved = new Set(),
    masks = {};
  let dissolves = [],
    stillObjects = [];
  const range = (a, b) => a + (b - a) * rnd();
  function shuffle(values) {
    const a = [...values];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function surface(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  function nextLine(excluding) {
    for (let tries = 0; tries < order.length; tries++) {
      const s = order[cursor++ % order.length];
      if (!excluding.some((o) => o.line.key === s.key)) return s;
    }
    return order[cursor++ % order.length];
  }
  // Original TASTE: 170–320 px, sqrt distribution, 360 px jumps, 100 candidates.
  // Labels reserve vertical space; the central tongue area remains empty of products.
  // AI assisted in scoring candidate positions to reduce product overlap.
  function locate(o, others) {
    const img = images[o.line.id],
      edge = 170 + Math.sqrt(rnd()) * 150,
      ratio = img.width / img.height;
    o.w = ratio >= 1 ? edge : edge * ratio;
    o.h = ratio >= 1 ? edge / ratio : edge;
    let best,
      score = -Infinity;
    for (let k = 0; k < 100; k++) {
      const left = rnd() < 0.5;
      const x = range(
        (left ? 24 : 1280) + Math.max(230, o.w) / 2,
        (left ? 640 : 1896) - Math.max(230, o.w) / 2
      );
      const y = range(94 + o.h / 2, 895 - o.h / 2);
      let mark = Number.isFinite(o.x) && Math.hypot(x - o.x, y - o.y) < 360 ? -4 : 0;
      for (const n of others) {
        const a = Math.max(
          0,
          (Math.max(230, o.w) + Math.max(230, n.w)) / 2 + 12 - Math.abs(x - n.x)
        );
        const b = Math.max(0, (o.h + n.h) / 2 + 94 - Math.abs(y - n.y));
        mark -= (a * b) / Math.max(1, Math.min(o.w * o.h, n.w * n.h));
      }
      if (mark > score) {
        score = mark;
        best = { x: Math.round(x), y: Math.round(y) };
      }
      if (mark === 0) break;
    }
    Object.assign(o, best);
    o.next = time + range(180, 300);
    o.showAt = time + range(35, 65);
  }
  function anchor() {
    const edge = Math.floor(rnd() * region.length),
      a = region[edge],
      b = region[(edge + 1) % region.length];
    const u = Math.sqrt(rnd()) * 0.82,
      v = rnd();
    return {
      x: pose.x + ((1 - u) * 0.5 + u * ((1 - v) * a[0] + v * b[0]) - 0.5) * pose.w,
      y: pose.y + ((1 - u) * 0.67 + u * ((1 - v) * a[1] + v * b[1]) - 0.5) * pose.h
    };
  }
  function newPointer(index) {
    return {
      objectIndex: index,
      anchor: anchor(),
      size: range(38, 84),
      visible: true,
      showAt: 0,
      changeAt: time + range(300, 480)
    };
  }
  function updatePointers() {
    for (const p of pointers) {
      if (p.visible && time >= p.changeAt) {
        p.visible = false;
        p.showAt = time + 45;
      }
      if (!p.visible && time >= p.showAt) {
        const available = objects
          .map((_, i) => i)
          .filter(
            (i) => time >= objects[i].showAt && (objects.length === 1 || i !== p.objectIndex)
          );
        if (!available.length) continue;
        p.objectIndex = available[Math.floor(rnd() * available.length)];
        p.anchor = anchor();
        p.size = range(38, 84);
        p.visible = rnd() > 0.12;
        p.showAt = time + 45;
        p.changeAt = time + 480 * range(0.8, 1.2);
      }
    }
  }
  function update() {
    // Mode, seed and colour treatment stay fixed until a new visit.
    if (model.reduced || paused) return;
    objects.forEach((o, index) => {
      if (time < o.next || dissolves.some((d) => d.key === o.line.key)) return;
      o.line = nextLine(objects.filter((n) => n !== o));
      locate(
        o,
        objects.filter((n) => n !== o)
      );
      moves++;
      for (const p of pointers)
        if (p.objectIndex === index) {
          p.visible = false;
          p.showAt = o.showAt + 45;
          p.changeAt = p.showAt;
        }
    });
    updatePointers();
  }
  // True dot-screen halftone: source luminance controls circle area; original
  // transparency masks the print. Cache each ink pair, never recolour per frame.
  function screenPrint(image, paper, ink, edge = 320, pitch = 4) {
    const scale = Math.min(1, edge / Math.max(image.width, image.height));
    const w = Math.round(image.width * scale),
      h = Math.round(image.height * scale);
    const c = surface(w, h),
      x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(image, 0, 0, w, h);
    const data = x.getImageData(0, 0, w, h).data;
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = paper;
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = ink;
    const half = Math.floor(pitch / 2);
    for (let y = half; y < h; y += pitch)
      for (let xx = half; xx < w; xx += pitch) {
        const i = (y * w + xx) * 4;
        if (data[i + 3] < 10) continue;
        const light = (data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722) / 255;
        x.beginPath();
        x.arc(xx, y, pitch * 0.64 * Math.sqrt(1 - light), 0, Math.PI * 2);
        x.fill();
      }
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(image, 0, 0, w, h);
    x.globalCompositeOperation = 'source-over';
    return c;
  }
  function solidEndpoint(image) {
    const c = surface(80, 80),
      x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(image, 0, 0, 80, 80);
    const d = x.getImageData(0, 0, 80, 80).data;
    let best = { x: 0.5, y: 0.5 },
      score = Infinity;
    for (let y = 0; y < 80; y += 2)
      for (let xx = 0; xx < 80; xx += 2) {
        const i = (y * 80 + xx) * 4,
          n = (xx / 80 - 0.5) ** 2 + (y / 80 - 0.5) ** 2;
        if (d[i + 3] > 200 && Math.min(d[i], d[i + 1], d[i + 2]) < 220 && n < score) {
          score = n;
          best = { x: xx / 80, y: y / 80 };
        }
      }
    return best;
  }
  function drawObject(c, o, all = false) {
    if (!all && (time < o.showAt || dissolved.has(o.line.key))) return;
    const s = o.line;
    seen.add(s.key);
    c.drawImage(
      photoKeys.has(s.key) ? images[s.id] : prints[s.id][paletteName],
      o.x - o.w / 2,
      o.y - o.h / 2,
      o.w,
      o.h
    );
  }
  function drawLabel(c, o, all = false) {
    if (!all && (time < o.showAt || dissolved.has(o.line.key))) return;
    const s = o.line,
      labelWidth = Math.max(230, o.w);
    c.save();
    c.textAlign = 'center';
    c.textBaseline = 'top';
    const top = o.y + o.h / 2 + 5;
    c.fillStyle = colours.cream;
    c.fillRect(o.x - labelWidth / 2, top, labelWidth, 74);
    c.strokeStyle = colours.purple;
    c.lineWidth = 2;
    c.strokeRect(o.x - labelWidth / 2, top, labelWidth, 74);
    c.fillStyle = colours.purple;
    c.font = 'bold 18px Britti';
    c.fillText(s.name, o.x, top + 5, labelWidth - 12);
    c.fillStyle = colours.ink;
    c.font = '15px Britti';
    c.fillText(
      `${s.orderId}.${s.index} · ×${s.quantity} · ${fmt(s.unitPrice)} ea.`,
      o.x,
      top + 29,
      labelWidth - 12
    );
    c.font = 'bold 18px Britti';
    c.fillText(
      `${fmt(s.lineTotal)} VND${s.discount ? ' · voucher applied' : ''}`,
      o.x,
      top + 50,
      labelWidth - 12
    );
    c.restore();
  }
  // A clicked cutout splits into smaller square cells, then returns elsewhere.
  // AI assisted in preserving each purchased item while moving its next appearance.
  function dissolve(o) {
    if (!active || model.endingStage !== 'receipt' || dissolved.has(o.line.key)) return;
    dissolved.add(o.line.key);
    onDissolve();
    dissolves.push({
      key: o.line.key,
      object: o,
      start: performance.now(),
      x: o.x - o.w / 2,
      y: o.y - o.h / 2,
      w: o.w,
      h: o.h
    });
    document.getElementById('a11y-status').textContent =
      o.line.name + ' is moving to another spot.';
    sketch.loop();
    sketch.redraw();
  }
  // AI assisted in subdividing the clicked image into progressively smaller coloured cells.
  function drawDissolves(c) {
    const now = performance.now(),
      duration = model.reduced ? 180 : 1700;
    c.save();
    dissolves = dissolves.filter((d) => {
      const t = Math.min(1, (now - d.start) / duration);
      if (t === 1) {
        locate(
          d.object,
          visibleObjects().filter((o) => o !== d.object)
        );
        d.object.showAt = time;
        d.object.next = time + 900;
        dissolved.delete(d.key);
        for (const p of pointers) {
          p.visible = true;
          p.showAt = time;
          p.changeAt = time + 500;
        }
        return false;
      }
      if (model.reduced) return true;
      const mask = masks[d.object.line.id],
        inks = [colours.pink, colours.blue, colours.green, colours.yellow, '#ffffff'];
      const size = [40, 20, 10, 5, 2.5][Math.min(4, Math.floor(t * 5))];
      for (let y = 0; y < d.h; y += size)
        for (let x = 0; x < d.w; x += size) {
          const mx = Math.min(79, Math.floor(((x + size / 2) / d.w) * 80)),
            my = Math.min(79, Math.floor(((y + size / 2) / d.h) * 80));
          if (mask[(my * 80 + mx) * 4 + 3] < 30) continue;
          const noise = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
          if (t > 0.65 && Math.abs(noise) < (t - 0.65) / 0.35) continue;
          const block = Math.floor(x / 40) + Math.floor(y / 40) * 13,
            drift = Math.max(0, t - 0.35) * 28;
          c.globalAlpha = Math.min(1, (1 - t) * 3);
          c.fillStyle = inks[(block + Math.floor(x / size) + Math.floor(y / size)) % inks.length];
          c.fillRect(
            d.x + x + Math.sin(block * 4.7) * drift,
            d.y + y + Math.cos(block * 2.3) * drift,
            size * 0.82,
            size * 0.82
          );
        }
      return true;
    });
    c.restore();
  }
  function visibleObjects() {
    return model.reduced ? stillObjects : objects;
  }
  function hitObject(x, y) {
    return visibleObjects()
      .slice()
      .reverse()
      .find((o) => {
        if (dissolved.has(o.line.key) || (!model.reduced && time < o.showAt)) return false;
        const u = (x - o.x + o.w / 2) / o.w,
          v = (y - o.y + o.h / 2) / o.h;
        return (
          u >= 0 &&
          u < 1 &&
          v >= 0 &&
          v < 1 &&
          masks[o.line.id][(Math.floor(v * 80) * 80 + Math.floor(u * 80)) * 4 + 3] > 30
        );
      });
  }
  // Animate the original photo and its tracking points with the same stepped tilt.
  function tongueAngle() {
    if (model.reduced) return 0;
    // Hard cuts with brief overshoots and uneven holds, matching TASTE's stepped motion.
    const beat = time % 2200,
      poses = [
        [0, 0],
        [300, 0.07],
        [410, 0.05],
        [850, -0.075],
        [960, -0.055],
        [1450, 0.035],
        [1560, 0.025],
        [1900, 0]
      ];
    for (let i = poses.length - 1; i >= 0; i--) if (beat >= poses[i][0]) return poses[i][1];
    return 0;
  }
  function movingAnchor(a) {
    const angle = tongueAngle(),
      x = a.x - pose.x,
      y = a.y - pose.y;
    return {
      x: pose.x + x * Math.cos(angle) - y * Math.sin(angle),
      y: pose.y + x * Math.sin(angle) + y * Math.cos(angle)
    };
  }
  function drawPointer(c, p, o, all = false) {
    if (!all && (!p.visible || time < o.showAt || dissolved.has(o.line.key))) return;
    const a = movingAnchor(p.anchor),
      ep = endpoints[o.line.id],
      bx = o.x + (ep.x - 0.5) * o.w,
      by = o.y + (ep.y - 0.5) * o.h;
    const half = p.size / 2,
      reach = Math.max(Math.abs(bx - a.x), Math.abs(by - a.y), 1);
    c.save();
    c.strokeStyle = colours.yellow;
    c.fillStyle = colours.yellow;
    c.lineWidth = 3.2;

    c.beginPath();
    c.moveTo(a.x + ((bx - a.x) * half) / reach, a.y + ((by - a.y) * half) / reach);
    c.lineTo(bx, by);
    c.stroke();
    c.fillRect(bx - 2, by - 2, 4, 4);
    c.lineWidth = 2.8;
    c.strokeRect(a.x - half, a.y - half, p.size, p.size);
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(a.x - half, a.y - half);
    c.lineTo(a.x + half, a.y + half);
    c.moveTo(a.x + half, a.y - half);
    c.lineTo(a.x - half, a.y + half);
    c.stroke();
    c.font = '16px Britti';
    c.textAlign = 'left';
    c.fillText(`${o.line.orderId}.${o.line.index}`, a.x + half + 4, a.y - half);
    c.restore();
  }
  function exportObjects() {
    const rows = Math.max(1, Math.ceil(ledger.length / 4)),
      cellH = 850 / rows;
    return ledger.map((line, i) => {
      const r = makeSerotoninRandom(line.key),
        x = [168, 448, 1472, 1752][i % 4],
        y = 80 + cellH / 2 + Math.floor(i / 4) * cellH;
      const image = images[line.id],
        edge = Math.max(40, Math.min(230, cellH - 85)),
        scale = edge / Math.max(image.width, image.height);
      return {
        line,
        x,
        y,
        w: image.width * scale,
        h: image.height * scale,
        showAt: 0,
        pointer: {
          anchor: { x: 810 + r() * 270, y: 610 + r() * 220 },
          size: 34 + r() * 20,
          visible: true
        }
      };
    });
  }
  // AI assisted in fitting order details around the original TASTE tongue composition.
  function render(c, all = false) {
    if (!bg || !tonguePrint) return;
    // Saving never advances animation/randomness. Background remains internally generative in draw().
    bg.draw(c, W, H, all || model.reduced || paused ? (bg.lastPaint ?? 0) : time);
    const list = all ? exportObjects() : visibleObjects();
    if (!all) drawDissolves(c);
    for (const o of list)
      if (all || !dissolved.has(o.line.key)) drawObject(c, o, all || model.reduced);
    c.save();
    c.translate(pose.x, pose.y);
    c.rotate(tongueAngle());
    c.drawImage(tonguePrint, -pose.w / 2, -pose.h / 2, pose.w, pose.h);
    c.restore();
    if (all || model.reduced) {
      for (const o of list)
        if (all || !dissolved.has(o.line.key)) drawPointer(c, o.pointer, o, true);
    } else {
      for (const p of pointers) drawPointer(c, p, objects[p.objectIndex]);
    }
    // Receipt labels sit above other side cutouts so a jumping image cannot erase a price.
    for (const o of list)
      if (all || !dissolved.has(o.line.key)) drawLabel(c, o, all || model.reduced);
    // Functional receipt framing only. Intentionally no SerotoninPrint.headline / TASTE typography.
    c.save();
    c.fillStyle = colours.purple;
    c.fillRect(0, 0, W, 68);
    c.fillRect(0, 1000, W, 80);
    c.fillStyle = colours.cream;
    c.font = '31px Commonsans';
    c.fillText('Your receipt', 72, 44);
    c.textAlign = 'right';
    c.font = '21px Britti';
    c.fillText(
      `${model.orders.length} ${model.orders.length === 1 ? 'order' : 'orders'} · ${units} ${units === 1 ? 'item' : 'items'} · ${fmt(total)} VND`,
      1848,
      43
    );
    c.textAlign = 'left';
    c.font = '21px Britti';
    c.fillText('Click an item. It dissolves, then returns elsewhere.', 72, 1048);
    if (!ledger.length) {
      c.fillStyle = colours.cream;
      c.fillRect(65, 370, 470, 190);
      c.fillStyle = colours.purple;
      c.font = '32px Commonsans';
      c.fillText('No confirmed purchases.', 88, 418);
      c.font = '21px Britti';
      c.fillText('Total: 0 VND', 88, 465);
    }
    c.restore();
  }
  // Release cached canvases when a visit ends or a new receipt starts.
  function clearResources() {
    bg?.dispose();
    bg = null;
    tonguePrint = null;
    tongue = null;
    photoKeys.clear();
    dissolved.clear();
    dissolves = [];
    stillObjects = [];
    for (const key of Object.keys(masks)) delete masks[key];
    for (const pair of Object.values(prints))
      for (const c of Object.values(pair)) {
        c.width = c.height = 0;
      }
    images = {};
    prints = {};
    endpoints = {};
    objects = [];
    pointers = [];
    seen.clear();
  }
  sketch = new p5((p) => {
    p.setup = () => {
      p.pixelDensity(1);
      const canvas = p.createCanvas(W, H).parent('receipt-stage');
      canvas.elt.addEventListener('pointerdown', (e) => {
        const box = canvas.elt.getBoundingClientRect(),
          o = hitObject(
            ((e.clientX - box.left) * W) / box.width,
            ((e.clientY - box.top) * H) / box.height
          );
        if (o) dissolve(o);
      });
      canvas.elt.addEventListener('pointermove', (e) => {
        const box = canvas.elt.getBoundingClientRect();
        canvas.elt.style.cursor = hitObject(
          ((e.clientX - box.left) * W) / box.width,
          ((e.clientY - box.top) * H) / box.height
        )
          ? 'pointer'
          : 'default';
      });
      document.getElementById('receipt-stage').addEventListener('keydown', (e) => {
        if (e.target !== e.currentTarget || !['Enter', ' '].includes(e.key)) return;
        e.preventDefault();
        const o = visibleObjects().find(
          (o) => !dissolved.has(o.line.key) && (model.reduced || time >= o.showAt)
        );
        if (o) dissolve(o);
      });
      p.frameRate(30);
      ready = true;
      p.noLoop();
    };
    p.draw = () => {
      if (!active || !loaded) return;
      const now = performance.now();
      if (!paused && !model.reduced) time += Math.min(100, now - last);
      last = now;
      update();
      render(p.drawingContext);
      if ((paused || model.reduced) && !dissolves.length) p.noLoop();
    };
  });
  // A receipt keeps one palette and pattern until the next visit.
  return {
    async start(lines, { defer = false } = {}) {
      const token = ++run;
      active = loaded = false;
      sketch.noLoop();
      clearResources();
      ledger = lines.map((s) => ({ ...s }));
      seed = model.seed;
      rnd = makeSerotoninRandom(SerotoninPrint.hash(ledger.map((s) => s.key).join('/'), seed));
      time = moves = cursor = 0;
      paused = false;
      total = ledger.reduce((n, s) => n + s.lineTotal, 0);
      units = ledger.reduce((n, s) => n + s.quantity, 0);
      colours = SerotoninEndingPalette.colours();
      paletteName = SerotoninEndingPalette.choose(seed);
      order = shuffle(ledger);
      const loadedTongue = await SerotoninAssets.image('assets/redesign/Tongue.PNG');
      const loadedImages = await Promise.all(
        [...new Set(ledger.map((s) => s.id))].map(async (id) => [
          id,
          await SerotoninAssets.image(
            `assets/redesign/${ledger.find((s) => s.id === id).image}.webp`
          )
        ])
      );
      if (token !== run || model.phase !== 'ending') return;
      tongue = loadedTongue;
      pose.w = (pose.h * tongue.width) / tongue.height;
      tonguePrint = tongue;
      // Stable per-purchase mixture, shared by animated positions and PNG export.
      // Shuffle uses the visit/purchase seed; two or more lines always include both.
      photoKeys = new Set(order.filter((_, i) => i % 2 === 1).map((s) => s.key));
      for (const [id, image] of loadedImages) {
        const mask = surface(80, 80).getContext('2d');
        mask.drawImage(image, 0, 0, 80, 80);
        masks[id] = mask.getImageData(0, 0, 80, 80).data;
        images[id] = image;
        prints[id] = {
          pink: screenPrint(image, '#ffffff', colours.blue),
          purple: screenPrint(image, '#ffffff', colours.green),
          blue: screenPrint(image, '#ffffff', colours.yellow)
        };
        endpoints[id] = solidEndpoint(image);
      }
      bg = new TasteBackground({
        seed,
        palette: SerotoninEndingPalette.treatment(paletteName, colours),
        purchaseTotal: total,
        purchaseRows: ledger.map((s) => `${s.quantity}x ${s.name} / ${fmt(s.lineTotal)} VND`)
      });
      backgroundInstances++;
      for (let i = 0; i < Math.min(8, ledger.length); i++) {
        const o = { line: nextLine(objects) };
        locate(o, objects);
        o.showAt = 0;
        objects.push(o);
        pointers.push(newPointer(i));
      }
      stillObjects = exportObjects();
      loaded = true;
      if (!defer) this.reveal();
    },
    reveal() {
      if (!loaded) return;
      active = true;
      last = performance.now();
      if (ready) {
        sketch.loop();
        sketch.redraw();
      }
    },
    stop() {
      run++;
      active = loaded = false;
      sketch.noLoop();
      clearResources();
      ledger = [];
      order = [];
    },
    suspend() {
      sketch.noLoop();
    },
    resume() {
      if (active && loaded) {
        last = performance.now();
        sketch.loop();
        sketch.redraw();
      }
    },
    toggle() {
      paused = !paused;
      if (paused) {
        objects.forEach((o) => {
          o.showAt = Math.min(o.showAt, time);
        });
        pointers.forEach((p) => {
          p.visible = true;
          p.showAt = time;
        });
      }
      last = performance.now();
      if (active) {
        sketch.loop();
        sketch.redraw();
      }
      return paused;
    },
    save() {
      if (!loaded) return;
      const out = surface(W, H);
      render(out.getContext('2d'), true);
      out.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a'),
          url = URL.createObjectURL(blob);
        a.href = url;
        a.download = `serotonin-purchases-${seed.toString(16)}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    },
    get state() {
      return {
        active,
        loaded,
        paused,
        time,
        seed,
        total,
        units,
        dissolved: [...dissolved],
        dissolving: dissolves.length,
        frames: sketch.frameCount,
        fps: Math.round(sketch.frameRate()),
        lines: ledger.map((s) => ({ ...s })),
        objects: visibleObjects().map((o) => ({
          id: o.line.id,
          key: o.line.key,
          x: o.x,
          y: o.y,
          w: o.w,
          h: o.h,
          visible: time >= o.showAt && !dissolved.has(o.line.key)
        })),
        pointers: pointers.map((p) => ({ ...p, anchor: { ...p.anchor } })),
        tongue: !!tonguePrint,
        tongueTreatment: 'original photo',
        tongueAngle: tongueAngle(),
        pointerColour: colours?.yellow,
        productTreatments: ledger.map((s) => ({
          key: s.key,
          id: s.id,
          treatment: photoKeys.has(s.key) ? 'original' : `${paletteName} halftone`
        })),
        cachedTongues: 0,
        background: bg?.mode,
        backgroundSeed: bg?.seed,
        backgroundBeat: bg?.beat,
        backgroundInstances,
        palette: paletteName,
        paletteBase: bg?.palette.base,
        backgroundInks: bg?.palette.inks.slice(),
        backgroundRows: bg?.purchaseRows?.slice(),
        backgroundTotal: bg?.purchaseTotal,
        foregroundTypography: false,
        moves,
        seen: [...seen],
        cachedPrints: Object.keys(prints).length
      };
    }
  };
};

// Part 8. Livestream host and product collage.
/* AI assisted: signal pressure follows cumulative successful cart adds. */
/* Host poses share one placement and face anchor. All art comes from the student's exports. */
window.createSerotoninArtwork = async function (model) {
  const cfg = SEROTONIN_CONFIG,
    images = {};
  const hostLayout = { x: 45, y: 20, width: 1050, height: 1189, faceU: 0.505, faceV: 0.435 };
  const pivot = {
    x: hostLayout.x + hostLayout.width * hostLayout.faceU,
    y: hostLayout.y + hostLayout.height * hostLayout.faceV
  };
  const files = {
    smile: 'assets/redesign/Livechar_Smile.webp',
    talk: 'assets/redesign/Livechar_Talk.webp',
    ribbon: '../../edited-media/assets/Sale%20banner.svg',
    burst: '../../edited-media/assets/Pricetag.svg',
    notice: 'assets/redesign/IMG_0486.webp',
    saleSign: 'assets/redesign/IMG_0490.webp',
    ...Object.fromEntries(cfg.products.map((p) => [p.id, `assets/redesign/${p.image}.webp`]))
  };
  await Promise.all(
    Object.entries(files).map(async ([key, url]) => {
      const img = await SerotoninAssets.image(url);
      images[key] = img;
      if (cfg.products.some((p) => p.id === key)) SerotoninPrint.halftone(img);
    })
  );
  let lastSceneKey = null,
    lastGlitterTime = null;
  let scene,
    texture,
    grain,
    noise,
    seed = 0,
    rnd,
    nextGlitch = 0,
    freezeUntil = 0,
    strips = [],
    trail = [],
    pointer = { x: 0, y: 0, inside: false },
    ready = false,
    sequins = [],
    glints = [],
    angle = -0.14,
    glitterCanvas,
    plan = null,
    planSerial = 0,
    nextRemix = 0,
    promoRandom,
    remixAt = 0,
    hostMotion = { x: 0, y: 0, rotation: 0 };
  const sketch = new p5((p) => {
    p.setup = () => {
      p.pixelDensity(1);
      const c = p.createCanvas(cfg.width, cfg.height);
      c.parent('p5-stage');
      p.frameRate(cfg.fps);
      scene = p.createGraphics(1920, 1080);
      scene.pixelDensity(1);
      noise = p.createGraphics(160, 90);
      noise.pixelDensity(1);
      const radius =
        Math.ceil(
          Math.hypot(Math.max(pivot.x, 1920 - pivot.x), Math.max(pivot.y, 1080 - pivot.y))
        ) + 42;
      texture = p.createGraphics(radius * 2, radius * 2);
      texture.pixelDensity(1);
      // One continuous field, drawn once. No separate stage glitter/dot layer or hard size cutoff.
      const tc = texture.drawingContext;
      tc.fillStyle = '#FFD4F2';
      tc.fillRect(0, 0, radius * 2, radius * 2);
      tc.save();
      tc.translate(radius, radius);
      tc.fillStyle = '#FFAAE6';
      for (let i = 0; i < 24; i += 2) {
        tc.beginPath();
        tc.moveTo(0, 0);
        tc.arc(0, 0, radius, (i * Math.PI) / 12, ((i + 1) * Math.PI) / 12);
        tc.closePath();
        tc.fill();
      }
      tc.fillStyle = 'rgba(255,255,255,.89)';
      for (let y = -Math.ceil(radius / 21) * 21; y <= radius; y += 21)
        for (let x = -Math.ceil(radius / 21) * 21; x <= radius; x += 21) {
          const diameter = 3 + 9 * (1 - Math.exp(-Math.hypot(x, y) / 980));
          tc.beginPath();
          tc.arc(x, y, diameter / 2, 0, Math.PI * 2);
          tc.fill();
        }
      tc.restore();
      grain = p.createGraphics(960, 540);
      grain.pixelDensity(1);
      glitterCanvas = document.createElement('canvas');
      glitterCanvas.width = 960;
      glitterCanvas.height = 540;
      glitterCanvas.setAttribute('aria-hidden', 'true');
      document.getElementById('shop-glitter').append(glitterCanvas);
      c.elt.addEventListener('pointermove', (e) => {
        const r = c.elt.getBoundingClientRect();
        pointer = {
          x: ((e.clientX - r.left) / r.width) * 1920,
          y: ((e.clientY - r.top) / r.height) * 1080,
          inside: true
        };
      });
      c.elt.addEventListener('pointerleave', () => (pointer.inside = false));
      ready = true;
      p.noLoop();
      if (model.playing) p.loop();
    };
    function halo(c, x, y, r, tint) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, tint);
      g.addColorStop(1, tint + '00');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function makeGlitter() {
      const c = grain.drawingContext,
        r = makeSerotoninRandom(seed ^ 0x61af77),
        range = (a, b) => a + (b - a) * r();
      c.globalAlpha = 1;
      c.fillStyle = '#b51258';
      c.fillRect(0, 0, 960, 540);
      halo(c, 288, 335, 557, '#ed559e');
      halo(c, 634, 54, 336, '#ffadd2');
      const colors = ['#730e41', '#a61152', '#fb4a98', '#ffc1dd', '#fff4fa'];
      for (let i = 0; i < 145000; i++) {
        c.fillStyle = colors[Math.floor(r() * 5)];
        c.globalAlpha = range(0.18, 0.8);
        c.fillRect(r() * 960, r() * 540, range(0.3, 2.4), range(0.35, 1.75));
      }
      for (let i = 0; i < 24; i++) {
        const x = r() * 960,
          y = r() * 540 * (i < 16 ? 0.65 : 1),
          spread = range(12, 55);
        c.globalAlpha = range(0.11, 0.42);
        halo(c, x, y, spread, '#fff2fa');
        c.fillStyle = '#fff4fa';
        for (let j = 0; j < 115; j++) {
          const a = r() * Math.PI * 2,
            off = r() * spread;
          c.globalAlpha = range(0.15, 0.73) * (1 - off / spread);
          c.fillRect(x + Math.cos(a) * off, y + Math.sin(a) * off, range(0.6, 2.7), range(0.5, 2));
        }
      }
      c.globalAlpha = 1;
      sequins = [];
      glints = [];
      for (let y = 6.5; y < 540; y += 13)
        for (let x = 6.5; x < 960; x += 13)
          sequins.push({
            x,
            y,
            radius: range(4, 5.9),
            tone: range(0.72, 1),
            glimmer: range(-0.09, 0.13)
          });
      for (let i = 0; i < 85; i++)
        glints.push({
          x: r() * 960,
          y: r() * 540,
          ray: range(2, 7),
          phase: r() * Math.PI * 2,
          rate: range(1.2, 2.2)
        });
    }
    function glint(c, x, y, r) {
      const side = r * 0.72,
        center = r * 0.19;
      c.beginPath();
      c.moveTo(x, y - r);
      c.lineTo(x + center, y - center);
      c.lineTo(x + side, y);
      c.lineTo(x + center, y + center);
      c.lineTo(x, y + r);
      c.lineTo(x - center, y + center);
      c.lineTo(x - side, y);
      c.lineTo(x - center, y - center);
      c.closePath();
      c.fill();
    }
    function sparkle(c, t, alpha = 1) {
      c.save();
      c.globalCompositeOperation = 'screen';
      c.fillStyle = '#fff7fc';
      for (const g of glints) {
        const shine = Math.pow(0.5 + 0.5 * Math.sin(t * g.rate + g.phase), 10);
        if (shine < 0.18) continue;
        c.globalAlpha = shine * 0.8 * alpha;
        glint(c, g.x, g.y, g.ray);
      }
      c.restore();
    }
    function paintGlitter(t) {
      const c = glitterCanvas.getContext('2d');
      c.drawImage(grain.canvas, 0, 0);
      const drift = t * 0.55;
      c.save();
      c.fillStyle = '#fff0f7';
      const leftLight = 0.26 + 0.035 * Math.sin(drift),
        rightLight = 0.79 + 0.055 * Math.sin(drift * 0.73 + 1.2);
      for (const s of sequins) {
        const u = s.x / 960,
          v = s.y / 540,
          ripple = 0.05 * Math.sin(u * 43 + v * 8 + drift),
          lx = (u - leftLight + ripple) / 0.14,
          rx = (u - rightLight - ripple) / 0.16,
          ly = (v - 0.5) / 0.43,
          ry = (v - 0.44) / 0.45,
          light = Math.min(1, Math.exp(-(lx * lx + ly * ly)) + Math.exp(-(rx * rx + ry * ry))),
          grain = 0.1 * Math.sin(u * 37 - v * 19) * Math.sin(v * 31 + u * 9),
          sheen = Math.max(0, light + grain + s.glimmer);
        c.globalAlpha = Math.min(0.96, (0.12 + sheen * 1.18) * s.tone);
        c.beginPath();
        c.arc(s.x, s.y, s.radius * (0.85 + light * 0.15), 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
      sparkle(c, drift);
    }
    function reset() {
      seed = model.seed;
      rnd = makeSerotoninRandom(seed);
      nextGlitch = 0;
      freezeUntil = 0;
      trail = [];
      plan = null;
      planSerial = 0;
      nextRemix = 0;
      promoRandom = makeSerotoninRandom(seed ^ 0x297a31);
      makeGlitter();
      paintGlitter(0);
    }
    function cutout(c, img, x, y, w, h, a = 0, shadow = true) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      if (shadow) {
        c.shadowColor = '#7500ff70';
        c.shadowBlur = 12;
        c.shadowOffsetY = 8;
      }
      const s = Math.min(w / img.width, h / img.height);
      c.drawImage(img, (-img.width * s) / 2, (-img.height * s) / 2, img.width * s, img.height * s);
      c.restore();
    }
    function strip(c, text, x, y, w, a = 0) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.drawImage(images.ribbon, -w / 2, -34, w, 68);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = 'white';
      c.font = '31px Commonsans, sans-serif';
      c.fillText(text, 0, 0, w - 24);
      c.restore();
    }
    function sticker(c, text, x, y, a = 0) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillStyle = '#b4ef00';
      c.strokeStyle = '#7500ff';
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(-130, -29, 260, 58, 29);
      c.fill();
      c.stroke();
      c.fillStyle = '#7500ff';
      c.font = '26px Commonsans, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(text, 0, 1, 236);
      c.restore();
    }
    // AI assisted in calculating seeded collage positions within the livestream area.
    function generatePlan(item) {
      const rand = promoRandom,
        range = (a, b) => a + (b - a) * rand(),
        pressure = Math.min(1, model.adds / cfg.threshold),
        available = cfg.products.filter((p) => !p.soldOut && p.id !== item.id);
      const hooks = [
        'BUY 1 GET 1',
        'LIVE PRICE ONLY',
        'FREE SHIPPING',
        'CLAIM YOUR VOUCHER',
        'FLASH DROP',
        'ALMOST GONE!',
        'ONLY WHILE WE’RE LIVE',
        'ONE MORE LITTLE THING',
        'NEW LOOK? NEW YOU?'
      ];
      for (let i = hooks.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [hooks[i], hooks[j]] = [hooks[j], hooks[i]];
      }
      // Continuous sampling inside safe zones, with bounded overlaps. The hero, price, face and subtitles keep their own space.
      const zones = [
        { x: 1450, y: 225, dx: 65, dy: 18, w: 400, h: 68 },
        { x: 1730, y: 390, dx: 12, dy: 35, w: 250, h: 58 },
        { x: 1245, y: 665, dx: 30, dy: 20, w: 270, h: 58 },
        { x: 1265, y: 825, dx: 35, dy: 22, w: 350, h: 68 }
      ];
      const nodes = zones.map((z, i) => ({
        kind: rand() < 0.5 ? 'strip' : 'pill',
        text: hooks[i],
        x: z.x + range(-z.dx, z.dx),
        y: z.y + range(-z.dy, z.dy),
        w: z.w * range(0.9, 1.06),
        a: range(-0.14, 0.14),
        delay: i * 55,
        phase: range(0, Math.PI * 2)
      }));
      if (pressure > 0.35)
        nodes.push({
          kind: 'pill',
          text: hooks[4],
          x: range(1690, 1740),
          y: range(555, 590),
          w: 230,
          a: range(-0.13, 0.13),
          delay: 200,
          phase: range(0, Math.PI * 2)
        });
      const mini = Array.from({ length: 2 }, (_, i) => {
        const ix = Math.floor(rand() * available.length),
          product = available.splice(ix, 1)[0];
        return {
          id: product.id,
          x: i ? range(1730, 1770) : range(1120, 1170),
          y: i ? range(580, 630) : range(355, 430),
          w: range(145, 195),
          h: range(160, 210),
          a: range(-0.28, 0.28)
        };
      });
      const result = {
        serial: ++planSerial,
        item: item.id,
        pressure,
        nodes,
        mini,
        headerAngle: range(-0.07, 0.07),
        heroAngle: range(-0.11, 0.11),
        heroX: range(1435, 1470),
        heroY: range(490, 520),
        heroScale: range(0.94, 1.05),
        burstAngle: range(-0.22, 0.22),
        sticker: rand() < 0.5 ? 'notice' : 'saleSign',
        stickerAngle: range(-0.2, 0.2),
        discountX: range(1115, 1155),
        discountY: range(205, 235)
      };
      remixAt = model.elapsed;
      nextRemix =
        model.elapsed +
        (cfg.livePacing.collageMin +
          rand() * (cfg.livePacing.collageMax - cfg.livePacing.collageMin)) *
          (1 - pressure * 0.3);
      return result;
    }
    function collage(c, item, t) {
      if (!plan || plan.item !== item.id || (!model.reduced && model.elapsed >= nextRemix))
        plan = generatePlan(item);
      const q = plan,
        age = model.elapsed - remixAt,
        pressure = Math.min(1, model.adds / cfg.threshold);
      cutout(c, images[q.sticker], 1765, 250, 180, 140, q.stickerAngle);
      cutout(c, images.burst, q.discountX, q.discountY, 150, 150, q.burstAngle, false);
      c.save();
      c.fillStyle = 'white';
      c.font = 'bold 33px Britti, sans-serif';
      c.textAlign = 'center';
      c.fillText(`−${item.sale}%`, q.discountX, q.discountY + 11);
      c.restore();
      const beat = model.reduced ? 0 : Math.floor(age / 620),
        inkBeat = beat % 3 !== 0;
      for (const [i, m] of q.mini.entries()) {
        const jump = model.reduced ? 0 : Math.sin(q.serial * 3 + i + beat) * 10;
        cutout(
          c,
          inkBeat ? SerotoninPrint.halftone(images[m.id]) : images[m.id],
          m.x + jump,
          m.y,
          m.w,
          m.h,
          m.a
        );
      }
      // A bounded TASTE headline layer. It never enters the host, price or caption zones.
      c.save();
      c.beginPath();
      c.rect(1080, 300, 770, 385);
      c.clip();
      c.globalAlpha = 0.2;
      const word = q.nodes[0].text;
      const stacks = model.reduced ? 1 : 1 + (beat % 3);
      for (let i = 0; i < stacks; i++)
        SerotoninPrint.headline(c, word, 1100 + i * 12, 315 + i * 105, 720 - i * 20, 110, beat);
      c.restore();
      c.save();
      c.translate(q.heroX, q.heroY);
      c.fillStyle = '#b8ed0038';
      c.beginPath();
      c.ellipse(0, 10, 270, 215, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
      cutout(
        c,
        images[item.id],
        q.heroX,
        q.heroY,
        500 * q.heroScale,
        420 * q.heroScale,
        q.heroAngle + (model.reduced ? 0 : Math.sin(t * 1.7) * 0.018)
      );
      const headerSwing = model.reduced ? 0 : Math.sin(t * 11) * 0.045;
      c.save();
      c.translate(1450, 105);
      const headerPunch = model.reduced ? 1 : 1 + 0.09 * Math.exp(-age / 150) * Math.sin(age / 45);
      c.scale(headerPunch, headerPunch);
      strip(c, `MEGA LIVE SALE · ${item.sale}%`, 0, 0, 620, q.headerAngle + headerSwing);
      c.restore();
      for (const n of q.nodes) {
        const local = age - n.delay;
        if (local < 0 && !model.reduced) continue;
        const u = model.reduced ? 1 : Math.max(0, Math.min(1, local / 170)),
          arrival = 1 - Math.pow(1 - u, 3),
          impact = model.reduced ? 0 : Math.sin(u * Math.PI) * 0.27;
        const scale = 0.42 + 0.58 * arrival + impact,
          drift = model.reduced ? 0 : Math.sin(t * 12 + n.phase) * 5,
          tilt =
            n.a +
            (model.reduced
              ? 0
              : Math.sin(t * 14 + n.phase) * 0.055 + (1 - u) * 0.35 * Math.cos(n.phase));
        c.save();
        c.translate(n.x, n.y + drift - (1 - u) * 70);
        c.scale(scale, scale);
        c.globalAlpha = Math.min(1, u * 5);
        if (n.kind === 'strip') strip(c, n.text, 0, 0, n.w, tilt);
        else {
          c.scale(n.w / 260, 1);
          sticker(c, n.text, 0, 0, tilt);
        }
        c.restore();
      }
      // Price and product name remain stable while decorative advertising regenerates around them.
      cutout(c, images.burst, 1655, 800, 275, 275, q.burstAngle, false);
      c.save();
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = 'white';
      c.font = 'bold 48px Britti, sans-serif';
      c.fillText(new Intl.NumberFormat('vi-VN').format(item.price), 1655, 790, 230);
      c.font = '19px Commonsans, sans-serif';
      c.fillText('VND · LIVE PRICE', 1655, 824, 153);
      c.restore();
      c.save();
      c.translate(1390, 950);
      c.fillStyle = '#fffaf1';
      c.strokeStyle = '#7500ff';
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(-365, -34, 730, 68, 16);
      c.fill();
      c.stroke();
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#7500ff';
      c.font = '40px Commonsans, sans-serif';
      c.fillText(item.name, 0, 1, 690);
      c.restore();
    }
    function renderScene(t) {
      const g = scene,
        c = g.drawingContext,
        bob = model.reduced ? 0 : Math.sin(t * 1.4) * 3;
      angle = model.reduced ? -0.14 : -0.14 + (t * Math.PI) / 18;
      g.background('#FFD4F2');
      c.save();
      c.translate(pivot.x, pivot.y + bob);
      c.rotate(angle);
      c.drawImage(texture.canvas, -texture.width / 2, -texture.height / 2);
      c.restore();
      const grad = c.createLinearGradient(0, 0, 1920, 1080);
      grad.addColorStop(0, 'rgba(255,0,186,.23)');
      grad.addColorStop(0.5, 'rgba(255,0,186,.10)');
      grad.addColorStop(1, 'rgba(255,18,175,.23)');
      c.fillStyle = grad;
      c.fillRect(0, 0, 1920, 1080);
      const item = cfg.products.find((x) => x.id === model.featured) || cfg.products[3];
      collage(c, item, t);
      const tension =
        model.reduced || !model.hostSpeaking
          ? 0
          : 2.2 + Math.min(1, model.adds / cfg.threshold) * 1.8;
      hostMotion = {
        x: tension * (Math.sin(t * 29) + 0.35 * Math.sin(t * 47)),
        y: tension * 0.45 * Math.sin(t * 37),
        rotation: tension * 0.00065 * Math.sin(t * 25)
      };
      c.save();
      c.translate(pivot.x + hostMotion.x, pivot.y + bob + hostMotion.y);
      c.rotate(hostMotion.rotation);
      c.drawImage(
        images[model.mouthOpen ? 'talk' : 'smile'],
        hostLayout.x - pivot.x,
        hostLayout.y - pivot.y,
        hostLayout.width,
        hostLayout.height
      );
      c.restore();
    }
    function updateGlitch(now, I) {
      if (now < nextGlitch) return;
      nextGlitch = now + 140 + rnd() * 220;
      strips = [];
      for (let i = 0; i < Math.ceil(I * 8); i++)
        strips.push({ y: rnd() * 1050, h: 8 + rnd() * 50, x: (rnd() - 0.5) * I * 170 });
      if (rnd() < I * 0.6) freezeUntil = now + I * (80 + rnd() * 400);
      noise.loadPixels();
      for (let i = 0; i < noise.pixels.length; i += 4) {
        let v = 60 + rnd() * 120;
        noise.pixels[i] = v + 20;
        noise.pixels[i + 1] = v;
        noise.pixels[i + 2] = v + 25;
        noise.pixels[i + 3] = 255;
      }
      noise.updatePixels();
    }
    p.draw = () => {
      if (!ready || !model.playing) return;
      if (seed !== model.seed) reset();
      const now = performance.now(),
        I = model.signalPressure || 0,
        t = model.elapsed / 1000;
      if (!model.reduced) updateGlitch(now, I);
      else if (nextGlitch === 0) {
        updateGlitch(now, I);
        nextGlitch = Infinity;
      }
      // AI assisted in reusing identical frames between session clock updates.
      const glitterTime = model.reduced ? 0 : t;
      if (model.view === 'shop' && glitterTime !== lastGlitterTime) {
        paintGlitter(glitterTime);
        lastGlitterTime = glitterTime;
      }
      const sceneKey = [
        model.seed,
        model.elapsed,
        model.adds,
        model.featured,
        model.mouthOpen,
        model.hostSpeaking,
        model.reduced
      ].join('/');
      if ((now > freezeUntil || I === 0 || model.reduced) && sceneKey !== lastSceneKey) {
        renderScene(t);
        lastSceneKey = sceneKey;
      }
      p.background('#ff75d0');
      p.drawingContext.save();
      p.drawingContext.filter =
        I > 0.45 ? `blur(${(I - 0.45) * 7}px) hue-rotate(${I * 12}deg)` : 'none';
      p.image(scene, 0, 0);
      p.drawingContext.restore();
      if (I > 0) {
        p.noStroke();
        p.fill(91, 0, 171, 18 + I * 15);
        const shift = model.reduced ? 0 : Math.floor(now / 180) % 14;
        for (let y = shift; y < 1080; y += 14) p.rect(0, y, 1920, 1 + I);
        if (I > 0.25 && !model.reduced)
          for (const s of strips) p.image(scene, s.x, s.y, 1920, s.h, 0, s.y, 1920, s.h);
        if (I > 0.4) {
          p.tint(255, (I - 0.4) * 140);
          p.image(noise, 0, 0, 1920, 1080);
          p.noTint();
        }
        if (pointer.inside && !model.reduced) {
          trail.push({ t: now, x: pointer.x, y: pointer.y });
          while (trail.length > 1 && trail[1].t < now - I * I * 1250) trail.shift();
          const q = trail[0];
          p.push();
          p.translate(q.x, q.y);
          p.stroke('#7500ff');
          p.strokeWeight(3);
          p.fill('#b9ef00');
          p.triangle(0, 0, 0, 35, 26, 24);
          p.pop();
        }
      }
      if (model.phase === 'failure') {
        p.tint(255, 220);
        p.image(noise, 0, 0, 1920, 1080);
        p.noTint();
      }
    };
  });
  return {
    start() {
      if (ready) sketch.loop();
    },
    stop() {
      sketch.noLoop();
      trail = [];
    },
    get frames() {
      return sketch.frameCount;
    },
    get fps() {
      return sketch.frameRate();
    },
    get layout() {
      return {
        glitchIntensity: model.signalPressure || 0,
        host: { ...hostLayout },
        hostMotion: { ...hostMotion },
        treatment: 'TASTE halftone / slap banners / stepped typography',
        liveConnectors: 0,
        bannerEntryMs: 170,
        pivot: { ...pivot },
        angle,
        textureSize: texture?.width,
        sequinCount: sequins.length,
        backgroundLayers: 1,
        dotGrowth: 'continuous radial',
        promotion: plan
          ? {
              ...plan,
              nodes: plan.nodes.map((n) => ({ ...n })),
              mini: plan.mini.map((m) => ({ ...m })),
              nextRemix
            }
          : null
      };
    }
  };
};

// Part 9. Pictures required before the reception opens.
// Pictures required before the reception can start.
window.SEROTONIN_PRELOAD_IMAGES = [
  '../../edited-media/assets/Bubble%20chat.svg?v=20261219',
  '../../edited-media/assets/Deals.svg',
  '../../edited-media/assets/Info.svg?v=20261219',
  '../../edited-media/assets/Item_bg.svg',
  '../../edited-media/assets/Laptop.svg',
  '../../edited-media/assets/Logo%20group.svg?v=20261219',
  '../../edited-media/assets/Pricetag.svg',
  '../../edited-media/assets/Sale%20banner.svg',
  '../../edited-media/assets/Search.svg?v=20261219',
  '../../edited-media/assets/Setting.svg?v=20261219',
  '../../edited-media/assets/Shelf.svg',
  '../../edited-media/assets/Shopping%20cart.svg?v=20261219',
  '../../edited-media/assets/Sold%20out.svg',
  '../../edited-media/assets/Table.svg',
  '../../edited-media/assets/button.svg',
  '../../edited-media/assets/hover.svg',
  'assets/redesign/Bg_shop.webp',
  'assets/redesign/IMG_0460.webp',
  'assets/redesign/IMG_0477.webp',
  'assets/redesign/IMG_0478.webp',
  'assets/redesign/IMG_0479.webp',
  'assets/redesign/IMG_0480.webp',
  'assets/redesign/IMG_0482.webp',
  'assets/redesign/IMG_0483.webp',
  'assets/redesign/IMG_0484.webp',
  'assets/redesign/IMG_0485.webp',
  'assets/redesign/IMG_0486.webp',
  'assets/redesign/IMG_0487.webp',
  'assets/redesign/IMG_0488.webp',
  'assets/redesign/IMG_0489.webp',
  'assets/redesign/IMG_0490.webp',
  'assets/redesign/IMG_0491.webp',
  'assets/redesign/IMG_0492.webp',
  'assets/redesign/IMG_0493.webp',
  'assets/redesign/IMG_0494.webp',
  'assets/redesign/IMG_0495.webp',
  'assets/redesign/IMG_0496.webp',
  'assets/redesign/IMG_0497.webp',
  'assets/redesign/IMG_0498.webp',
  'assets/redesign/IMG_0499.webp',
  'assets/redesign/IMG_0500.webp',
  'assets/redesign/IMG_0501.webp',
  'assets/redesign/IMG_0502.webp',
  'assets/redesign/IMG_0503.webp',
  'assets/redesign/IMG_0504.webp',
  'assets/redesign/IMG_0505.webp',
  'assets/redesign/IMG_0506.webp',
  'assets/redesign/IMG_0507.webp',
  'assets/redesign/IMG_0508.webp',
  'assets/redesign/IMG_0509.webp',
  'assets/redesign/IMG_0510.webp',
  'assets/redesign/Laptop.webp',
  'assets/redesign/Livechar_Smile.webp',
  'assets/redesign/Livechar_Talk.webp',
  'assets/redesign/Logo.webp',
  'assets/redesign/Reception_Smile.webp',
  'assets/redesign/Reception_Talk.webp',
  'assets/redesign/Table.webp',
  'assets/redesign/Tongue.PNG'
];

// Part 10. Scenes, sound, dialogue and orders.
(() => {
  'use strict';
  // Confirmed orders feed the receipt; cart additions drive excitement and glitches.
  const cfg = SEROTONIN_CONFIG,
    $ = (id) => document.getElementById(id),
    fmt = new Intl.NumberFormat('vi-VN').format,
    money = (n) => `${fmt(n)} VND`;
  const motionMedia = matchMedia('(prefers-reduced-motion: reduce)'),
    timers = new Set(),
    sounds = new Set();
  const model = {
    view: 'reception',
    phase: 'idle',
    playing: false,
    seed: getSerotoninSeed(),
    adds: 0,
    signalPressure: 0,
    purchasedCount: 0,
    purchaseHistory: [],
    orders: [],
    breakdownPending: false,
    featured: 'fish',
    elapsed: 0,
    mouthOpen: false,
    hostSpeaking: false,
    speechSerial: 0,
    endingStage: null,
    endingElapsed: 0,
    imprints: [],
    reduced: motionMedia.matches
  };
  let random = makeSerotoninRandom(model.seed),
    artwork = null,
    artworkPromise,
    ticker = null,
    lastTick = 0,
    nextChat = 0,
    nextDeal = 12000,
    speechUntil = 0,
    nextSpeech = 0,
    nextMouth = 0,
    speechStart = 0,
    lastLine = -1,
    speechRandom = makeSerotoninRandom(model.seed ^ 0x74ba91),
    sessionStarted = false,
    cart = new Map(),
    historyMessages = [],
    deals = ['fish', 'shoes'];
  let soundEnabled = true,
    checkoutPhase = 'cart',
    receipt = null,
    addBannerTimer = null,
    voucher = null,
    cartReturnFocus = null,
    onReturn = null,
    returnPosition = null,
    dialogueComplete = false,
    receptionRun = 0,
    toastTimer = null,
    typingIndex = 0;
  const products = new Map(cfg.products.map((p) => [p.id, p])),
    getProduct = (id) => products.get(id);
  const receiptArt = createSerotoninReceipt(model, () =>
      receiptBlip(2 ** ([-3, 0, 2, 4, 5][Math.floor(Math.random() * 5)] / 12))
    ),
    satisfaction = createSerotoninSatisfaction();
  let hostContext,
    hostBuffer,
    hostLoading,
    hostToken = 0,
    hostMode = null,
    hostBlocked = false,
    dialogueTimer = null;
  let receptionWalking = false,
    ambienceLoading,
    ambiencePending = false,
    ambienceToken = 0;
  let nextScreenLag = 0,
    lagRandom = makeSerotoninRandom(model.seed ^ 0x43bf91),
    screenLagBeats = 0;
  let cartPromptDismissed = false;
  let bootReady = false;
  let musicToken = 0,
    musicTrack = null;
  const musicBuffers = {};
  let pressureTime = performance.now();
  let noiseLoading,
    noisePending = false,
    noiseToken = 0,
    nextAudioGlitch = 0,
    distortionUntil = 0,
    distortionPitch = 1.2;
  let endingTimer = null,
    endingLast = 0,
    endingRun = 0,
    reflectionStarted = 0,
    transitionStarted = 0;
  const reflectionLines = [
    'Do you really want these things,',
    'or the version of yourself they promised?',
    'Leave it in your cart overnight. See if you still want it tomorrow.'
  ];
  const reflectionIds = ['reflection-first', 'reflection-second', 'ending-support'];
  function stopEndingSequence() {
    stopSound('typing');
    endingRun++;
    if (endingTimer) clearInterval(endingTimer);
    endingTimer = null;
  }

  let chatBeat = 0,
    chatRandom = makeSerotoninRandom(model.seed ^ 0x195b81);
  const catalogue = createSerotoninCatalogue({ products: cfg.products, getSeed: () => model.seed });
  // Track delayed effects so leaving or restarting cancels them.
  const schedule = (fn, delay) => {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, delay);
    timers.add(id);
    return id;
  };
  function clearScheduled() {
    for (const id of timers) clearTimeout(id);
    timers.clear();
    toastTimer = null;
    addBannerTimer = null;
    hideAddBanner();
    document.querySelectorAll('.cart-flight').forEach((e) => e.remove());
    $('toast').hidden = true;
  }
  // AI assisted in scaling the 1920 by 1080 composition without cropping.
  function resize() {
    const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
    $('composition').style.transform = `scale(${scale})`;
    positionCartPrompt();
  }
  function setMotion(value) {
    model.reduced = value;
    if (value) {
      clearScreenLag();
      if (model.view === 'reception' && document.querySelector('.scene-piece')) settleReception();
    }
    $('composition').classList.toggle('reduced-motion', value);
    $('motion-toggle').setAttribute('aria-pressed', String(value));
    $('motion-toggle').textContent = value ? 'Reduced motion' : 'Reduce motion';
    if (model.phase === 'ending' && model.endingStage === 'receipt') receiptArt.resume();
  }
  // Stop active clips and cancel pending scene audio when leaving or muting.
  function stopSound(name) {
    if (!name || name === 'music') {
      musicToken++;
      musicTrack = null;
    }
    if (!name || name === 'noise') {
      noiseToken++;
      noisePending = false;
      nextAudioGlitch = 0;
      distortionUntil = 0;
    }
    if (!name || name === 'ambience') {
      ambienceToken++;
      ambiencePending = false;
    }
    if (!name || name === 'host') {
      hostToken++;
      hostMode = null;
    }
    for (const a of sounds) if (!name || a._name === name) a._dispose();
  }
  function stopAudio() {
    stopSound();
  }
  function play(name, level = 0.5, { duration = 0, rate = 1, loop = false, offset = 0 } = {}) {
    if (!soundEnabled || document.hidden || !cfg.sounds[name]) return;
    if (loop && [...sounds].some((a) => a._name === name)) return;
    if (name !== 'add') stopSound(name);
    const a = new Audio(cfg.sounds[name]);
    let timer;
    a._name = name;
    a.volume = Math.min(0.8, level) * 0.3;
    a.playbackRate = rate;
    a.preservesPitch = false;
    a.loop = loop;
    if (offset)
      a.addEventListener(
        'loadedmetadata',
        () => {
          a.currentTime = Math.min(offset, Math.max(0, a.duration - 0.5));
        },
        { once: true }
      );
    a._dispose = () => {
      clearTimeout(timer);
      a.pause();
      sounds.delete(a);
      a._source?.disconnect();
    };
    sounds.add(a);
    a.onended = a._dispose;
    a.onerror = () => {
      a._dispose();
      announce('A sound file could not load.');
    };
    if (duration)
      a.onplaying = () => {
        if (!timer) timer = setTimeout(a._dispose, duration);
      };
    a.play().catch(() => {
      a._dispose();
      if (name === 'host') {
        hostMode = null;
        hostBlocked = true;
      }
    });
  }
  // Blend the end into the start of decoded loops to avoid clicks and restart gaps.
  // AI assisted in blending the final 40 ms into the loop start to avoid clicks.
  function blendLoop(buffer) {
    const fade = Math.min(Math.round(buffer.sampleRate * 0.04), Math.floor(buffer.length / 4)),
      length = buffer.length - fade;
    const loop = hostContext.createBuffer(buffer.numberOfChannels, length, buffer.sampleRate);
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const input = buffer.getChannelData(ch),
        out = loop.getChannelData(ch);
      out.set(input.subarray(0, length));
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        out[i] = input[length + i] * (1 - t) + input[i] * t;
      }
    }
    return loop;
  }
  // Each receipt item click plays the supplied blip at a slightly different pitch.
  function blipsAllowed() {
    return (
      soundEnabled &&
      !document.hidden &&
      model.view === 'ending' &&
      ['transition', 'receipt'].includes(model.endingStage)
    );
  }
  function receiptBlip(rate) {
    if (blipsAllowed()) play('blip', 0.35, { rate });
  }
  // Receipt ambience continues while the artwork is paused, until the scene is left.
  async function receiptAmbience() {
    if (
      !soundEnabled ||
      document.hidden ||
      ambiencePending ||
      [...sounds].some((a) => a._name === 'ambience')
    )
      return;
    if (location.protocol === 'file:') {
      play('ambience', 0.6, { loop: true });
      return;
    }
    const token = ambienceToken;
    ambiencePending = true;
    try {
      hostContext ||= new (window.AudioContext || window.webkitAudioContext)();
      await hostContext.resume();
      ambienceLoading ||= fetch(cfg.sounds.ambience)
        .then((r) => {
          if (!r.ok) throw new Error('Receipt sound');
          return r.arrayBuffer();
        })
        .then((b) => hostContext.decodeAudioData(b))
        .then(blendLoop);
      const buffer = await ambienceLoading;
      if (token !== ambienceToken || !soundEnabled || document.hidden) return;
      if (hostContext.state !== 'running') return;
      const source = hostContext.createBufferSource(),
        gain = hostContext.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.value = 0.18;
      source.connect(gain);
      gain.connect(hostContext.destination);
      const clip = {
        _name: 'ambience',
        _dispose: () => {
          source.stop();
          source.disconnect();
          gain.disconnect();
          sounds.delete(clip);
        }
      };
      sounds.add(clip);
      source.start();
    } catch {
      if (token === ambienceToken) ambienceLoading = null;
    } finally {
      if (token === ambienceToken) ambiencePending = false;
    }
  }
  // Music follows the scene; one decoded loop continues across live/shop navigation.
  // AI assisted in cancelling pending music loads when the scene changes.
  async function syncMusic() {
    const track =
      model.view === 'reception'
        ? 'receptionMusic'
        : model.playing && model.phase === 'active'
          ? 'liveMusic'
          : null;
    if (!track || !soundEnabled || document.hidden) {
      stopSound('music');
      return;
    }
    if (musicTrack === track) return;
    stopSound('music');
    musicTrack = track;
    const token = musicToken;
    try {
      hostContext ||= new (window.AudioContext || window.webkitAudioContext)();
      await hostContext.resume();
      musicBuffers[track] ||= decodeSceneSound(track);
      const buffer = await musicBuffers[track];
      if (token !== musicToken || !soundEnabled || document.hidden) return;
      if (hostContext.state !== 'running') {
        musicTrack = null;
        return;
      }
      const source = hostContext.createBufferSource(),
        gain = hostContext.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.value = track === 'receptionMusic' ? 0.13 : 0.1;
      source.connect(gain);
      gain.connect(hostContext.destination);
      const clip = {
        _name: 'music',
        track,
        gain,
        _dispose: () => {
          source.stop();
          source.disconnect();
          gain.disconnect();
          sounds.delete(clip);
        }
      };
      sounds.add(clip);
      source.start();
    } catch {
      if (token === musicToken) {
        musicTrack = null;
        delete musicBuffers[track];
      }
    }
  }
  function syncSceneAudio() {
    if (!bootReady) return;
    syncMusic();
    syncNoise();
    if (model.view === 'reception' && receptionWalking) play('walking', 0.7, { loop: true });
    else stopSound('walking');
    if (model.view === 'ending' && ['transition', 'receipt'].includes(model.endingStage)) {
      receiptAmbience();
    } else {
      stopSound('ambience');
      stopSound('blip');
    }
  }
  // Decode once and blend the loop boundary so the livestream has no restart gap.
  // AI assisted in mixing the clean voice with filtered distortion and pitch changes.
  async function hostAudio(mode) {
    if (!soundEnabled || document.hidden || hostBlocked || hostMode === mode) return;
    stopSound('host');
    hostMode = mode;
    const token = hostToken;
    try {
      hostContext ||= new (window.AudioContext || window.webkitAudioContext)();
      hostContext.resume().catch(() => {});
      hostLoading ||= decodeSceneSound('host');
      hostBuffer = await hostLoading;
      if (token !== hostToken || !soundEnabled || document.hidden) return;
      if (hostContext.state !== 'running') {
        hostMode = null;
        hostBlocked = true;
        return;
      }
      const source = hostContext.createBufferSource(),
        gain = hostContext.createGain();
      source.buffer = hostBuffer;
      source.loop = true;
      source.playbackRate.value = mode === 'live' ? 1.2 : 1;
      gain.gain.value = mode === 'live' ? 0.12 : 0.21;
      const dry = hostContext.createGain(),
        wet = hostContext.createGain(),
        shape = hostContext.createWaveShaper(),
        filter = hostContext.createBiquadFilter();
      const curve = new Float32Array(4096);
      for (let i = 0; i < curve.length; i++) {
        const x = (i * 2) / (curve.length - 1) - 1;
        curve[i] = (Math.round(Math.tanh(x * 4) * 24) / 24) * 0.42;
      }
      shape.curve = curve;
      shape.oversample = '2x';
      filter.type = 'lowpass';
      filter.frequency.value = 1800;
      dry.gain.value = 1;
      wet.gain.value = 0;
      source.connect(dry);
      dry.connect(gain);
      source.connect(shape);
      shape.connect(filter);
      filter.connect(wet);
      wet.connect(gain);
      gain.connect(hostContext.destination);
      const clip = {
        _name: 'host',
        gain,
        source,
        dry,
        wet,
        _dispose: () => {
          source.stop();
          for (const node of [source, dry, wet, shape, filter, gain]) node.disconnect();
          sounds.delete(clip);
        }
      };
      sounds.add(clip);
      source.start();
    } catch {
      if (token === hostToken) {
        hostMode = null;
        hostLoading = null;
      }
    }
  }
  function syncHostSound() {
    syncSceneAudio();
    if (model.view === 'reception' && typingIndex > 0 && typingIndex < cfg.receptionLine.length)
      hostAudio('reception');
    else if (model.playing && model.phase === 'active') hostAudio('live');
    else stopSound('host');
  }
  // A small local bundle lets decoded audio work when index.html opens directly.
  let localAudio;
  async function decodeSceneSound(name) {
    let url = cfg.sounds[name];
    if (location.protocol === 'file:' && !url.startsWith('blob:')) {
      localAudio ||= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'assets/file-audio.js';
        script.onload = () => resolve(window.SEROTONIN_FILE_AUDIO);
        script.onerror = () => reject(new Error('Local audio bundle'));
        document.head.append(script);
      });
      url = (await localAudio)[name];
    }
    const response = await fetch(url);
    if (!response.ok) throw new Error('Scene audio');
    return blendLoop(await hostContext.decodeAudioData(await response.arrayBuffer()));
  }
  // Noise rises with purchases; short pitch bends and a crushed voice fade back to clean speech.
  // AI assisted in mapping item four to 8 percent and item fifteen to the 55 percent cap.
  function pressureTarget() {
    return model.adds < 4 ? 0 : Math.min(0.55, 0.08 + (model.adds - 4) * (0.47 / 11));
  }
  function pressure() {
    return model.playing && model.phase === 'active' ? model.signalPressure : 0;
  }
  async function startNoise() {
    if (noisePending || [...sounds].some((a) => a._name === 'noise')) return;
    const token = noiseToken;
    noisePending = true;
    try {
      hostContext ||= new (window.AudioContext || window.webkitAudioContext)();
      await hostContext.resume();
      noiseLoading ||= decodeSceneSound('noise');
      const buffer = await noiseLoading;
      if (
        token !== noiseToken ||
        !soundEnabled ||
        document.hidden ||
        !pressure() ||
        hostContext.state !== 'running'
      )
        return;
      const source = hostContext.createBufferSource(),
        gain = hostContext.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.value = 0;
      source.connect(gain);
      gain.connect(hostContext.destination);
      const clip = {
        _name: 'noise',
        gain,
        _dispose: () => {
          source.stop();
          source.disconnect();
          gain.disconnect();
          sounds.delete(clip);
        }
      };
      sounds.add(clip);
      source.start();
    } catch {
      if (token === noiseToken) noiseLoading = null;
    } finally {
      if (token === noiseToken) noisePending = false;
    }
  }
  function syncNoise() {
    const amount = pressure(),
      now = performance.now();
    if (!amount || !soundEnabled || document.hidden) {
      stopSound('noise');
      return;
    }
    startNoise();
    if (amount > 0.18 && now >= nextAudioGlitch) {
      if (nextAudioGlitch) {
        distortionUntil = now + 300 + Math.random() * 450;
        distortionPitch =
          Math.random() < 0.5 ? 0.88 + Math.random() * 0.16 : 1.35 + Math.random() * 0.2;
      }
      nextAudioGlitch = now + 3000 + Math.random() * 3500;
    }
    const warped = now < distortionUntil;
    for (const clip of sounds) {
      if (clip._name === 'noise')
        clip.gain.gain.setTargetAtTime(0.38 * amount ** 1.2, hostContext.currentTime, 0.45);
      if (clip._name === 'host' && hostMode === 'live' && clip.gain) {
        const time = hostContext.currentTime,
          mix = warped ? 0.7 : 0;
        clip.gain.gain.setTargetAtTime(0.12 * (1 - 0.65 * amount), time, 0.08);
        clip.dry.gain.setTargetAtTime(1 - mix, time, 0.045);
        clip.wet.gain.setTargetAtTime(mix, time, 0.045);
        clip.source.playbackRate.setTargetAtTime(warped ? distortionPitch : 1.2, time, 0.07);
      }
    }
  }
  // Use Wishify's interface recordings and levels for shared controls.
  const uiLevels = {
    hover: 0.065,
    click: 0.155,
    confirm: 0.094,
    open: 0.076,
    close: 0.087,
    on: 0.122,
    off: 0.119
  };
  let lastHover = 0;
  function uiSound(name, always = false) {
    if ((!soundEnabled && !always) || document.hidden) return;
    if (name === 'hover') {
      if (performance.now() - lastHover < 70) return;
      lastHover = performance.now();
    }
    stopSound('ui');
    const file =
        { on: 'sound-on', off: 'sound-off', open: 'panel-open', close: 'panel-close' }[name] ||
        name,
      a = new Audio('sounds/ui/ui-' + file + '.wav');
    a._name = 'ui';
    a.volume = uiLevels[name];
    a._dispose = () => {
      a.pause();
      sounds.delete(a);
    };
    sounds.add(a);
    a.onended = a._dispose;
    a.onerror = a._dispose;
    a.play().catch(a._dispose);
  }
  document.addEventListener('pointerover', (e) => {
    const b = e.target.closest('button');
    if (
      e.pointerType === 'mouse' &&
      b &&
      !b.disabled &&
      !b.contains(e.relatedTarget) &&
      navigator.userActivation.hasBeenActive
    )
      uiSound('hover');
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (
      !b ||
      b.disabled ||
      b.dataset.add ||
      ['confirm-checkout', 'settings-sound', 'settings-motion'].includes(b.id) ||
      b.classList.contains('panel-close')
    )
      return;
    if (b.id === 'sound-toggle') {
      uiSound(soundEnabled ? 'on' : 'off', true);
      return;
    }
    const kind =
      b.dataset.panel || b.id === 'cart-toggle'
        ? 'open'
        : /close|dismiss/.test(b.id)
          ? 'close'
          : /watch-live|view-receipt|receipt-save|checkout/.test(b.id)
            ? 'confirm'
            : 'click';
    uiSound(kind);
  });
  document
    .querySelectorAll('.club-panel')
    .forEach((panel) => panel.addEventListener('close', () => uiSound('close')));
  function announce(text) {
    $('a11y-status').textContent = text;
  }
  function toast(text) {
    if (toastTimer) {
      clearTimeout(toastTimer);
      timers.delete(toastTimer);
    }
    $('toast').textContent = text;
    $('toast').hidden = false;
    toastTimer = schedule(() => {
      $('toast').hidden = true;
      toastTimer = null;
    }, 2200);
    announce(text);
  }
  // Switch visible scenes without recreating the live canvas.
  function setRoute(view, mode = 'push') {
    model.view = view;
    document.body.dataset.view = view;
    for (const id of ['reception', 'experience', 'ending', 'departure'])
      $(id).hidden = id !== (view === 'live' || view === 'shop' ? 'experience' : view);
    $('broadcast').hidden = !(view === 'live' || view === 'shop');
    if (mode === 'push' && location.hash !== `#${view}`)
      history.pushState({ view }, '', `#${view}`);
    else if (mode === 'replace') history.replaceState({ view }, '', `#${view}`);
    refreshCartPrompt();
  }
  function pauseSession() {
    clearScreenLag();
    model.playing = false;
    model.mouthOpen = false;
    model.hostSpeaking = false;
    if (ticker) clearInterval(ticker);
    ticker = null;
    artwork?.stop();
    stopAudio();
  }
  // Reception is one cancellable entrance timeline. Both mouth poses share the walking body.
  function stopReceptionMotion() {
    receptionWalking = false;
    stopSound('walking');
    $('reception')
      .getAnimations({ subtree: true })
      .forEach((a) => a.cancel());
  }
  function revealReceptionCRT() {
    const crt = document.querySelector('.counter-crt');
    if (crt.classList.contains('on-stage')) return;
    crt.classList.add('on-stage');
    if (!model.reduced)
      crt.animate(
        [
          { transform: 'translateX(-650px)', opacity: 0 },
          { transform: 'translateX(12px)', opacity: 1, offset: 0.86 },
          { transform: 'translateX(0)', opacity: 1 }
        ],
        { duration: 850, easing: 'cubic-bezier(.2,.7,.3,1)' }
      );
  }
  function settleReception() {
    receptionRun++;
    stopReceptionMotion();
    $('reception').classList.add('intro-complete');
    document
      .querySelectorAll('#reception .scene-piece')
      .forEach((e) => e.classList.add('on-stage'));
    $('reception-character').classList.add('arrived');
    $('dialogue').hidden = false;
    finishDialogue();
  }
  // The intro runs only while its visit token is current.
  function reception(mode = 'push') {
    if (model.breakdownPending) return failSignal();
    if (model.phase === 'failure' || model.phase === 'ending') return showEnding(mode);
    closeCart(false);
    pauseSession();
    clearScheduled();
    stopReceptionMotion();
    receptionRun++;
    setRoute('reception', mode);
    resetReception();
    const run = receptionRun;
    const later = (action, delay) =>
      schedule(() => {
        if (receptionValid(run)) action();
      }, delay);
    if (model.reduced) settleReception();
    else scheduleReception(later, run);
    syncSceneAudio();
  }
  function receptionValid(run) {
    return run === receptionRun && model.view === 'reception';
  }
  function resetReception() {
    $('reception').classList.remove('intro-complete');
    $('reception')
      .querySelectorAll('.shelves,.sold-sticker,.sale-sticker,.counter,.counter-crt')
      .forEach((piece) => {
        piece.classList.add('scene-piece');
        piece.classList.remove('on-stage');
      });
    $('reception-character').classList.remove('arrived', 'speaking');
    $('dialogue').hidden = true;
    $('reception-actions').hidden = true;
    $('dialogue-text').textContent = '';
    $('skip-dialogue').hidden = false;
    typingIndex = 0;
  }
  function revealFixture(selector, transform, duration) {
    const piece = $('reception').querySelector(selector);
    piece.classList.add('on-stage');
    piece.animate([{ transform }, { transform: 'translate(0)' }], {
      duration,
      easing: 'cubic-bezier(.2,.7,.3,1)'
    });
  }
  function scheduleReception(later, run) {
    later(() => {
      play('swoosh', 0.7);
      revealFixture('.shelves', 'translateX(-1120px)', 750);
    }, 350);
    scheduleStickers(later, run);
    later(() => revealFixture('.counter', 'translateY(355px)', 650), 1700);
    later(walkIntoReception, 1950);
    later(() => {
      receptionWalking = false;
      stopSound('walking');
    }, 4260);
    later(() => revealDialogue(run), 4300);
  }
  function scheduleStickers(later, run) {
    const randomPose = makeSerotoninRandom(model.seed ^ 0x7ac912);
    const selectors = [
      '.sold-one',
      '.sale-one',
      '.sold-two',
      '.sale-two',
      '.sale-three',
      '.sold-three'
    ];
    selectors.forEach((selector, index) => {
      const element = $('reception').querySelector(selector);
      const base = parseFloat(getComputedStyle(element).getPropertyValue('--sticker-angle')) || 0;
      const amplitude = 6 + randomPose() * 3,
        duration = 1500 + randomPose() * 900;
      later(() => slapSticker(element, base, amplitude, duration, run), 1000 + index * 180);
    });
  }
  // AI assisted in calculating discrete rotation poses and the rebound timing.
  function stickerFrames(base) {
    return [
      { transform: `rotate(${base - 15}deg) scale(1.8)`, opacity: 0 },
      { transform: `rotate(${base + 3}deg) scale(.91)`, opacity: 1, offset: 0.48 },
      { transform: `rotate(${base - 2}deg) scale(1.04)`, opacity: 1, offset: 0.73 },
      { transform: `rotate(${base}deg) scale(1)`, opacity: 1 }
    ];
  }
  function slapSticker(element, base, amplitude, duration, run) {
    element.classList.add('on-stage');
    play('pop', 0.7);
    const slap = element.animate(stickerFrames(base), { duration: 230, easing: 'steps(2,end)' });
    slap.onfinish = () => {
      if (receptionValid(run)) holdStickerPoses(element, base, amplitude, duration);
    };
  }
  function holdStickerPoses(element, base, amplitude, duration) {
    const beats = [
      [0, 0],
      [0.12, 0],
      [0.17, 1.12],
      [0.23, 0.9],
      [0.43, 0.9],
      [0.48, -1.1],
      [0.55, -0.85],
      [0.76, -0.85],
      [0.81, 0.5],
      [0.87, 0.3],
      [0.94, 0.3],
      [1, 0]
    ];
    const frames = beats.map(([offset, amount]) => ({
      transform: `rotate(${base + amount * amplitude}deg) translateY(${-Math.abs(amount) * 4}px)`,
      offset,
      easing: 'steps(1,end)'
    }));
    element.animate(frames, { duration, iterations: Infinity });
  }
  function walkIntoReception() {
    const character = $('reception-character');
    character.classList.add('arrived');
    receptionWalking = true;
    syncSceneAudio();
    character.animate([{ transform: 'translateX(900px)' }, { transform: 'translateX(0)' }], {
      duration: 2300,
      easing: 'linear'
    });
    const frames = [
      { transform: 'translateY(0) rotate(-.5deg)' },
      { transform: 'translateY(-13px) rotate(.5deg)', offset: 0.45 },
      { transform: 'translateY(0) rotate(-.5deg)' }
    ];
    character
      .querySelector('.reception-body')
      .animate(frames, { duration: 330, iterations: 7, easing: 'ease-in-out' });
  }
  function revealDialogue(run) {
    $('reception').classList.add('intro-complete');
    $('dialogue').hidden = false;
    $('dialogue').animate(
      [
        { opacity: 0, transform: 'translateY(15px) scale(.97)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' }
      ],
      { duration: 280, easing: 'ease-out' }
    );
    if (dialogueComplete) finishDialogue();
    else typeDialogue(run);
  }
  function typeDialogue(run) {
    if (
      run !== receptionRun ||
      model.view !== 'reception' ||
      typingIndex >= cfg.receptionLine.length
    )
      return;
    const text = cfg.receptionLine;
    typingIndex++;
    const visible = text.slice(0, typingIndex);
    $('dialogue-text').textContent = visible;
    if (visible.toLowerCase().includes('livestream')) revealReceptionCRT();
    const char = text[typingIndex - 1],
      pause = /[,.!?]/.test(char),
      speaking = !pause && Math.floor(typingIndex / 3) % 2 === 0;
    syncHostSound();
    $('reception-character').classList.toggle('speaking', speaking);
    if (typingIndex >= text.length) {
      finishDialogue();
      return;
    }
    dialogueTimer = schedule(() => typeDialogue(run), pause ? 230 : 27);
  }
  function finishDialogue() {
    // Keep the entrance token intact so sticker sway survives the end of speech.
    stopSound('host');
    typingIndex = cfg.receptionLine.length;
    $('dialogue-text').textContent = cfg.receptionLine;
    $('reception-character').classList.remove('speaking');
    $('skip-dialogue').hidden = true;
    $('reception-actions').hidden = false;
    dialogueComplete = true;
    revealReceptionCRT();
    announce(cfg.receptionLine);
  }
  // One session clock drives host speech, simulated chat and featured deals.
  function ensureSession() {
    if (sessionStarted) return;
    sessionStarted = true;
    model.phase = 'active';
    model.elapsed = 0;
    nextChat = 450;
    nextDeal = cfg.livePacing.dealMin;
    addMessage('club host', 'Welcome to our Mega Live Sale! ✦');
    addMessage('peach.exe', 'Fishy clipsy is calling my name 💗');
    addMessage('mimi', 'I’m just here to look…');
    speak();
    renderDeals();
  }

  function updateHostMouth() {
    if (!model.hostSpeaking) {
      model.mouthOpen = false;
      return;
    }
    if (model.elapsed < nextMouth) return;
    const phrasePause = (model.elapsed - speechStart) % 1400 > 1190;
    model.mouthOpen = phrasePause ? false : !model.mouthOpen;
    const delay = phrasePause
      ? 180
      : model.mouthOpen
        ? 110 + speechRandom() * 100
        : 70 + speechRandom() * 70;
    nextMouth = model.elapsed + delay;
  }
  function updateLiveSpeech() {
    if (model.elapsed >= nextSpeech) speak();
    model.hostSpeaking = model.elapsed < speechUntil;
    syncHostSound();
    updateHostMouth();
  }
  function updateLiveDeal() {
    if (model.elapsed < nextDeal) return;
    const available = cfg.products.filter((product) => !product.soldOut);
    const choices = available.filter((product) => product.id !== model.featured);
    model.featured = choices[Math.floor(random() * choices.length)].id;
    deals = [model.featured, available.find((product) => product.id !== model.featured).id];
    speak();
    renderDeals();
    nextDeal =
      model.elapsed +
      cfg.livePacing.dealMin +
      random() * (cfg.livePacing.dealMax - cfg.livePacing.dealMin);
  }
  function updateLiveSession() {
    updateLiveSpeech();
    updateLiveDeal();
    if (model.elapsed < nextChat) return;
    fictionalChat();
    nextChat = model.elapsed + chatDelay();
  }
  function sessionTick() {
    const now = performance.now();
    if (!model.playing || document.hidden) {
      lastTick = now;
      return;
    }
    const elapsed = Math.min(400, now - lastTick);
    model.elapsed += elapsed;
    satisfaction.tick(elapsed);
    updateScreenLag(now);
    lastTick = now;
    if (model.phase === 'active') updateLiveSession();
    else {
      model.mouthOpen = false;
      model.hostSpeaking = false;
    }
  }
  function startTicker() {
    if (ticker) return;
    lastTick = performance.now();
    ticker = setInterval(sessionTick, 100);
  }
  async function shopping(view, mode = 'push', focusItem = null) {
    if (model.breakdownPending) return;
    if (model.phase === 'failure' || model.phase === 'ending') {
      showEnding(mode);
      return;
    }
    receptionRun++;
    stopReceptionMotion();
    $('reception-character').classList.remove('speaking');
    closeCart(false);
    ensureSession();
    setRoute(view, mode);
    $('live-screen').hidden = view !== 'live';
    $('shop-screen').hidden = view !== 'shop';
    $('live-tab').classList.toggle('active', view === 'live');
    $('shop-tab').classList.toggle('active', view === 'shop');
    $('live-tab').setAttribute('aria-pressed', String(view === 'live'));
    $('shop-tab').setAttribute('aria-pressed', String(view === 'shop'));
    $(view === 'live' ? 'live-stage-slot' : 'shop-stage-slot').append($('broadcast'));
    if (view === 'shop') catalogue.refresh();
    model.playing = true;
    startTicker();
    if (!artworkPromise)
      artworkPromise = createSerotoninArtwork(model)
        .then((a) => {
          artwork = a;
          return a;
        })
        .catch((e) => {
          toast('The live artwork could not load. Check the artwork files.');
          console.error(e);
        });
    await artworkPromise;
    if (model.playing && !document.hidden) artwork?.start();
    if (focusItem) catalogue.focus(focusItem);
  }
  function speak() {
    const p = getProduct(model.featured),
      lines = [
        `${p.name} — your next little obsession!`,
        `${fmt(p.price)} VND for ${p.name}. Look at that deal!`,
        `A new look, a new you? ${p.name} is waiting.`,
        `Just one more little thing… how about ${p.name}?`,
        `The live price is ${fmt(p.price)} VND. Take a closer look!`,
        `${p.name}, a little treat for your next era.`,
        `You came to browse. Now ${p.name} has your attention!`,
        `A full cart, a fresh identity? Meet ${p.name}.`
      ];
    let pick = Math.floor(speechRandom() * lines.length);
    if (pick === lastLine) pick = (pick + 1) % lines.length;
    lastLine = pick;
    $('host-caption').textContent = `“${lines[pick]}”`;
    model.speechSerial++;
    speechStart = model.elapsed;
    speechUntil =
      model.elapsed +
      cfg.livePacing.speechMin +
      speechRandom() * (cfg.livePacing.speechMax - cfg.livePacing.speechMin);
    nextSpeech =
      speechUntil +
      cfg.livePacing.pauseMin +
      speechRandom() * (cfg.livePacing.pauseMax - cfg.livePacing.pauseMin);
    nextMouth = model.elapsed;
    model.hostSpeaking = true;
  }

  // Chat uses uneven pauses; user messages remain local to this visit.
  function chatDelay() {
    // Alternating lulls, ordinary replies and short clusters; each duration is sampled.
    const rhythm = cfg.livePacing.chatRhythm,
      phase = chatBeat++ % 7,
      range = phase === 0 ? rhythm.lull : phase < 4 ? rhythm.burst : rhythm.normal;
    return range[0] + chatRandom() * (range[1] - range[0]);
  }
  function addMessage(name, text, own = false) {
    const width =
      text.length < 17
        ? 44 + chatRandom() * 12
        : text.length < 45
          ? 65 + chatRandom() * 16
          : 93 + chatRandom() * 7;
    historyMessages.push({ name, text, own, time: model.elapsed, width: Math.round(width) });
    if (historyMessages.length > 100) historyMessages.shift();
    renderChat();
  }
  function renderChat() {
    const feed = $('chat-feed');
    feed.replaceChildren();
    const shown = historyMessages.slice(-6);
    for (const [i, m] of shown.entries()) {
      const li = document.createElement('li');
      li.classList.toggle('own', m.own);
      li.classList.toggle('incoming', i === shown.length - 1);
      li.style.setProperty('--bubble-width', m.width + '%');
      li.classList.toggle('long-message', m.text.length > 65);
      const b = document.createElement('b');
      b.textContent = m.name;
      const span = document.createElement('span');
      span.textContent = m.text;
      li.append(b, span);
      feed.append(li);
    }
    if (feed.clientHeight) {
      while (
        feed.children.length > 1 &&
        feed.firstElementChild.getBoundingClientRect().top < feed.getBoundingClientRect().top
      )
        feed.firstElementChild.remove();
    }
    feed.scrollTop = feed.scrollHeight;
  }
  function fictionalChat() {
    const p = getProduct(model.featured),
      name = cfg.usernames[Math.floor(random() * cfg.usernames.length)];
    const pool = [
      ...cfg.comments,
      'omg 💗',
      'wait…',
      'NEED',
      '✦ ✦ ✦',
      'so cute!',
      'I said I was only looking but now I am imagining a whole new outfit around {item}.',
      'Does anyone else have three things just like this at home and still want another one?',
      '{item} looks so good here. Will I still want it after the live ends?'
    ];
    let lines = pool
      .map((line) => line.replaceAll('{item}', p.name))
      .filter((line) => !historyMessages.slice(-3).some((m) => m.text === line));
    let line = lines[Math.floor(random() * lines.length)];
    if (model.adds >= 10 && random() < 0.4)
      line = [
        'Did the stream freeze for anyone else?',
        'The signal is getting weird…',
        'Wait, I can barely see it now'
      ][Math.floor(random() * 3)];
    addMessage(name, line);
    $('viewer-count').textContent = fmt(2400 + Math.floor(random() * 260));
  }
  function sendChat(event) {
    event.preventDefault();
    const input = $('chat-input'),
      value = input.value.trim();
    if (!value || model.phase !== 'active') return;
    addMessage('You', value, true);
    input.value = '';
    announce('Message sent.');
  }
  function renderDeals() {
    const parent = $('live-deals');
    parent.replaceChildren();
    for (const id of deals) {
      const p = getProduct(id),
        card = document.createElement('article');
      card.className = 'deal-card';
      card.innerHTML = `<img class="deal-picture" src="assets/redesign/${p.image}.webp" alt="${p.name}"><div class="deal-info"><h2>${p.name}</h2><s>${fmt(p.oldPrice)}</s><strong>${fmt(p.price)}</strong></div><div class="deal-actions"><span class="sale-banner">SALE ${p.sale}%</span><button class="see-more" data-see="${p.id}">View item</button><button class="buy-now" data-add="${p.id}">Buy now</button></div>`;
      parent.append(card);
    }
  }
  function renderGrid() {
    catalogue.reset();
  }
  // Totals use one selected voucher and the current cart quantities.
  function cartCount() {
    return Array.from(cart.values()).reduce((a, b) => a + b, 0);
  }
  function subtotal() {
    return Array.from(cart).reduce((sum, [id, q]) => sum + getProduct(id).price * q, 0);
  }
  function totals() {
    const sub = subtotal(),
      discount = voucher === 'half' && sub >= 500000 ? Math.round(sub * 0.5) : 0;
    return { sub, discount, total: sub - discount };
  }
  function updateBadge() {
    $('cart-badge').textContent = cartCount();
    $('cart-toggle').setAttribute('aria-label', `Open cart, ${cartCount()} items`);
    refreshCartPrompt();
  }
  // A single checkout invitation per visit, triggered by the same cumulative adds as the glitch.
  function positionCartPrompt() {
    const prompt = $('cart-prompt');
    if (prompt.hidden) return;
    const frame = $('composition').getBoundingClientRect(),
      button = $('cart-toggle').getBoundingClientRect(),
      scale = frame.width / 1920;
    const center = (button.left + button.width / 2 - frame.left) / scale,
      left = Math.max(24, Math.min(1920 - 464, center - 360));
    prompt.style.left = left + 'px';
    prompt.style.setProperty('--cart-tail', center - left - 12 + 'px');
  }
  function refreshCartPrompt() {
    const show =
      !cartPromptDismissed &&
      model.adds >= cfg.screenLagAt &&
      cartCount() > 0 &&
      model.phase === 'active' &&
      ['live', 'shop'].includes(model.view) &&
      $('cart-drawer').hidden;
    $('cart-prompt').hidden = !show;
    $('cart-toggle').classList.toggle('cart-urgent', show);
    if (show) {
      $('cart-toggle').setAttribute('aria-describedby', 'cart-prompt-message');
      positionCartPrompt();
    } else $('cart-toggle').removeAttribute('aria-describedby');
  }
  function dismissCartPrompt() {
    cartPromptDismissed = true;
    refreshCartPrompt();
  }
  function fly(source) {
    if (model.reduced || !source) return;
    const r = $('composition').getBoundingClientRect(),
      from = source.getBoundingClientRect(),
      to = $('cart-toggle').getBoundingClientRect(),
      scale = r.width / 1920;
    const el = document.createElement('span');
    el.className = 'cart-flight';
    el.textContent = '+1';
    const x = (from.left + from.width / 2 - r.left) / scale,
      y = (from.top + from.height / 2 - r.top) / scale;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    $('composition').append(el);
    el.animate(
      [
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        {
          transform: `translate(${(to.left + to.width / 2 - r.left) / scale - x}px,${(to.top + to.height / 2 - r.top) / scale - y}px) scale(.55)`,
          opacity: 0.4
        }
      ],
      { duration: 650, easing: 'cubic-bezier(.15,.6,.3,1)' }
    );
    schedule(() => el.remove(), 700);
  }
  // Successful adds drive immediate excitement and cumulative signal pressure.
  // Checkout alone records confirmed purchase history.
  function hideAddBanner() {
    $('add-banner')
      .getAnimations({ subtree: true })
      .forEach((a) => a.cancel());
    $('add-banner').hidden = true;
    $('add-stars').replaceChildren();
  }
  // AI assisted in calculating seeded reward positions for each successful addition.
  function showAddBanner() {
    if (addBannerTimer) {
      clearTimeout(addBannerTimer);
      timers.delete(addBannerTimer);
    }
    hideAddBanner();
    $('add-banner').hidden = false;
    const word = $('add-word'),
      rng = makeSerotoninRandom(model.seed ^ Math.imul(model.adds, 7919));
    if (!model.reduced) {
      word.animate(
        [
          { transform: 'translate(-50%,-50%) scale(1.9) rotate(-15deg)', opacity: 0 },
          { transform: 'translate(-50%,-50%) scale(.9) rotate(3deg)', opacity: 1, offset: 0.14 },
          { transform: 'translate(-50%,-50%) scale(1.05) rotate(-5deg)', opacity: 1, offset: 0.24 },
          { transform: 'translate(-50%,-50%) scale(1) rotate(-3deg)', opacity: 1, offset: 0.36 },
          { transform: 'translate(-50%,-50%) scale(1) rotate(-3deg)', opacity: 1, offset: 0.68 },
          { transform: 'translate(-50%,-50%) scale(.8) rotate(5deg)', opacity: 0 }
        ],
        { duration: 1050, easing: 'ease-out', fill: 'forwards' }
      );
      for (let i = 0; i < 20; i++) {
        const star = document.createElement('span'),
          angle = ((i + rng() * 0.6) * Math.PI * 2) / 20,
          distance = 340 + rng() * 460,
          size = 28 + rng() * 55;
        star.className = 'add-star';
        star.style.width = star.style.height = `${size}px`;
        star.style.background = ['#ffce00', '#aaec00', '#ffffff', '#ff00ba'][i % 4];
        $('add-stars').append(star);
        const x = Math.cos(angle) * distance,
          y = Math.sin(angle) * distance * 0.66;
        star.animate(
          [
            { transform: 'translate(-50%,-50%) scale(.15) rotate(0deg)', opacity: 0 },
            {
              transform: `translate(calc(-50% + ${x * 0.25}px),calc(-50% + ${y * 0.25}px)) scale(1.2) rotate(45deg)`,
              opacity: 1,
              offset: 0.18
            },
            {
              transform: `translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) scale(.3) rotate(${120 + rng() * 240}deg)`,
              opacity: 0
            }
          ],
          {
            duration: 700 + rng() * 350,
            delay: 30 + rng() * 80,
            easing: 'cubic-bezier(.12,.65,.4,1)',
            fill: 'both'
          }
        );
      }
    }
    addBannerTimer = schedule(() => {
      hideAddBanner();
      addBannerTimer = null;
    }, 1150);
  }
  function clearScreenLag() {
    $('composition').classList.remove('screen-lag');
    $('screen-lag-overlay').hidden = true;
    nextScreenLag = 0;
  }
  // AI assisted in smoothing the shared visual and audio intensity over elapsed time.
  function updateScreenLag(now = performance.now()) {
    const dt = Math.max(0, Math.min(250, now - pressureTime));
    pressureTime = now;
    model.signalPressure += (pressureTarget() - model.signalPressure) * (1 - Math.exp(-dt / 650));
    if (!pressure() || model.reduced) {
      clearScreenLag();
      return;
    }
    const root = $('composition');
    root.classList.add('screen-lag');
    $('screen-lag-overlay').hidden = false;
    const strength = pressure();
    root.style.setProperty('--lag-opacity', String(0.27 * strength));
    if (now < nextScreenLag) return;
    const kick = lagRandom() < strength * 0.7;
    root.style.setProperty('--lag-rgb', `${kick ? strength * 4 : 0}px`);
    root.style.setProperty('--lag-blur', `${kick ? strength * 0.8 : 0}px`);
    root.style.setProperty('--lag-x', `${kick ? (lagRandom() - 0.5) * (strength * 21) : 0}px`);
    root.style.setProperty('--lag-y', `${kick ? (lagRandom() - 0.5) * 6 * strength : 0}px`);
    root.style.setProperty('--lag-skew', `${kick ? (lagRandom() - 0.5) * 0.7 * strength : 0}deg`);
    root.style.setProperty('--lag-shift', `${kick ? (lagRandom() - 0.5) * 35 * strength : 0}deg`);
    root.style.setProperty('--lag-slice', `${Math.floor(lagRandom() * 95)}%`);
    nextScreenLag = now + 100 + lagRandom() * (450 - strength * 230);
    screenLagBeats++;
  }
  function addToCart(id, source) {
    const p = getProduct(id);
    if (!p || p.soldOut || model.phase !== 'active' || model.breakdownPending) return false;
    cart.set(id, (cart.get(id) || 0) + 1);
    model.adds++;
    satisfaction.add();
    updateScreenLag();
    syncNoise();
    showAddBanner();
    $('signal-meter').textContent =
      model.adds < 5 ? 'LIVE' : model.adds < 10 ? 'SIGNAL UNSTABLE' : 'SIGNAL FADING';
    model.imprints.push(SerotoninPrint.stamp(p, model.adds, model.seed, model.elapsed));
    checkoutPhase = 'cart';
    updateBadge();
    play('add', 0.7);
    fly(source);
    announce(`${p.name} added. ${cartCount()} items in your cart.`);
    if (!$('cart-drawer').hidden) renderCart();
    return true;
  }
  // Freeze purchased lines and split the voucher discount without losing rounding đồng.
  // AI assisted in allocating rounded discounts while preserving the order total.
  function confirmPurchase() {
    if (checkoutPhase !== 'review' || !cart.size || model.breakdownPending) return;
    const summary = totals(),
      count = cartCount(),
      orderId = `SC-${String(model.orders.length + 1).padStart(3, '0')}`;
    let running = 0,
      allocated = 0;
    const lines = Array.from(cart, ([id, quantity], i) => {
      const p = getProduct(id),
        sub = p.price * quantity;
      running += sub;
      const next = Math.round((summary.discount * running) / summary.sub),
        discount = next - allocated;
      allocated = next;
      return Object.freeze({
        id: p.id,
        name: p.name,
        image: p.image,
        quantity,
        unitPrice: p.price,
        subtotal: sub,
        discount,
        lineTotal: sub - discount,
        orderId,
        index: i + 1,
        key: SerotoninPrint.hash(`${orderId}/${id}/${quantity}`, model.seed)
      });
    });
    const order = Object.freeze({
      id: orderId,
      ...summary,
      count,
      lines: Object.freeze(lines),
      time: model.elapsed
    });
    model.orders.push(order);
    model.purchaseHistory.push(...lines);
    model.purchasedCount += count;
    receipt = order;
    cart.clear();
    updateBadge();
    checkoutPhase = 'confirmed';
    renderCart();
    announce('Order confirmed. No payment taken.');
    if (model.purchasedCount >= cfg.purchaseThreshold) failSignal();
    else play('confirm', 0.8);
  }
  // The drawer switches between quantities, order review and confirmation.
  function openCart() {
    if (model.phase !== 'active') return;
    if (model.adds >= cfg.screenLagAt) dismissCartPrompt();
    cartReturnFocus = document.activeElement;
    $('cart-backdrop').hidden = false;
    $('cart-drawer').hidden = false;
    renderCart();
    $('close-cart').focus();
  }
  function closeCart(restore = true) {
    const wasOpen = !$('cart-drawer').hidden;
    $('cart-backdrop').hidden = true;
    $('cart-drawer').hidden = true;
    if (restore && wasOpen && cartReturnFocus?.isConnected)
      cartReturnFocus.focus({ preventScroll: true });
  }

  function cartButton(label, action, id = '', className = '') {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = action;
    button.id = id;
    button.className = className;
    return button;
  }
  function renderCartTotals() {
    const summary = totals();
    $('cart-totals').hidden = checkoutPhase === 'confirmed';
    $('cart-totals').innerHTML =
      `<p><span>Subtotal</span><span>${money(summary.sub)}</span></p>${summary.discount ? `<p><span>Demo voucher</span><span>−${money(summary.discount)}</span></p>` : ''}<p class="total"><span>Total</span><span>${money(summary.total)}</span></p>`;
  }
  function renderOrderConfirmed(content, actions) {
    content.innerHTML = `<div class="checkout-summary"><span class="confirmation-mark">✦</span><h3>CHOT DON!</h3><p>Demo order confirmed.</p><p>${receipt.count} items · ${money(receipt.total)}</p><p>No payment was taken. Nothing will be shipped.</p></div>`;
    actions.append(
      cartButton('Continue watching', () => {
        checkoutPhase = 'cart';
        closeCart();
      })
    );
  }
  function reviewLines() {
    const list = document.createElement('ul');
    for (const [id, quantity] of cart) {
      const line = document.createElement('li');
      line.textContent = `${quantity} × ${getProduct(id).name}`;
      list.append(line);
    }
    return list;
  }
  function renderOrderReview(content, actions) {
    const panel = document.createElement('div');
    panel.className = 'checkout-summary';
    panel.innerHTML = '<h3>Review your order</h3><p>Check your items before confirming.</p>';
    panel.append(reviewLines());
    content.append(panel);
    actions.append(
      cartButton(
        'Edit cart',
        () => {
          checkoutPhase = 'cart';
          renderCart();
        },
        '',
        'secondary'
      ),
      cartButton('Confirm order', confirmPurchase, 'confirm-checkout')
    );
  }
  function renderCartRow(id, quantity) {
    const product = getProduct(id),
      row = document.createElement('article');
    row.className = 'cart-row';
    row.dataset.id = id;
    row.innerHTML = `<img src="assets/redesign/${product.image}.webp" alt=""><div><h3>${product.name}</h3><p>${money(product.price * quantity)}</p><div class="quantity"><button data-decrease="${id}" aria-label="Decrease ${product.name} quantity">−</button><span>${quantity}</span><button data-add="${id}" aria-label="Increase ${product.name} quantity">+</button><button class="remove-item" data-remove="${id}">Remove</button></div></div>`;
    return row;
  }
  function renderCartItems(content, actions) {
    if (!cart.size)
      content.innerHTML =
        '<p class="empty-cart">Your cart is empty.<br>Use + on a product to add it.</p>';
    for (const [id, quantity] of cart) content.append(renderCartRow(id, quantity));
    const checkout = cartButton(
      'Checkout',
      () => {
        checkoutPhase = 'review';
        renderCart();
      },
      'checkout'
    );
    checkout.disabled = !cart.size;
    actions.append(checkout);
  }
  function renderCart() {
    const content = $('cart-content'),
      actions = $('checkout-actions');
    content.replaceChildren();
    actions.replaceChildren();
    renderCartTotals();
    if (checkoutPhase === 'confirmed') return renderOrderConfirmed(content, actions);
    if (checkoutPhase === 'review') return renderOrderReview(content, actions);
    renderCartItems(content, actions);
  }
  function removeItem(id, all = false) {
    if (!cart.has(id)) return;
    const q = cart.get(id);
    if (all || q === 1) cart.delete(id);
    else cart.set(id, q - 1);
    updateBadge();
    renderCart();
    announce('Cart updated. Confirmed purchases are unchanged.');
  }
  function failSignal() {
    if (model.phase !== 'active') return;
    model.phase = 'failure';
    refreshCartPrompt();
    model.breakdownPending = false;
    clearScreenLag();
    hideAddBanner();
    closeCart(false);
    $('failure-overlay').classList.remove('blackout');
    $('failure-overlay').hidden = false;
    model.mouthOpen = false;
    stopAudio();
    play('beep', 0.45, { duration: 260 });
    schedule(() => play('lost', 0.65), 260);
    schedule(
      () => {
        $('failure-overlay').classList.add('blackout');
        pauseSession();
      },
      Math.max(0, cfg.failureMs - cfg.blackoutMs)
    );
    schedule(() => showEnding(), cfg.failureMs);
  }
  // Blackout → typed CTA held until See receipt or Back to the street.
  // The receipt has no automatic return timer; manual reflection keeps its session.
  function finalReflection(initial = false) {
    if (model.phase !== 'ending' || (!initial && model.endingStage !== 'receipt')) return;
    if (!endingTimer) {
      endingLast = performance.now();
      endingTimer = setInterval(tickEnding, 40);
    }
    model.endingStage = initial ? 'intro-typing' : 'final-typing';
    reflectionStarted = model.endingElapsed;
    receiptArt.suspend();
    stopSound('ambience');
    stopSound('blip');
    $('receipt-page').hidden = true;
    $('receipt-page').inert = true;
    $('signal-intro').hidden = false;
    $('signal-intro').inert = false;
    $('ending').classList.remove('receipt-visible');
    $('final-actions').hidden = true;
    reflectionIds.forEach((id) => {
      $(id).textContent = '';
      $(id).classList.remove('is-typing');
    });
    $('ending-question').focus({ preventScroll: true });
    announce(reflectionLines.join(' '));
  }
  function viewReceipt() {
    if (
      !receiptArt.state.loaded ||
      model.endingStage === 'transition' ||
      model.endingStage === 'receipt'
    )
      return;
    if (!endingTimer) {
      endingLast = performance.now();
      endingTimer = setInterval(tickEnding, 40);
    }
    stopSound('typing');
    model.endingStage = 'transition';
    transitionStarted = model.endingElapsed;
    $('signal-intro').inert = true;
    $('receipt-page').hidden = false;
    $('receipt-page').inert = false;
    receiptArt.reveal();
    syncSceneAudio();
    requestAnimationFrame(() => {
      if (model.endingStage === 'transition') $('ending').classList.add('receipt-visible');
    });
  }
  function showEnding(mode = 'push') {
    if (model.phase === 'ending') return;
    model.phase = 'ending';
    model.endingStage = 'loading';
    model.endingElapsed = 0;
    model.breakdownPending = false;
    pauseSession();
    clearScheduled();
    stopEndingSequence();
    closeCart(false);
    const token = endingRun;
    $('failure-overlay').hidden = true;
    $('failure-overlay').classList.remove('blackout');
    setRoute('ending', mode);
    $('ending').classList.remove('receipt-visible');
    $('signal-intro').hidden = true;
    $('receipt-page').hidden = true;
    $('receipt-page').inert = true;
    $('receipt-loading').hidden = true;
    $('receipt-error').hidden = true;
    $('receipt-save').disabled = true;
    $('view-receipt').disabled = true;
    $('receipt-list').replaceChildren(
      ...model.purchaseHistory.map((s) => {
        const li = document.createElement('li');
        li.textContent = `${s.orderId}.${s.index}. ${s.name} · quantity ${s.quantity} × ${money(s.unitPrice)} · discount ${money(s.discount)} · paid ${money(s.lineTotal)}`;
        return li;
      })
    );
    if (!model.purchaseHistory.length) {
      const li = document.createElement('li');
      li.textContent = 'No purchases. Total 0 VND.';
      $('receipt-list').append(li);
    }
    $('receipt-pause').textContent = 'Pause artwork';
    $('receipt-pause').setAttribute('aria-pressed', 'false');
    endingLast = performance.now();
    finalReflection(true);
    receiptArt
      .start(model.purchaseHistory, { defer: true })
      .then(() => {
        if (token !== endingRun || model.phase !== 'ending') return;
        $('receipt-save').disabled = false;
        $('view-receipt').disabled = false;
      })
      .catch((e) => {
        if (token !== endingRun) return;
        console.error(e);
        $('receipt-error').hidden = false;
        announce('The receipt could not load. You can return to the street.');
      });
  }
  // AI assisted in advancing the delayed CTA text only while the page is visible.
  function tickEnding() {
    const now = performance.now(),
      dt = Math.min(100, now - endingLast);
    endingLast = now;
    if (document.hidden) return;
    model.endingElapsed += dt;
    if (model.endingStage === 'intro-typing' || model.endingStage === 'final-typing') {
      const typingElapsed = model.endingElapsed - reflectionStarted - cfg.ending.leadInMs;
      if (typingElapsed < 0) return;
      if (!model.reduced) play('typing', 0.7, { loop: true });
      const totalChars = reflectionLines.join('').length;
      let remaining = model.reduced ? totalChars : Math.floor(typingElapsed / cfg.ending.typeMs);
      reflectionLines.forEach((line, i) => {
        const count = Math.max(0, Math.min(line.length, remaining));
        $(reflectionIds[i]).textContent = line.slice(0, count);
        $(reflectionIds[i]).classList.toggle(
          'is-typing',
          !model.reduced && remaining >= 0 && remaining < line.length
        );
        remaining -= line.length;
      });
      if (remaining >= 0) {
        stopSound('typing');
        model.endingStage = 'final';
        $('final-actions').hidden = false;
        clearInterval(endingTimer);
        endingTimer = null;
      }
    }
    if (
      model.endingStage === 'transition' &&
      model.endingElapsed - transitionStarted >= cfg.ending.transitionMs
    ) {
      model.endingStage = 'receipt';
      $('signal-intro').hidden = true;
      $('receipt-stage').focus({ preventScroll: true });
      announce('Your receipt. Pause the artwork to read it, or save your receipt.');
      clearInterval(endingTimer);
      endingTimer = null;
    }
  }
  // Leaving stops every scene; a new visit resets purchases and random seeds.
  function leaveShop() {
    stopEndingSequence();
    receiptArt.stop();
    const detail = {
      shopId: cfg.shopId,
      completed: model.phase === 'ending',
      adds: model.adds,
      orders: model.orders.length,
      purchasedItems: model.purchasedCount,
      returnPosition
    };
    pauseSession();
    clearScheduled();
    receptionRun++;
    stopReceptionMotion();
    closeCart(false);
    $('failure-overlay').hidden = true;
    setRoute('departure');
    document.body.classList.add('booting');
    $('asset-loading').hidden = false;
    model.phase = 'departed';
    window.dispatchEvent(new CustomEvent('serotonin:return', { detail }));
    if (onReturn) {
      onReturn(detail);
      return;
    }
    if (cfg.streetUrl) {
      location.assign(cfg.streetUrl);
      return;
    }
    location.assign('../../landing/index.html');
  }
  function newVisit(options = {}) {
    cartPromptDismissed = false;
    stopEndingSequence();
    model.endingStage = null;
    model.endingElapsed = 0;
    receiptArt.stop();
    pauseSession();
    clearScheduled();
    model.seed = getSerotoninSeed();
    lagRandom = makeSerotoninRandom(model.seed ^ 0x43bf91);
    screenLagBeats = 0;
    model.purchasedCount = 0;
    model.purchaseHistory = [];
    model.orders = [];
    model.breakdownPending = false;
    satisfaction.reset();
    random = makeSerotoninRandom(model.seed);
    chatRandom = makeSerotoninRandom(model.seed ^ 0x195b81);
    chatBeat = 0;
    model.imprints = [];
    speechRandom = makeSerotoninRandom(model.seed ^ 0x74ba91);
    nextSpeech = 0;
    nextMouth = 0;
    lastLine = -1;
    model.speechSerial = 0;
    model.hostSpeaking = false;
    model.adds = 0;
    model.signalPressure = 0;
    pressureTime = performance.now();
    model.featured = 'fish';
    model.elapsed = 0;
    model.phase = 'idle';
    cart.clear();
    historyMessages = [];
    sessionStarted = false;
    deals = ['fish', 'shoes'];
    checkoutPhase = 'cart';
    voucher = null;
    receipt = null;
    dialogueComplete = false;
    onReturn = typeof options.onReturn === 'function' ? options.onReturn : null;
    returnPosition = options.returnPosition ?? null;
    if (typeof options.reducedMotion === 'boolean') setMotion(options.reducedMotion);
    if (typeof options.soundEnabled === 'boolean') {
      soundEnabled = options.soundEnabled;
      updateSound();
    }
    updateBadge();
    renderGrid();
    $('signal-meter').textContent = 'LIVE';
    reception();
  }
  function updateSound() {
    $('sound-toggle').setAttribute('aria-pressed', String(soundEnabled));
    $('sound-toggle').textContent = soundEnabled ? 'Sound on' : 'Sound off';
    if (soundEnabled) {
      hostBlocked = false;
      hostContext?.resume().catch(() => {});
      syncHostSound();
    } else stopAudio();
  }
  document.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.add) addToCart(button.dataset.add, button);
    else if (button.dataset.see) shopping('shop', 'push', button.dataset.see);
    else if (button.dataset.remove) removeItem(button.dataset.remove, true);
    else if (button.dataset.decrease) removeItem(button.dataset.decrease);
    else if (button.classList.contains('street-exit')) leaveShop();
    else if (button.dataset.voucher) {
      const kind = button.dataset.voucher;
      voucher = kind;
      document
        .querySelectorAll('.voucher')
        .forEach((v) => v.classList.toggle('applied', v.contains(button)));
      document
        .querySelectorAll('[data-voucher]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.voucher === kind)));
      $('voucher-status').textContent =
        kind === 'club'
          ? 'Club voucher claimed. Demo offers unlock at 500,000 VND.'
          : kind === 'half'
            ? '50% demo discount selected. Applies over 500,000 VND.'
            : 'Free shipping selected. This demo has no delivery charge.';
    }
  });
  // Named controls share these bindings; product buttons use the delegated handler above.
  const clicks = {
    'receipt-pause': () => {
      const paused = receiptArt.toggle();
      $('receipt-pause').textContent = paused ? 'Animate artwork' : 'Pause artwork';
      $('receipt-pause').setAttribute('aria-pressed', String(paused));
    },
    'receipt-save': () => receiptArt.save(),
    'receipt-reflect': () => finalReflection(),
    'view-receipt': viewReceipt,
    'receipt-error-reflect': () => {
      model.endingStage = 'receipt';
      finalReflection();
    },
    'menu-street': leaveShop,
    'menu-new': () => newVisit(),
    'menu-reset': () => {
      cart.clear();
      voucher = null;
      checkoutPhase = 'cart';
      updateBadge();
      renderCart();
      renderGrid();
      toast('Cart cleared.');
    },
    'watch-live': () => {
      stopSound('host');
      shopping('live');
    },
    'skip-dialogue': finishDialogue,
    'live-tab': () => shopping('live'),
    'shop-tab': () => shopping('shop'),
    'back-full-live': () => shopping('live'),
    'home-logo': leaveShop,
    'cart-toggle': openCart,
    'dismiss-cart-prompt': () => {
      dismissCartPrompt();
      $('cart-toggle').focus({ preventScroll: true });
    },
    'close-cart': () => closeCart(),
    'cart-backdrop': () => closeCart(),
    'sound-toggle': () => {
      soundEnabled = !soundEnabled;
      updateSound();
    },
    'motion-toggle': () => setMotion(!model.reduced)
  };
  for (const [id, handler] of Object.entries(clicks)) $(id).onclick = handler;
  $('chat-form').onsubmit = sendChat;
  $('product-search').oninput = renderGrid;
  motionMedia.addEventListener('change', (e) => setMotion(e.matches));
  // Keep keyboard focus inside the cart and pause animation when the tab is hidden.
  document.addEventListener('keydown', (e) => {
    if (document.querySelector('.club-panel[open]')) return;
    if (!$('cart-drawer').hidden) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCart();
      }
      if (e.key === 'Tab') {
        const items = Array.from(
          $('cart-drawer').querySelectorAll('button:not(:disabled),input')
        ).filter((x) => x.offsetParent);
        const first = items[0],
          last = items.at(-1);
        if (!$('cart-drawer').contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    } else if (e.key === 'Escape' && (model.view === 'live' || model.view === 'shop')) reception();
  });
  window.addEventListener('popstate', () => {
    if (model.phase === 'departed') {
      setRoute('departure', 'replace');
      return;
    }
    if (model.phase === 'ending' || model.phase === 'failure') {
      showEnding('replace');
      history.replaceState({ view: 'ending' }, '', '#ending');
      return;
    }
    const view = location.hash.slice(1);
    if (view === 'live' || view === 'shop') shopping(view, 'none');
    else reception('none');
  });
  // Browsers unlock audio on the first click or key press. Keep the default enabled.
  for (const event of ['pointerdown', 'keydown'])
    document.addEventListener(event, () => {
      if (soundEnabled) {
        hostBlocked = false;
        hostContext
          ?.resume()
          .then(syncHostSound)
          .catch(() => {});
        queueMicrotask(syncHostSound);
      }
    });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopAudio();
      artwork?.stop();
      receiptArt.suspend();
    } else if (
      model.phase === 'ending' &&
      (model.endingStage === 'receipt' || model.endingStage === 'transition')
    ) {
      receiptArt.resume();
    } else if (model.playing) {
      lastTick = performance.now();
      artwork?.start();
    }
    if (!document.hidden) syncHostSound();
  });
  window.addEventListener('pagehide', () => {
    stopEndingSequence();
    receiptArt.stop();
    pauseSession();
    clearScheduled();
  });
  window.addEventListener('resize', resize);
  window.addEventListener('serotonin:enter', (e) => newVisit(e.detail || {}));
  // Expose entry, exit and read-only snapshots for the landing page and browser checks.
  window.Serotonin = {
    enter: newVisit,
    exit: leaveShop,
    getState: () => ({
      ...model,
      purchaseHistory: model.purchaseHistory.map((s) => ({ ...s })),
      orders: model.orders.map((o) => ({ ...o, lines: o.lines.map((s) => ({ ...s })) })),
      satisfaction: satisfaction.state,
      screenLag: {
        active: $('composition').classList.contains('screen-lag'),
        beats: screenLagBeats,
        startsAt: 4,
        strength: pressure(),
        target: pressureTarget()
      },
      endingTimerActive: !!endingTimer,
      imprints: model.imprints.map((s) => ({ ...s })),
      receiptArtwork: receiptArt.state,
      cart: Object.fromEntries(cart),
      cartCount: cartCount(),
      subtotal: subtotal(),
      chat: historyMessages.map((m) => ({ ...m })),
      checkoutPhase,
      timers: timers.size,
      tickerActive: !!ticker,
      playingAudio: sounds.size,
      audio: [...sounds].map((a) => ({
        name: a._name,
        track: a.track,
        level: a.gain?.gain.value ?? a.volume,
        rate: a.source?.playbackRate.value,
        distortion: a.wet?.gain.value
      })),
      frames: artwork?.frames,
      fps: artwork?.fps,
      ready: !!artwork,
      artworkLayout: artwork?.layout,
      catalogue: catalogue.state
    })
  };
  satisfaction.reset();
  setMotion(model.reduced);
  resize();
  renderGrid();
  updateBadge();
  // Keep the IDNA screen up until every scene's media and fonts are ready.
  // AI assisted in waiting for decoded pictures, audio and fonts before showing the shop.
  async function boot() {
    $('load-retry').hidden = true;
    $('load-status').textContent = 'Loading…';
    try {
      await SerotoninAssets.preload(cfg.sounds);
      artworkPromise = createSerotoninArtwork(model).then((a) => {
        artwork = a;
        return a;
      });
      await artworkPromise;
      bootReady = true;
      document.body.classList.remove('booting');
      $('asset-loading').hidden = true;
      $('viewport').inert = false;
      reception('replace');
    } catch (error) {
      console.error(error);
      $('load-status').textContent = 'Some files could not load. Please retry.';
      $('load-retry').hidden = false;
    }
  }
  $('load-retry').onclick = boot;
  boot();
})();

// Part 11. Information panel and settings menu.
/* Project windows stay outside the scaled 1920×1080 artwork for readable, responsive text. */
(() => {
  'use strict';
  const panels = [...document.querySelectorAll('.club-panel')];
  const $ = (id) => document.getElementById(id);
  // AI assisted in constraining panel positions to the visible browser area.
  function place(panel, x, y) {
    const box = panel.getBoundingClientRect(),
      edge = 8;
    panel.style.left = Math.max(edge, Math.min(x, innerWidth - box.width - edge)) + 'px';
    panel.style.top = Math.max(edge, Math.min(y, innerHeight - box.height - edge)) + 'px';
  }
  // Mirror the same sound and motion controls shown over the artwork.
  function syncSettings() {
    for (const kind of ['sound', 'motion']) {
      const source = $(kind + '-toggle'),
        target = $('settings-' + kind);
      target.textContent = source.textContent;
      target.setAttribute('aria-pressed', source.getAttribute('aria-pressed'));
    }
  }
  function openPanel(name) {
    const panel = $(name + '-panel');
    if (!panel) return;
    panels.forEach((other) => {
      if (other.open) other.close();
    });
    syncSettings();
    panel.showModal();
    const rect = panel.getBoundingClientRect();
    if (name === 'settings') {
      const anchor = [...document.querySelectorAll('[data-panel="settings"]')]
        .find((e) => e.getBoundingClientRect().width > 0)
        .getBoundingClientRect();
      place(panel, anchor.right - rect.width, anchor.bottom + 12);
    } else place(panel, (innerWidth - rect.width) / 2, (innerHeight - rect.height) / 2);
    panel.querySelector('.panel-close').focus({ preventScroll: true });
  }
  document
    .querySelectorAll('[data-panel]')
    .forEach((button) => button.addEventListener('click', () => openPanel(button.dataset.panel)));
  $('search-toggle').addEventListener('click', () => {
    $('product-search').dispatchEvent(new Event('input', { bubbles: true }));
    $('product-search').focus({ preventScroll: true });
  });
  for (const kind of ['sound', 'motion']) {
    $('settings-' + kind).onclick = () => {
      $(kind + '-toggle').click();
      syncSettings();
    };
    new MutationObserver(syncSettings).observe($(kind + '-toggle'), {
      attributes: true,
      attributeFilter: ['aria-pressed'],
      childList: true
    });
  }
  for (const id of ['menu-street', 'menu-reset', 'menu-new'])
    $(id).addEventListener('click', () => {
      if ($('settings-panel').open) $('settings-panel').close();
    });
  // Dragging and arrow keys keep each open panel inside the viewport.
  for (const panel of panels) {
    const bar = panel.querySelector('.panel-titlebar');
    let drag = null;
    panel.querySelector('.panel-close').onclick = () => panel.close();
    panel.addEventListener('click', (e) => {
      const r = panel.getBoundingClientRect();
      if (
        e.target === panel &&
        (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      )
        panel.close();
    });
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || e.button !== 0) return;
      const r = panel.getBoundingClientRect();
      drag = { id: e.pointerId, x: e.clientX - r.left, y: e.clientY - r.top };
      bar.setPointerCapture(e.pointerId);
      bar.classList.add('dragging');
      e.preventDefault();
    });
    bar.addEventListener('pointermove', (e) => {
      if (drag?.id === e.pointerId) place(panel, e.clientX - drag.x, e.clientY - drag.y);
    });
    const release = () => {
      drag = null;
      bar.classList.remove('dragging');
    };
    bar.addEventListener('pointerup', release);
    bar.addEventListener('pointercancel', release);
    bar.addEventListener('lostpointercapture', release);
    bar.addEventListener('keydown', (e) => {
      if (e.target !== bar || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key))
        return;
      e.preventDefault();
      const r = panel.getBoundingClientRect(),
        step = e.shiftKey ? 48 : 16;
      place(
        panel,
        r.left + (e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0),
        r.top + (e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0)
      );
    });
    panel.addEventListener('close', release);
  }
  window.addEventListener('resize', () =>
    panels
      .filter((p) => p.open)
      .forEach((p) => {
        const r = p.getBoundingClientRect();
        place(p, r.left, r.top);
      })
  );
  new MutationObserver(() =>
    panels.forEach((p) => {
      if (p.open) p.close();
    })
  ).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
})();
