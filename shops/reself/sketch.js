// ====== CONFIGURATION ======
// These values control tile sizes, spacing, vessel growth, colors, and pointer response.
// Bias towards smaller tiles: 1 = even distribution; >1 = more small tiles and a few large ones. Higher values create more small tiles.
const SIZE_POWER = 1.6;

const POP_DURATION = 250;       // Animation duration in milliseconds for tile pop-in and line drawing (0 = appear instantly)
const MIN_GAP = 20;              // Minimum spacing between tiles (smaller values create a tighter layout)

// ====== VEIN LAYOUT ======
const NET_CELLS_MIN = 2;          // Number of cell bodies
const NET_CELLS_MAX = 4;
const NET_SOMA_R_MIN = 40;        // Cell body radius
const NET_SOMA_R_MAX = 120;
const NET_DENDRITES_MIN = 2;      // Number of branches growing from each cell body
const NET_DENDRITES_MAX = 10;
const NET_BRANCH_DEPTH = 4;       // Number of branching levels, creating a capillary-like network
const NET_GROW_SPEED = 300;       // Pixels per second: strand growth speed (lower = slower, higher = faster)
const NET_SIZE_MIN = 50;          // Tile size along each strand
const NET_SIZE_MAX = 150;
const SOMA_SQ_MIN = 32;           // Tile size inside each cell body (smaller values create a tighter fit)
const SOMA_SQ_MAX = 60;
const NET_GAP_MIN = 10;           // Randomized spacing between tiles along each vessel
const NET_GAP_MAX = 50;
const GENERATED_IMAGE_RATIO = 0.7;
const SOMA_GROW_MS = 2500;         // Duration of the cell body expansion animation in milliseconds
const NET_AXON_W = 11;          // Main vessel width
const NET_DENDRITE_W = 6.5;     // Branch width
const NET_TWIG_W = 2.1;        // Small capillary width
const MIN_VISIBLE_STRAND_WIDTH = 2.5;
const VEIN_REPULSION_RADIUS = 220;
const DNA_AREA = { x: 40, y: 55, w: 1841, h: 762 };
const NET_LEFT = DNA_AREA.x + 80;
const NET_RIGHT = DNA_AREA.x + DNA_AREA.w - 80;
const NET_TOP = DNA_AREA.y + 80;
const NET_BOTTOM = DNA_AREA.y + DNA_AREA.h - 80;

// ====== COLORS (fixed, not randomized) ======
const BG_COLOR = '#ffffff';
let backgroundImage = null;
let dnaBackgroundImage = null;
let receptionistMainImage = null;
let boxchatMainImage = null;
let buttonGlossImage = null;
let buttonGlossHoverImage = null;
let mainpageReceptionistMotion = 'hidden';
let mainpageReceptionistMotionStartedAt = 0;
let mainpageGreetingStartedAt = 0;
let mainpageReceptionistTalking = false;
let mainpageCurrentMessage = '';
let mainpageCurrentMessageDuration = 3500;
let mainpageAwaitingOkay = false;
let mainpageChatStayUntil = 0;
let mainpageGenerationFinished = false;
let mainpagePostGenerationGreetingPending = false;
let lastCursorCircleAt = 0;
let lastCursorCircleX = -Infinity;
let lastCursorCircleY = -Infinity;
let bubbleImages = [];
let userPortraitImage = null;
const LINE_COLOR = '#123bff';
const SHIRT_COLOR = '#f000a8';

// ====== ARTBOARD IMAGES ======
const ARTBOARD_IDS = [1, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20];
const ARTBOARD_PATHS = ARTBOARD_IDS.map((id) => `assets/test-2/Artboard${id}.png`);
const SHIRT_SHARE = 0.4;

const IMG_PADDING = 2;         // Use smaller padding for smaller tiles (0 = image touches the tile edges)
const IMG_FIT = 'contain';     // 'cover' = fill the tile; 'contain' = show the entire image

// ====== CONNECTING LINES ======
const LINE_W = 1;
// Link each tile to nearby and older tiles to form a mesh.
const NEAREST_K = 5;
const CROSS_MIN_GAP = 5;

// ====== VEINS / NERVE FIBERS (GRADIENT + BLUR) ======
const MAX_LINKS = 8;            // Maximum number of veins connected to each tile (fewer links create a more open layout)
const VEIN_W_START = 10;       // Vein width at the parent end (thicker) ...
const VEIN_W_END = 0.0001;         // ... gradually tapering towards the child end
const VEIN_WOBBLE = 0.2;        // Amount of curvature (0 = straight, 0.3 = very curved)
const FLOW_COUNT = 100;          // Number of glowing particles moving along the veins like blood flow (0 = disabled)
// Palette based on the visual reference; the middle color of each vein is randomly selected from this list
const COLOR_PALETTE = [SHIRT_COLOR, '#7600ed', '#ABE60F', LINE_COLOR, '#ffffff'];
const VEIN_ACCENTS = [...COLOR_PALETTE];
const SPIKE_COLORS = VEIN_ACCENTS;
const MUSIC_WORDS = [
  'Vintage', 'Retro', 'Y2K', 'Coquette', 'Mod', 'Bohemian', 'Hippie', 'Streetwear', '80s', '90s',
  'Clean Girl', 'Rockabilly', 'Americana', 'Hyper Feminine', 'Indie', 'Alternative', 'Grunge',
  'Soft Grunge', 'Punk', 'Post-punk', 'Goth', 'Fairycore', 'Emo', 'Downtown', 'Dark Academia',
  'Baddies', 'Darkwave', 'Skater', 'Distressed', 'Avant-garde', 'Maximalist', 'Eclectic',
  'Quiet Luxury', 'Artsy', 'Basic', 'Experimental', 'Preppy', 'Futuristic', 'Art Hoe',
  'Cyber Goth', 'Old Money', 'Kitsch', 'Weird Girl', 'Fairy Grunge', 'Balletcore', 'Gorpcore',
  'Cottagecore', 'Light Academia', 'Kidcore', 'Normcore', 'Blokecore', 'Grandpacore',
  'Office Siren', 'Mob Wife', 'Coastal Cowgirl', 'Mermaidcore', 'Angelcore', 'Dollette', 'Princesscore',
  'Whimsigoth', 'Cyberpunk', 'Techwear', 'Athleisure', 'Skater Girl', 'Indie Sleaze', 'Scene',
  'Punk Rock', 'Glam Rock', 'Soft Girl', 'E-Girl', 'Ethereal', 'Minimalist', 'Quiet Grunge',
  'Street Goth', 'Romantic', 'Modern Classic', 'Preppy Chic', 'Art Nouveau', 'Kawaii', 'DIY',
];
// Mainpage sounds share one saved Sound on/off preference with the other pages.
const backgroundAudio = new Audio('sounds/ambience-music.wav');
backgroundAudio.preload = 'auto';
backgroundAudio.loop = true;
backgroundAudio.volume = 0.1;
const mainpageHostBarkingAudio = new Audio('sounds/host-barking.wav');
mainpageHostBarkingAudio.preload = 'auto';
mainpageHostBarkingAudio.loop = true;
mainpageHostBarkingAudio.volume = 1;
const receptionistArrivalAudio = new Audio('sounds/sparkle-sound.wav');
receptionistArrivalAudio.preload = 'auto';
receptionistArrivalAudio.loop = false;
receptionistArrivalAudio.volume = 0.2;
const MAINPAGE_GREETING = 'Alright! I’m generating your identity now from the pieces you chose.';
const MAINPAGE_GREETING_DURATION = 3500;
const MAINPAGE_POST_GENERATION_MESSAGE = 'There’s so much you can do with your identity! Explore the veins, add or remove circles, and save it to your gallery. Feel free to make it your own.';
const MAINPAGE_POST_GENERATION_DURATION = 5200;
const MAINPAGE_SILENCE_BEFORE_EXIT = 500;
const MAINPAGE_BACK_BUTTON = { x: 1570, y: 886, w: 260, h: 76, label: 'Back to reception' };
const MAINPAGE_ACTION_BUTTONS = [
  { x: 700, y: 886, w: 250, h: 76, label: 'Generate again', action: 'generate' },
  { x: 970, y: 886, w: 280, h: 76, label: 'Add your identity', action: 'identity' },
  { x: 1270, y: 886, w: 280, h: 76, label: 'Save to gallery', action: 'save' },
];
const basicAudio = new Audio('sounds/generated-sound.wav');
basicAudio.preload = 'auto';
basicAudio.volume = 0.3;
const bubblePopAudio = new Audio('sounds/bubble.wav');
bubblePopAudio.preload = 'auto';
bubblePopAudio.volume = 0.8;
const mainpageMarqueeCanvas = document.getElementById('mainpage-marquee-canvas');
const mainpageMarqueeContext = mainpageMarqueeCanvas.getContext('2d');
const mainpageGreetingOkay = document.getElementById('mainpage-greeting-okay');
const identitySaveModal = document.getElementById('identity-save-modal');
const identitySaveForm = document.getElementById('identity-save-form');
const identityVisitorName = document.getElementById('identity-visitor-name');
const identitySaveStatus = document.getElementById('identity-save-status');
const identitySaveSubmit = identitySaveForm.querySelector('.identity-save-submit');
const mainpageAudio = [backgroundAudio, mainpageHostBarkingAudio, receptionistArrivalAudio, basicAudio, bubblePopAudio];
let mainpageSoundEnabled = localStorage.getItem('reselfSoundEnabled') !== 'false';
mainpageAudio.forEach((audio) => { audio.muted = !mainpageSoundEnabled; });
const mainpageMenu = document.getElementById('mainpage-menu');
const mainpageMenuButton = document.querySelector('.mainpage-menu-button');
const mainpageSoundToggle = document.getElementById('mainpage-menu-sound-toggle');

// Hide the menu and update the button's accessible expanded state.
// Menu event handlers below support mouse, keyboard Escape, and the shared sound preference.
function closeMainpageMenu() {
  mainpageMenu.hidden = true;
  mainpageMenuButton.setAttribute('aria-expanded', 'false');
}

// Prepare the name form for a new save and put keyboard focus in the name field.
function openIdentitySavePanel() {
  identitySaveStatus.textContent = '';
  identitySaveSubmit.disabled = false;
  identitySaveModal.hidden = false;
  identityVisitorName.focus({ preventScroll: true });
}

// Close the save form without navigating away from the identity.
function closeIdentitySavePanel() {
  identitySaveModal.hidden = true;
}

document.getElementById('identity-save-close').addEventListener('click', closeIdentitySavePanel);
document.getElementById('identity-save-cancel').addEventListener('click', closeIdentitySavePanel);
// The panel opens on the canvas press, so the release of that same click lands on
// the backdrop. Only close when the press also started on the backdrop.
let identitySaveBackdropPressed = false;
identitySaveModal.addEventListener('pointerdown', (event) => {
  identitySaveBackdropPressed = event.target === identitySaveModal;
});
identitySaveModal.addEventListener('click', (event) => {
  if (event.target === identitySaveModal && identitySaveBackdropPressed) closeIdentitySavePanel();
  identitySaveBackdropPressed = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !identitySaveModal.hidden) closeIdentitySavePanel();
});
// Validate the visitor name, show a saving state, and report storage errors in the form.
identitySaveForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const visitorName = identityVisitorName.value.trim();
  if (!visitorName) {
    identityVisitorName.focus();
    return;
  }
  identitySaveStatus.textContent = 'Saving your identity…';
  identitySaveSubmit.disabled = true;
  // Let the browser paint the saving state before rendering and encoding the full artwork.
  await new Promise((resolve) => window.setTimeout(resolve, 0));
  try {
    await saveIdentityAndOpenGallery(visitorName);
  } catch (error) {
    console.error('Could not save identity to gallery:', error);
    identitySaveStatus.textContent = error instanceof Error && error.message
      ? error.message
      : 'Could not save your identity. Please try again.';
    identitySaveSubmit.disabled = false;
  }
});

// Place the HTML Okay button over its intended location on the scaled p5 canvas.
function positionMainpageGreetingOkay() {
  const canvas = document.querySelector('canvas:not(.user-face-guide):not(#mainpage-marquee-canvas)');
  if (!canvas) return;
  const bounds = canvas.getBoundingClientRect();
  const scale = bounds.width / 1920;
  mainpageGreetingOkay.style.left = `${bounds.left + 1680 * scale}px`;
  mainpageGreetingOkay.style.top = `${bounds.top + 868 * scale}px`;
  mainpageGreetingOkay.style.width = `${120 * scale}px`;
  mainpageGreetingOkay.style.height = `${56 * scale}px`;
}

// The visitor confirms the initial greeting before the first identity generation starts.
mainpageGreetingOkay.addEventListener('click', () => {
  mainpageGreetingOkay.hidden = true;
  mainpageGreetingOkay.classList.remove('is-visible');
  mainpageAwaitingOkay = false;
  beginMainpageGeneration();
});

mainpageMenuButton.addEventListener('click', () => {
  mainpageMenu.hidden = false;
  mainpageMenuButton.setAttribute('aria-expanded', 'true');
  mainpageSoundToggle.focus({ preventScroll: true });
});
mainpageMenu.addEventListener('click', (event) => {
  if (event.target === mainpageMenu) closeMainpageMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !mainpageMenu.hidden) closeMainpageMenu();
});
mainpageSoundToggle.textContent = mainpageSoundEnabled ? 'Sound on' : 'Sound off';
mainpageSoundToggle.setAttribute('aria-pressed', String(mainpageSoundEnabled));
mainpageSoundToggle.addEventListener('click', () => {
  mainpageSoundEnabled = !mainpageSoundEnabled;
  localStorage.setItem('reselfSoundEnabled', String(mainpageSoundEnabled));
  mainpageAudio.forEach((audio) => { audio.muted = !mainpageSoundEnabled; });
  mainpageSoundToggle.textContent = mainpageSoundEnabled ? 'Sound on' : 'Sound off';
  mainpageSoundToggle.setAttribute('aria-pressed', String(mainpageSoundEnabled));
});
document.getElementById('mainpage-menu-new-player').addEventListener('click', () => {
  window.location.href = 'index.html';
});
document.getElementById('mainpage-menu-back-street').addEventListener('click', () => {
  window.location.href = '../../landing/index.html#x=1308.90&camera=414.31';
});
let basicSoundTimer = null;
let basicFadeTimer = null;
let basicSoundStopped = false;

const TURN = Math.PI * 2;

// Convert a six-digit hex color to an rgba string with the requested opacity.
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
let tuiPool = [];
let shirtPool = [];
let tuiDeck = [];
let shirtDeck = [];
let squares = [];     // { x, y, size, img, color, born, links }
let lastHoveredTileForSound = null;
let layout = [];
let autoSpawned = 0;
let startTime = 0;
let ready = false;
let somas = [];       // Cell bodies
let musicLabels = [];
let strands = [];     // Strands (axons, branches, and smaller branches)
let netLayer = null;  // Off-screen buffer containing fully grown strands
let sizeMin = NET_SIZE_MIN;
let sizeMax = NET_SIZE_MAX;
let veinList = [];    // Completed veins used by the moving particles
let flows = [];       // Moving light particles
let settled = 0;      // Number of tiles whose animations are complete and have been drawn to the buffer
let lineLayer = null; // Off-screen buffer for all completed tile connection lines
let veinsCompleteAt = 0;
// Match the fixed HTML top bar to the visible position and scale of the p5 canvas.
function positionMainpageTopbar() {
  const canvas = document.querySelector('canvas:not(.user-face-guide):not(#mainpage-marquee-canvas)');
  const topbar = document.getElementById('mainpage-topbar');
  if (!topbar || !canvas) return;
  const bounds = canvas.getBoundingClientRect();
  const scale = bounds.width / 1920;
  topbar.style.left = `${bounds.left}px`;
  topbar.style.top = `${bounds.top}px`;
  topbar.style.width = `${bounds.width}px`;
  topbar.style.height = `${72 * scale}px`;
}
// Pick a whole number from a through b, including both endpoints.
function randInt(a, b) {
  return Math.floor(random(a, b + 1));
}

// ====== OVERLAP-CHECKING GRID (shared by paths and cell bodies) ======
// Build a spatial grid that quickly checks whether a new image tile would overlap others.
function makePacker(maxSize) {
  const GRID = maxSize + MIN_GAP;
  const grid = new Map();
  const list = [];
  const key = (i, j) => (i + 1000) * 4096 + (j + 1000);
  return {
    list,
    overlaps(x, y, size) {
      const i0 = Math.floor((x - GRID) / GRID);
      const i1 = Math.floor((x + size + MIN_GAP) / GRID);
      const j0 = Math.floor((y - GRID) / GRID);
      const j1 = Math.floor((y + size + MIN_GAP) / GRID);
      for (let i = i0; i <= i1; i++) {
        for (let j = j0; j <= j1; j++) {
          const cell = grid.get(key(i, j));
          if (!cell) continue;
          for (const idx of cell) {
            const s = list[idx];
            if (
              x < s.x + s.size + MIN_GAP &&
              x + size + MIN_GAP > s.x &&
              y < s.y + s.size + MIN_GAP &&
              y + size + MIN_GAP > s.y
            ) {
              return true;
            }
          }
        }
      }
      return false;
    },
    add(sq) {
      const idx = list.length;
      list.push(sq);
      const k = key(Math.floor(sq.x / GRID), Math.floor(sq.y / GRID));
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(idx);
    },
  };
}

// Fill a shape with tiles: follow its central path, test several offsets on both sides, and shrink tiles when they overlap.
function fillPart(packer, part, partIndex, pass) {
  const path = part.path;
  const cum = [0];
  for (let i = 1; i < path.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  }
  const total = cum[cum.length - 1];
  if (total <= 0) return;

  const ds = Math.max(3, sizeMin * (pass === 0 ? 0.6 : 0.45));
  const tries = Math.max(6, Math.round(part.halfW / (pass === 0 ? 4 : 3)));
  const maxS = pass === 0 ? sizeMax : Math.round(sizeMin + (sizeMax - sizeMin) * 0.4);
  const inside = (x, y, s) =>
    part.contains(x, y) && part.contains(x + s, y) && part.contains(x, y + s) && part.contains(x + s, y + s);

  let seg = 0;
  for (let pos = random(0, ds); pos <= total; pos += ds) {
    while (seg < path.length - 2 && cum[seg + 1] < pos) seg++;
    const segLen = cum[seg + 1] - cum[seg];
    const f = segLen > 0 ? Math.min(1, Math.max(0, (pos - cum[seg]) / segLen)) : 0;
    const cx = path[seg][0] + (path[seg + 1][0] - path[seg][0]) * f;
    const cy = path[seg][1] + (path[seg + 1][1] - path[seg][1]) * f;
    const tx = path[seg + 1][0] - path[seg][0];
    const ty = path[seg + 1][1] - path[seg][1];
    const tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl;
    const ny = tx / tl;

    for (let t = 0; t < tries; t++) {
      const off = pass === 0 && t === 0 ? 0 : random(-part.halfW, part.halfW);
      let size = pass === 0 ? randomSize() : Math.round(sizeMin + (maxS - sizeMin) * Math.pow(random(), SIZE_POWER));
      while (size >= sizeMin) {
        const x = cx + nx * off - size / 2;
        const y = cy + ny * off - size / 2;
        const inBounds = x >= 4 && y >= 4 && x + size <= width - 4 && y + size <= height - 4;
        if (inBounds && inside(x, y, size) && !packer.overlaps(x, y, size)) {
          packer.add({ x, y, size, part: partIndex });
          break;
        }
        size = Math.floor(size * 0.8);
      }
    }
  }
}

// ====== NERVE / VEIN NETWORK ======
// Normalize an angle so steering always uses its shortest turn.
function wrapAngle(a) {
  while (a > Math.PI) a -= TURN;
  while (a < -Math.PI) a += TURN;
  return a;
}

// Each soma gets a softly lopsided, multi-lobed boundary instead of a circle.
// Make a 96-point uneven outline so each cell body has an organic shape.
function makeSomaContour(r) {
  const phase = random(TURN);
  const phase2 = random(TURN);
  const phase3 = random(TURN);
  const phase4 = random(TURN);
  return Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * TURN;
    const wobble = 1
      + 0.19 * Math.sin(2 * a + phase)
      + 0.13 * Math.sin(3 * a + phase2)
      + 0.085 * Math.sin(5 * a + phase3)
      + 0.045 * Math.sin(8 * a + phase4);
    const rr = r * constrain(wobble, 0.52, 1.42);
    return [Math.cos(a) * rr, Math.sin(a) * rr];
  });
}

// Read the cell outline radius at an angle, interpolating between sampled points.
function somaRadiusAt(so, angle) {
  const turn = ((angle % TURN) + TURN) % TURN;
  const index = (turn / TURN) * so.contour.length;
  const i0 = Math.floor(index) % so.contour.length;
  const i1 = (i0 + 1) % so.contour.length;
  const f = index - Math.floor(index);
  const r0 = Math.hypot(so.contour[i0][0], so.contour[i0][1]);
  const r1 = Math.hypot(so.contour[i1][0], so.contour[i1][1]);
  return r0 + (r1 - r0) * f;
}

// Use polygon ray-casting to decide if a tile corner lies inside a cell body.
function pointInSoma(so, x, y) {
  const px = x - so.x;
  const py = y - so.y;
  let inside = false;
  for (let i = 0, j = so.contour.length - 1; i < so.contour.length; j = i++) {
    const a = so.contour[i];
    const b = so.contour[j];
    const crosses = ((a[1] > py) !== (b[1] > py))
      && (px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]);
    if (crosses) inside = !inside;
  }
  return inside;
}

/*
 * REFERENCE 2 — Space Colonization Algorithm
 * Inspired by Daniel Shiffman's explanation of the Space Colonization Algorithm: The Coding Train. Available at: https://www.youtube.com/watch?v=kKT0v3qhIQY (Accessed: 21 November 2026).
 * This function generates organic paths with gradual directional changes.
 * - "heading" controls the initial growth direction.
 * - "wander" introduces small random movements to create natural curves.
 * - "target" defines a destination for the growing strand.
 * - "steer" controls how strongly the strand moves towards the target.
 * - "stopDist" determines when the strand stops growing near the target.
 * I adapted the concept of directional growth and target attraction
 * to guide vessels towards other cell structures and create connections.
 */

// Walk forward in small steps, adding natural wiggle and optional target steering.
function growFiber(x, y, heading, length, o) {
  const step = 6;
  const pts = [[x, y]];
  let h = heading;
  let spin = 0;
  const n = Math.floor(length / step);
  for (let i = 0; i < n; i++) {
    spin = spin * 0.92 + random(-1, 1) * o.wander;
    h += spin;
    if (o.target) {
      h += wrapAngle(Math.atan2(o.target[1] - y, o.target[0] - x) - h) * o.steer;
      if (Math.hypot(o.target[0] - x, o.target[1] - y) < o.stopDist) break;
    }
    if (x < NET_LEFT || x > NET_RIGHT || y < NET_TOP || y > NET_BOTTOM) {
      h += wrapAngle(Math.atan2((NET_TOP + NET_BOTTOM) / 2 - y, (NET_LEFT + NET_RIGHT) / 2 - x) - h) * 0.07;
    }
    const nextX = x + Math.cos(h) * step;
    const nextY = y + Math.sin(h) * step;
    if (nextX < NET_LEFT || nextX > NET_RIGHT || nextY < NET_TOP || nextY > NET_BOTTOM) break;
    x = nextX;
    y = nextY;
    pts.push([x, y]);
  }
  return pts;
}

// Add a cluster of spikes at the strand tip, similar to the growth cones in the visual reference.
// Measure a strand, cache its bounds and duration, and add it to the network list.
function addStrand(pts, p) {
  if (pts.length < 4) return null;
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const total = cum[cum.length - 1];
  if (total < 24) return null;
  const st = Object.assign({ pts, cum, total, k: 0, baked: false }, p);
  st.bounds = pts.reduce((bounds, [x, y]) => ({
    minX: Math.min(bounds.minX, x), maxX: Math.max(bounds.maxX, x),
    minY: Math.min(bounds.minY, y), maxY: Math.max(bounds.maxY, y),
  }), { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity });
  st.dur = total / (NET_GROW_SPEED / 1000);
  strands.push(st);
  return st;
}

/*
REFERENCE 1 — Recursive branching by The Coding Train
Shiffman, D. (2016) Coding Challenge #14: Fractal Trees – Recursive. The Coding Train, 30 May. Available at: https://thecodingtrain.com/challenges/14-fractal-trees-recursive (Accessed: 21 November 2026).
 * This function creates smaller branches from an existing parent strand.
 * It chooses a point along the parent path, creates a new branch, and then
 * calls itself again to grow further branches from that new branch.
 * "depth" controls the number of branching levels, while NET_BRANCH_DEPTH
 * sets the maximum depth. Branches become thinner and generally shorter
 * as the network grows into smaller vessels.
 *
 * I adapted the recursive branching concept to build a layered,
 * vein-like network rather than a traditional fractal tree.
 */

// Recursively fork thinner vessels from a parent until the configured branch depth.
function growBranches(parent, depth) {
  if (depth > NET_BRANCH_DEPTH) return;
  // Major vessels fork into a few branches; later generations become finer and denser.
  const nb = depth === 1 ? randInt(2, 4) : depth === 2 ? randInt(2, 3) : randInt(1, 3);
  for (let i = 0; i < nb; i++) {
    const at = random(depth === 1 ? 0.2 : 0.15, 0.92);
    const idx = Math.min(parent.pts.length - 2, Math.floor(at * (parent.pts.length - 1)));
    const [px, py] = parent.pts[idx];
    const len = Math.max(38, parent.total * random(depth < 3 ? 0.3 : 0.18, depth < 3 ? 0.62 : 0.4));
    const branchAngle = random(0.38, depth > 2 ? 1.15 : 0.95);
    const branchHeading = Math.atan2(parent.pts[idx + 1][1] - py, parent.pts[idx + 1][0] - px) + (random() < 0.5 ? -1 : 1) * branchAngle;
    const st = addStrand(growFiber(px, py, branchHeading, len, { wander: random(0.1, 0.2) }), {
      ca: parent.ca,
      cb: parent.cb,
      cm: random(VEIN_ACCENTS),
      w0: Math.max(depth > 2 ? 0.8 : NET_TWIG_W, parent.w0 * random(0.38, 0.58)),
      w1: 0.35,
      halfW: 9,
      start: parent.start + at * parent.dur,
    });
    if (st) growBranches(st, depth + 1);
  }
}

// Place tiles along a strand like an irregular bead chain; shrink a tile if it overlaps another.
// Place image tiles along a vessel while keeping them inside bounds and apart.
function fillStrand(packer, st, idx) {
  const { pts, cum, total } = st;
  let pos = random(6, 22);
  let seg = 0;
  while (pos < total) {
    while (seg < pts.length - 2 && cum[seg + 1] < pos) seg++;
    const segLen = cum[seg + 1] - cum[seg];
    const f = segLen > 0 ? Math.min(1, Math.max(0, (pos - cum[seg]) / segLen)) : 0;
    const cx = pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * f;
    const cy = pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * f;
    const tx = pts[seg + 1][0] - pts[seg][0];
    const ty = pts[seg + 1][1] - pts[seg][1];
    const tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl;
    const ny = tx / tl;

    let placed = 0;
    for (let t = 0; t < 5 && !placed; t++) {
      const off = random(-st.halfW, st.halfW) * (t === 0 ? 0.35 : 1);
      let size = randomSize();
      while (size >= sizeMin) {
        const x = cx + nx * off - size / 2;
        const y = cy + ny * off - size / 2;
        if (x >= NET_LEFT && y >= NET_TOP
          && x + size <= NET_RIGHT
          && y + size <= NET_BOTTOM
          && !packer.overlaps(x, y, size)) {
          packer.add({ x, y, size, part: -1, strand: idx, t: st.start + pos / (NET_GROW_SPEED / 1000) + random(0, 40) });
          placed = size;
          break;
        }
        size = Math.floor(size * 0.8);
      }
    }
    pos += (placed || 12) + random(NET_GAP_MIN, NET_GAP_MAX);
  }
}

// Generate the cell bodies, branches, connecting mesh, and timed positions for image tiles.
function buildNetworkLayout() {
  strands = [];
  somas = [];

  // 1) Create cell bodies and keep them spaced apart.
  const want = randInt(NET_CELLS_MIN, NET_CELLS_MAX);
  musicLabels = [];
  for (let guard = 0; somas.length < want && guard < 200; guard++) {
    // Keep the original randomized cell placement and vein structure.
    let best = null;
    // Test several positions and choose the one farthest from existing cells, as before.
    for (let c = 0; c < 14; c++) {
      const r = random(NET_SOMA_R_MIN, NET_SOMA_R_MAX);
      const x = random(NET_LEFT + r + 30, NET_RIGHT - r - 30);
      const y = random(NET_TOP + r + 30, NET_BOTTOM - r - 30);
      let gap = Infinity;
      for (const q of somas) gap = Math.min(gap, Math.hypot(q.x - x, q.y - y) - ((q.r + r) * 1.7 + 230));
      if (gap > 0 && (!best || gap > best.gap)) best = { r, x, y, gap };
    }
    if (!best) continue;
    const { r, x, y } = best;
    const contour = makeSomaContour(r);
    const spikes = [];
    const ns = Math.round(r * random(0.28, 0.48));
    for (let i = 0; i < ns; i++) {
      const a = (i / ns) * TURN + random(-0.03, 0.03);
      spikes.push({ a, r1: somaRadiusAt({ r, contour }, a) * random(1.04, 1.16), c: random(SPIKE_COLORS) });
    }
    somas.push({
      x, y, r, contour, spikes,
      ca: random(COLOR_PALETTE),
      cb: random(VEIN_ACCENTS),
      start: random(0, 900),
    });
  }

  // 2) For each cell, create several outward branches (dendrites) and one long axon pointing towards another cell.
  for (const so of somas) {
    const others = somas.filter((q) => q !== so);
    const tgt = others.length ? random(others) : null;
    const axonAng = tgt ? Math.atan2(tgt.y - so.y, tgt.x - so.x) + random(-0.5, 0.5) : random(TURN);

    const nd = randInt(NET_DENDRITES_MIN, NET_DENDRITES_MAX);
    const base = random(TURN);
    for (let j = 0; j < nd; j++) {
      const ang = base + (j / nd) * TURN + random(-0.3, 0.3);
      if (Math.abs(wrapAngle(ang - axonAng)) < 0.45) continue;
      const edgeR = somaRadiusAt(so, ang) * 0.96;
      const pts = growFiber(so.x + Math.cos(ang) * edgeR, so.y + Math.sin(ang) * edgeR, ang, random(10, 900), { wander: 0.1 });
      const st = addStrand(pts, {
        ca: so.ca, cb: so.cb, cm: random(VEIN_ACCENTS),
        w0: NET_DENDRITE_W, w1: 1.2, halfW: 13, start: so.start + SOMA_GROW_MS * 0.8,
      });
      if (st) growBranches(st, 1);
    }

    const axonR = somaRadiusAt(so, axonAng) * 0.96;
    const ax = growFiber(so.x + Math.cos(axonAng) * axonR, so.y + Math.sin(axonAng) * axonR, axonAng,
      tgt ? Math.min(Math.hypot(tgt.x - so.x, tgt.y - so.y) * 1.3, 1300) : random(500, 900),
      tgt ? { wander: 0.11, target: [tgt.x, tgt.y], steer: 0.016, stopDist: tgt.r * 1.15 } : { wander: 0.1 });
    const axon = addStrand(ax, {
      ca: so.ca, cb: so.cb, cm: random(VEIN_ACCENTS),
      w0: NET_AXON_W, w1: 1.6, halfW: 12, start: so.start + SOMA_GROW_MS * 0.8,
    });
    if (axon) growBranches(axon, 1);
  }

  // 3) Add a few thin strands to connect nearby cells into a network.
  for (let i = 0; i < somas.length; i++) {
    for (let j = i + 1; j < somas.length; j++) {
      const a = somas[i];
      const b = somas[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 620 && random() < 0.6) {
        const ang = Math.atan2(b.y - a.y, b.x - a.x) + random(-0.6, 0.6);
        addStrand(growFiber(a.x + Math.cos(ang) * a.r, a.y + Math.sin(ang) * a.r, ang, d * 1.2, { wander: 0.13, target: [b.x, b.y], steer: 0.02, stopDist: b.r }), {
          ca: a.ca, cb: b.ca, cm: random(VEIN_ACCENTS),
          w0: 2.2, w1: 0.9, halfW: 8, start: Math.max(a.start, b.start) + SOMA_GROW_MS,
        });
      }
    }
  }

  // Fine anastomoses: selectively join nearby vessel segments so the branches
  // form irregular enclosed, cell-like spaces instead of isolated tree shapes.
  const vesselStrands = strands.filter((st) => st.total > 100);
  const meshCount = randInt(28, 52);
  let meshMade = 0;
  for (let attempt = 0; attempt < meshCount * 8 && meshMade < meshCount; attempt++) {
    if (vesselStrands.length < 2) break;
    const a = random(vesselStrands);
    const b = random(vesselStrands);
    if (a === b) continue;
    const pa = random(a.pts.slice(2, -2));
    const pb = random(b.pts.slice(2, -2));
    const d = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]);
    if (d < 38 || d > 210) continue;
    const ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]);
    const link = addStrand(growFiber(pa[0], pa[1], ang, d * 1.25, {
      wander: random(0.025, 0.09), target: pb, steer: random(0.035, 0.065), stopDist: 7,
    }), {
      ca: a.cm, cb: b.cm,
      cm: random(VEIN_ACCENTS), w0: random(0.8, 2.0), w1: random(0.3, 0.65),
      halfW: 5, start: Math.max(a.start, b.start) + random(120, 700),
    });
    if (link) meshMade++;
  }

  // 4) Fill the cell bodies with tightly packed tiles first, then place tiles along the strands.
  const packer = makePacker(Math.max(SOMA_SQ_MAX, NET_SIZE_MAX));
  sizeMin = SOMA_SQ_MIN;
  sizeMax = SOMA_SQ_MAX;
  const parts = somas.map((so) => ({
    halfW: so.r,
    path: so.contour.map(([px, py]) => [so.x + px, so.y + py]),
    contains: (px, py) => pointInSoma(so, px, py),
  }));
  parts.forEach((part, i) => {
    fillPart(packer, part, i, 0);
    fillPart(packer, part, i, 1);
  });
  for (const q of packer.list) {
    const so = somas[q.part];
    q.t = so.start + constrain(Math.hypot(q.x + q.size / 2 - so.x, q.y + q.size / 2 - so.y) / so.r, 0, 1) * SOMA_GROW_MS + random(0, 80);
  }
  sizeMin = NET_SIZE_MIN;
  sizeMax = NET_SIZE_MAX;
  strands.forEach((st, i) => fillStrand(packer, st, i));

  const allTiles = packer.list.sort((a, b) => a.t - b.t);
  const imageTileCount = Math.ceil(allTiles.length * GENERATED_IMAGE_RATIO);
  const imageTileStride = allTiles.length / imageTileCount;
  layout = Array.from({ length: imageTileCount }, (_, index) => allTiles[Math.floor(index * imageTileStride)]);
  buildVeinLabels();
  console.log(`layout: veins · ${somas.length} tế bào · ${strands.length} sợi · ${layout.length} ô`);
}

// Attach each callout to a tile on a vessel, following that vessel's direction.
// Attach changing fashion/style words to visible strands with thin connector lines.
function buildVeinLabels() {
  const targets = layout.filter((q) => q.strand >= 0 && strands[q.strand]
    && strands[q.strand].w0 >= MIN_VISIBLE_STRAND_WIDTH);
  musicLabels = [];
  for (let i = 0; i < targets.length; i++) {
    const q = targets[i];
    const st = strands[q.strand];
    const cx = q.x + q.size / 2;
    const cy = q.y + q.size / 2;
    let closest = 0;
    let closestD = Infinity;
    for (let p = 0; p < st.pts.length; p += 3) {
      const d = Math.hypot(st.pts[p][0] - cx, st.pts[p][1] - cy);
      if (d < closestD) { closestD = d; closest = p; }
    }
    const before = st.pts[Math.max(0, closest - 1)];
    const after = st.pts[Math.min(st.pts.length - 1, closest + 1)];
    const tangent = Math.atan2(after[1] - before[1], after[0] - before[0]);
    for (const side of [-1, 1]) {
      const angle = tangent + side * Math.PI / 2;
      const distance = q.size / 2 + random(50, 100);
      const pad = 145;
      const text = random(MUSIC_WORDS);
      musicLabels.push({
        text,
        letterAnimation: makeLetterAnimation(text),
        ax: cx, ay: cy,
        x: constrain(cx + Math.cos(angle) * distance, NET_LEFT + 100, NET_RIGHT - pad),
        y: constrain(cy + Math.sin(angle) * distance, NET_TOP + 32, NET_BOTTOM - 32),
        size: random(10, 16),
        bg: '#000000', color: random(COLOR_PALETTE),
        strokeColors: [st.ca, st.cm, st.cb],
        tileSize: q.size, start: q.t,
        nextChange: random(1200, 3200),
      });
    }
  }
}

// Gradient-filled vessel shape without an outline. Returns the growing tip.
// Paint a tapered gradient vessel only as far as animation progress k has grown.
function drawRibbon(ctx, path, k, w0, w1, c0, cm, c1, alpha, shadowBlur = 30) {
  const { pts, cum, total } = path;
  const target = total * k;
  const P = [pts[0]];
  const C = [0];
  for (let i = 1; i < pts.length; i++) {
    if (cum[i] <= target) {
      P.push(pts[i]);
      C.push(cum[i]);
    } else {
      const seg = cum[i] - cum[i - 1];
      const f = seg > 0 ? (target - cum[i - 1]) / seg : 0;
      P.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]);
      C.push(target);
      break;
    }
  }
  const n = P.length;
  if (n < 2) return null;

  const Lp = [];
  const Rp = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)];
    const b = P[Math.min(n - 1, i + 1)];
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const tl = Math.hypot(tx, ty) || 1;
    const w = (w0 + (w1 - w0) * (C[i] / total)) / 2;
    Lp.push([P[i][0] + (-ty / tl) * w, P[i][1] + (tx / tl) * w]);
    Rp.push([P[i][0] - (-ty / tl) * w, P[i][1] - (tx / tl) * w]);
  }

  const gr = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1]);
  gr.addColorStop(0, '#ffffff');
  gr.addColorStop(0.42, cm);
  gr.addColorStop(0.58, cm);
  gr.addColorStop(1, '#ffffff');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = rgba(cm, 0.82);
  ctx.shadowBlur = shadowBlur;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.moveTo(Lp[0][0], Lp[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(Lp[i][0], Lp[i][1]);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const a = P[n - 2];
  const b = P[n - 1];
  return { x: b[0], y: b[1], a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}

// Draw one strand and show a small colored tip until it has fully grown.
function drawStrand(ctx, st, k, shadowBlur = 30) {
  const tip = drawRibbon(ctx, st, k, st.w0, st.w1, st.ca, st.cm, st.cb, 0.88, shadowBlur);
  if (!tip) return;
  if (k < 1) {
    ctx.save();
    ctx.fillStyle = st.cm;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 3.2, 0, TURN);
    ctx.fill();
    ctx.restore();
  }
}

// Draw the complete network: cell bodies (soft fill and spiked outline), completed strands (buffer), then growing strands.
// Draw cell bodies first, then animated vessels; completed vessels are cached for speed.
function drawNet(ctx, elapsed, repel = false) {
  for (const so of somas) {
    const k = constrain((elapsed - so.start) / SOMA_GROW_MS, 0, 1);
    if (k <= 0) continue;
    const e = 1 - Math.pow(1 - k, 3);
    ctx.save();
    ctx.globalAlpha = e;
    const shapeScale = 0.6 + 0.4 * e;
    const centerOffset = repel ? getVeinRepulsionOffset(so.x, so.y) : { x: 0, y: 0 };
    const cellGradient = ctx.createRadialGradient(
      so.x + centerOffset.x - so.r * 0.25, so.y + centerOffset.y - so.r * 0.3, so.r * 0.06,
      so.x + centerOffset.x, so.y + centerOffset.y, so.r * 1.15,
    );
    cellGradient.addColorStop(0, rgba('#f000a8', 0.9));
    cellGradient.addColorStop(0.58, rgba('#e83be0', 0.82));
    cellGradient.addColorStop(1, rgba('#7600ed', 0.7));
    ctx.fillStyle = cellGradient;
    ctx.beginPath();
    so.contour.forEach(([px, py], i) => {
      const originalX = so.x + px * shapeScale;
      const originalY = so.y + py * shapeScale;
      const offset = repel ? centerOffset : { x: 0, y: 0 };
      const x = originalX + offset.x;
      const y = originalY + offset.y;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Cache completed strands when idle; translate each strand independently while the pointer is nearby.
  for (const st of strands) {
    const k = constrain((elapsed - st.start) / st.dur, 0, 1);
    st.k = k;
    if (st.w0 < MIN_VISIBLE_STRAND_WIDTH) {
      st.baked = true;
      continue;
    }
    if (k >= 1 && !st.baked) {
      drawStrand(netLayer.drawingContext, st, 1);
      st.baked = true;
      veinList.push({ path: st, cm: st.cm });
    }
    if (k > 0 && (repel || k < 1)) {
      const midpoint = st.pts[Math.floor(st.pts.length / 2)];
      const offset = repel ? getVeinRepulsionOffset(midpoint[0], midpoint[1]) : { x: 0, y: 0 };
      ctx.save();
      ctx.translate(offset.x, offset.y);
      drawStrand(ctx, st, k, repel ? 12 : 30);
      ctx.restore();
    }
  }
  if (!repel) image(netLayer, 0, 0, width, height);
}

// Change each label's word over time and draw its small connecting line and box.
function drawMusicLabels(ctx, elapsed) {
  for (const label of musicLabels) {
    if (elapsed >= label.nextChange) {
      const choices = MUSIC_WORDS.filter((word) => word !== label.text);
      label.text = random(choices);
      setLetterAnimationTarget(label.letterAnimation, label.text, elapsed);
      label.nextChange = elapsed + random(1200, 3200);
    }
    advanceLetterAnimation(label.letterAnimation, elapsed);
    const displayedText = label.letterAnimation.current;
    const fade = constrain((elapsed - label.start - 250) / 450, 0, 1);
    if (fade <= 0) continue;
    ctx.save();
    ctx.globalAlpha = fade * 0.92;
    ctx.font = `400 ${label.size}px "brittisans", sans-serif`;
    ctx.letterSpacing = '-0.8px';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const textWidth = ctx.measureText(displayedText).width;
    const boxWidth = textWidth + 8;
    const boxHeight = label.size + 4;
    const dx = label.x - label.ax;
    const dy = label.y - label.ay;
    const length = Math.hypot(dx, dy) || 1;
    const ux = dx / length;
    const uy = dy / length;
    const startOffset = label.tileSize * (Math.abs(ux) + Math.abs(uy)) * 0.5;
    const endOffset = Math.abs(ux) * boxWidth * 0.5 + Math.abs(uy) * boxHeight * 0.5;
    const linkGradient = ctx.createLinearGradient(label.ax, label.ay, label.x, label.y);
    linkGradient.addColorStop(0, label.strokeColors[0]);
    linkGradient.addColorStop(0.5, label.strokeColors[1]);
    linkGradient.addColorStop(1, label.strokeColors[2]);
    ctx.strokeStyle = linkGradient;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(label.ax + ux * startOffset, label.ay + uy * startOffset);
    ctx.lineTo(label.x - ux * endOffset, label.y - uy * endOffset);
    ctx.stroke();
    ctx.translate(label.x, label.y);
    const boxGradient = ctx.createLinearGradient(-boxWidth / 2, 0, boxWidth / 2, 0);
    boxGradient.addColorStop(0, label.strokeColors[0]);
    boxGradient.addColorStop(0.5, label.strokeColors[1]);
    boxGradient.addColorStop(1, label.strokeColors[2]);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-boxWidth / 2, -boxHeight / 2, boxWidth, boxHeight);
    ctx.strokeStyle = boxGradient;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-boxWidth / 2, -boxHeight / 2, boxWidth, boxHeight);
    ctx.fillStyle = label.color;
    ctx.fillText(displayedText, 0, 0);
    ctx.restore();
  }
}

// Load one image (compatible with both p5.js 1.x and 2.x).
// Wrap p5's image loader in a Promise so setup can wait for all media together.
function loadImg(path) {
  return new Promise((resolve, reject) => {
    const result = loadImage(path, resolve, reject);
    if (result && typeof result.then === 'function') result.then(resolve, reject);
  });
}

// p5 startup: create the canvas/buffers, load media, prepare image decks, and start the greeting.
async function setup() {
  pixelDensity(1);
  createCanvas(1920, 1080);
  await document.fonts.load('48px brittisans');
  positionMainpageTopbar();
  positionMainpageGreetingOkay();
  window.addEventListener('resize', () => {
    positionMainpageTopbar();
    positionMainpageGreetingOkay();
  });
  animateMainpageMarquee();

  const [artboardImgs, loadedBackground, loadedDnaBackground, loadedReceptionist, loadedBoxchat, loadedButtonGloss, loadedButtonGlossHover, loadedBubbles] = await Promise.all([
    Promise.all(ARTBOARD_PATHS.map(loadImg)),
    loadImg('assets/test-2/bg-mainpage.png'),
    loadImg('assets/test-2/bg-dna.png'),
    loadImg('assets/test-2/receptionist-mainpage.png'),
    loadImg('assets/test-2/boxchat-mainpage.png'),
    loadImg('assets/reference-ui/gloss.png'),
    loadImg('assets/reference-ui/gloss-hover.png'),
    Promise.all([
      loadImg('assets/test-2/bubble1.png'),
      loadImg('assets/test-2/bubble2.png'),
    ]),
  ]);
  backgroundImage = loadedBackground;
  dnaBackgroundImage = loadedDnaBackground;
  receptionistMainImage = loadedReceptionist;
  boxchatMainImage = loadedBoxchat;
  buttonGlossImage = loadedButtonGloss;
  buttonGlossHoverImage = loadedButtonGlossHover;
  bubbleImages = loadedBubbles;
  tuiPool = artboardImgs.map((img) => ({ img, color: random(COLOR_PALETTE), kind: 'tui' }));
  shirtPool = artboardImgs.map((img) => ({ img, color: random(COLOR_PALETTE), kind: 'shirt' }));

  lineLayer = createGraphics(width, height);
  netLayer = createGraphics(width, height);

  mainpageReceptionistMotion = 'rising';
  mainpageReceptionistMotionStartedAt = millis();
  startBackgroundTrack();
  receptionistArrivalAudio.currentTime = 0;
  receptionistArrivalAudio.play().catch((error) => console.warn('Unable to play receptionist arrival audio:', error));
  window.setTimeout(startMainpageReceptionistGreeting, 1000);
}

// Paint the bottom text strip at its current offset, then schedule its next frame.
function animateMainpageMarquee(time = 0) {
  const ctx = mainpageMarqueeContext;
  const y = 0;
  const height = 28;
  const width = mainpageMarqueeCanvas.width;
  const text = 'IN HERE, WE CAN CHANGE YOUR IDENTITY BASED ON THE ITEMS YOU CHOOSE.   '.repeat(4);
  ctx.clearRect(0, 0, width, mainpageMarqueeCanvas.height);
  ctx.fillStyle = '#7600ed';
  ctx.fillRect(0, y, width, height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(8, y, width - 16, height);
  ctx.clip();
  ctx.font = '18px brittisans, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  const unitWidth = ctx.measureText(text).width;
  const shift = ((time / 1000) * 72) % unitWidth;
  for (let x = 8 - unitWidth + shift; x < width; x += unitWidth) {
    ctx.fillText(text, x, y + height / 2);
  }
  ctx.restore();
  requestAnimationFrame(animateMainpageMarquee);
}

// Show the short arrival line and wait for Okay before generating the first network.
function startMainpageReceptionistGreeting() {
  mainpageReceptionistTalking = true;
  mainpageGreetingStartedAt = millis();
  mainpageCurrentMessage = MAINPAGE_GREETING;
  mainpageCurrentMessageDuration = MAINPAGE_GREETING_DURATION;
  mainpageHostBarkingAudio.currentTime = 0;
  mainpageHostBarkingAudio.play().catch((error) => console.warn('Unable to play host barking audio:', error));
  window.setTimeout(() => {
    mainpageHostBarkingAudio.pause();
    mainpageHostBarkingAudio.currentTime = 0;
    mainpageReceptionistTalking = false;
    mainpageAwaitingOkay = true;
    positionMainpageGreetingOkay();
    mainpageGreetingOkay.hidden = false;
    requestAnimationFrame(() => mainpageGreetingOkay.classList.add('is-visible'));
  }, MAINPAGE_GREETING_DURATION);
}

// Show the receptionist's follow-up tips once the current network has finished growing.
function startMainpagePostGenerationGreeting() {
  if (!mainpagePostGenerationGreetingPending || mainpageReceptionistTalking) return;
  mainpagePostGenerationGreetingPending = false;
  mainpageReceptionistTalking = true;
  mainpageGreetingStartedAt = millis();
  mainpageCurrentMessage = MAINPAGE_POST_GENERATION_MESSAGE;
  mainpageCurrentMessageDuration = MAINPAGE_POST_GENERATION_DURATION;
  mainpageHostBarkingAudio.currentTime = 0;
  mainpageHostBarkingAudio.play().catch((error) => console.warn('Unable to play host barking audio:', error));
  window.setTimeout(() => {
    mainpageHostBarkingAudio.pause();
    mainpageHostBarkingAudio.currentTime = 0;
    mainpageReceptionistTalking = false;
  }, MAINPAGE_POST_GENERATION_DURATION);
}

// Hide the controls and receptionist, then reset and start a fresh random arrangement.
function beginMainpageGeneration() {
  mainpageGreetingOkay.hidden = true;
  mainpageGreetingOkay.classList.remove('is-visible');
  mainpageAwaitingOkay = false;
  ready = false;
  mainpageGenerationFinished = false;
  mainpagePostGenerationGreetingPending = false;
  lastCursorCircleAt = 0;
  lastCursorCircleX = -Infinity;
  lastCursorCircleY = -Infinity;
  mainpageReceptionistTalking = false;
  mainpageChatStayUntil = 0;
  mainpageCurrentMessage = '';
  mainpageReceptionistMotion = 'descending';
  mainpageReceptionistMotionStartedAt = millis();
  window.setTimeout(() => {
    ready = true;
    restart();
    startBasicSound();
  }, 900);
}

// Export the transparent identity image, save it and its metadata, then navigate to Gallery.
async function saveIdentityAndOpenGallery(visitorName) {
  const artwork = createIdentityArtwork();
  if (!artwork?.canvas) throw new Error('Your identity artwork is not ready yet. Please wait a moment and try again.');
  // Keep the full 1920 x 1080 artboard. The canvas is transparent, so only
  // the generated DNA identity is saved, with no page or panel background.
  let savedIdentities = [];
  try {
    savedIdentities = JSON.parse(localStorage.getItem('reselfSavedGalleryIdentities') || '[]');
    if (!Array.isArray(savedIdentities)) savedIdentities = [];
    savedIdentities = savedIdentities.filter((saved) => saved?.format === 'dna-veins-full-artboard-v2' && (saved.image || saved.imageRef));
    savedIdentities.forEach((saved) => { saved.placementPending = false; });
  } catch {
    savedIdentities = [];
  }
  for (const saved of savedIdentities) {
    if (!saved.id) saved.id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    if (typeof saved.image !== 'string') continue;
    const imageRef = saved.imageRef || saved.id;
    await window.ReselfIdentityStorage.putImage(imageRef, saved.image);
    saved.imageRef = imageRef;
    Object.defineProperty(saved, 'image', {
      value: saved.image,
      writable: true,
      configurable: true,
      enumerable: false,
    });
  }
  const identity = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
    format: 'dna-veins-full-artboard-v2',
    name: visitorName.slice(0, 40),
    savedAt: new Date().toISOString(),
    placementPending: true,
  };
  identity.imageRef = identity.id;
  savedIdentities.push(identity);
  const webpSupported = artwork.canvas.toDataURL('image/webp', .8).startsWith('data:image/webp');
  const qualitySteps = webpSupported ? [.9, .78, .65, .5, .35] : [null];
  let imageSaved = false;
  let imageForSharedGallery = '';
  let lastStorageError;
  for (const quality of qualitySteps) {
    const image = quality === null
      ? artwork.canvas.toDataURL('image/png')
      : artwork.canvas.toDataURL('image/webp', quality);
    try {
      await window.ReselfIdentityStorage.putImage(identity.id, image);
      imageForSharedGallery = image;
      imageSaved = true;
      break;
    } catch (error) {
      lastStorageError = error;
      if (error?.name !== 'QuotaExceededError' && error?.name !== 'NS_ERROR_DOM_QUOTA_REACHED') throw error;
    }
  }
  if (!imageSaved) {
    if (lastStorageError) throw new Error('Your browser could not store this artwork. Free some device storage and try again.');
    throw new Error('Your artwork could not be stored. Please try again.');
  }
  // Share the identity online when possible; if the shared gallery cannot be
  // reached, the save still works in this browser's own gallery.
  try {
    identity.imageUrl = await window.ReselfSharedGallery.saveIdentity(identity, imageForSharedGallery);
  } catch (error) {
    console.error('Could not add this identity to the shared gallery:', error);
  }
  try {
      localStorage.setItem('reselfSavedGalleryIdentities', JSON.stringify(savedIdentities));
  } catch (error) {
    throw new Error('The artwork was stored, but the gallery details could not be saved. Please try again.');
  }
  window.location.href = 'gallery.html';
}

// Rebuild the current identity on transparency so page backgrounds are not saved with it.
function createIdentityArtwork() {
  if (!netLayer || !lineLayer) return null;
  const artwork = createGraphics(1920, 1080);
  artwork.pixelDensity(1);
  artwork.clear();
  const ctx = artwork.drawingContext;

  // Rebuild the complete identity on transparency, without the DNA page background.
  ctx.save();
  for (const soma of somas) {
    const cellGradient = ctx.createRadialGradient(
      soma.x - soma.r * .25, soma.y - soma.r * .3, soma.r * .06,
      soma.x, soma.y, soma.r * 1.15,
    );
    cellGradient.addColorStop(0, rgba('#f000a8', .9));
    cellGradient.addColorStop(.58, rgba('#e83be0', .82));
    cellGradient.addColorStop(1, rgba('#7600ed', .7));
    ctx.fillStyle = cellGradient;
    ctx.beginPath();
    soma.contour.forEach(([px, py], index) => {
      const x = soma.x + px;
      const y = soma.y + py;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.drawImage(netLayer.canvas, 0, 0, 1920, 1080);
  ctx.drawImage(lineLayer.canvas, 0, 0, 1920, 1080);
  drawFlow(ctx, false);
  drawMusicLabels(ctx, millis() - startTime);
  artwork.push();
  for (const tile of squares) {
    if (!tile.dismissed) drawSq(artwork, tile, 1, { x: 0, y: 0 });
  }
  artwork.pop();
  return artwork;
}

// Start looping ambience and retry once after a gesture when the browser blocks autoplay.
function startBackgroundTrack() {
  backgroundAudio.currentTime = 0;
  backgroundAudio.play().catch(() => {
    window.addEventListener('pointerdown', () => backgroundAudio.play().catch(() => {}), { once: true });
  });
}

// Restart the generation sound after a short delay and cancel any old fade timers.
function startBasicSound() {
  clearTimeout(basicSoundTimer);
  clearInterval(basicFadeTimer);
  basicFadeTimer = null;
  basicAudio.volume = 0.3;
  basicSoundTimer = setTimeout(() => {
    basicAudio.currentTime = 0;
    basicAudio.play().catch(() => {});
  }, 650);
}

// Stop the basic sound when the vein animation is complete.
// Fade the generation sound out smoothly when the network animation is complete.
function stopBasicSound() {
  clearTimeout(basicSoundTimer);
  if (!basicAudio.paused) {
    const startVolume = basicAudio.volume;
    const fadeDuration = 600;
    const fadeStartedAt = performance.now();
    clearInterval(basicFadeTimer);
    basicFadeTimer = setInterval(() => {
      const progress = Math.min(1, (performance.now() - fadeStartedAt) / fadeDuration);
      basicAudio.volume = startVolume * (1 - progress);
      if (progress >= 1) {
        clearInterval(basicFadeTimer);
        basicFadeTimer = null;
        basicAudio.pause();
        basicAudio.currentTime = 0;
        basicAudio.volume = 0.3;
      }
    }, 20);
  }
  basicSoundStopped = true;
}

// Clone the bubble audio so several newly added tiles can make sounds together.
function playBubbleSound() {
  const audio = bubblePopAudio.cloneNode();
  audio.volume = bubblePopAudio.volume;
  audio.play().catch(() => {});
}

// Ease-out cubic animation progress for one tile: 0 -> 1.
// Convert a tile's age into a smooth eased value from 0 to 1.
function progress(s, elapsed) {
  const t = POP_DURATION > 0 ? constrain((elapsed - s.born) / POP_DURATION, 0, 1) : 1;
  return 1 - Math.pow(1 - t, 3);
}

// p5 frame loop: update generation state, pointer effects, tiles, veins, speech, and controls.
function draw() {
  if (backgroundImage) image(backgroundImage, 0, 0, width, height);
  else background(BG_COLOR);
  if (dnaBackgroundImage) image(dnaBackgroundImage, DNA_AREA.x, DNA_AREA.y, DNA_AREA.w, DNA_AREA.h);
  if (!ready) {
    drawMainReceptionist();
    drawMainpageReceptionistChat();
    return;
  }
  const ctx = drawingContext;
  const elapsed = millis() - startTime;
  const pointerRepelling = isPointerNearNetwork();

  // Stop the basic sound when the veins have finished growing.
  if (!basicSoundStopped && elapsed >= veinsCompleteAt) stopBasicSound();
  if (!mainpageGenerationFinished && elapsed >= veinsCompleteAt) {
    mainpageGenerationFinished = true;
    mainpagePostGenerationGreetingPending = true;
    mainpageReceptionistMotion = 'rising';
    mainpageReceptionistMotionStartedAt = millis();
  }

  if (mainpageGenerationFinished && mouseX >= DNA_AREA.x && mouseX <= DNA_AREA.x + DNA_AREA.w
    && mouseY >= DNA_AREA.y && mouseY <= DNA_AREA.y + DNA_AREA.h) {
    const cursorMoved = Math.hypot(mouseX - lastCursorCircleX, mouseY - lastCursorCircleY) >= 18;
    if (cursorMoved && millis() - lastCursorCircleAt >= 170) {
      const size = random(42, 72);
      const x = constrain(mouseX - size / 2, DNA_AREA.x + 4, DNA_AREA.x + DNA_AREA.w - size - 4);
      const y = constrain(mouseY - size / 2, DNA_AREA.y + 4, DNA_AREA.y + DNA_AREA.h - size - 4);
      addSquare(x, y, size, elapsed);
      lastCursorCircleAt = millis();
      lastCursorCircleX = mouseX;
      lastCursorCircleY = mouseY;
    }
  }

  // Automatically add tiles (multiple tiles may be added per frame when the layout is dense).
  while (autoSpawned < layout.length && elapsed >= layout[autoSpawned].t) {
    spawnAuto(layout[autoSpawned].t);
  }

  // Cache finished tile links while idle so the hover effect only redraws them when needed.
  while (settled < squares.length && elapsed - squares[settled].born >= POP_DURATION) {
    bake(squares[settled]);
    settled++;
  }

  // Keep the animated veins and their tiles inside the DNA panel.
  ctx.save();
  ctx.beginPath();
  ctx.rect(DNA_AREA.x, DNA_AREA.y, DNA_AREA.w, DNA_AREA.h);
  ctx.clip();

  // Draw the growing vein network beneath its image tiles.
  drawNet(ctx, elapsed, pointerRepelling);

  if (pointerRepelling) {
    for (const tile of squares) drawLinks(ctx, tile, progress(tile, elapsed), true);
  } else {
    image(lineLayer, 0, 0, width, height);
    for (let i = settled; i < squares.length; i++) {
      drawLinks(ctx, squares[i], progress(squares[i], elapsed));
    }
  }

  // 1b) Animate glowing particles along the veins.
  drawFlow(ctx, pointerRepelling);
  drawMusicLabels(ctx, elapsed);

  // 2) Square tiles move away locally with the nearby vein sections.
  for (const tile of squares) {
    if (tile.dismissed) continue;
    const offset = pointerRepelling
      ? getVeinRepulsionOffset(tile.x + tile.size / 2, tile.y + tile.size / 2)
      : { x: 0, y: 0 };
    drawSq(window, tile, progress(tile, elapsed), offset);
  }

  // Scale the topmost tile under the pointer immediately.
  let hoveredTile = null;
  for (let i = squares.length - 1; i >= 0; i--) {
    const tile = squares[i];
    if (tile.dismissed) continue;
    const offset = pointerRepelling
      ? getVeinRepulsionOffset(tile.x + tile.size / 2, tile.y + tile.size / 2)
      : { x: 0, y: 0 };
    if (mouseX >= tile.x + offset.x && mouseX <= tile.x + tile.size + offset.x
      && mouseY >= tile.y + offset.y && mouseY <= tile.y + tile.size + offset.y) {
      hoveredTile = tile;
      break;
    }
  }
  const pointerOnBackButton = areMainpageControlsVisible()
    && mouseX >= MAINPAGE_BACK_BUTTON.x && mouseX <= MAINPAGE_BACK_BUTTON.x + MAINPAGE_BACK_BUTTON.w
    && mouseY >= MAINPAGE_BACK_BUTTON.y && mouseY <= MAINPAGE_BACK_BUTTON.y + MAINPAGE_BACK_BUTTON.h;
  const hoveredActionButton = areMainpageControlsVisible()
    ? MAINPAGE_ACTION_BUTTONS.find((button) => mouseX >= button.x && mouseX <= button.x + button.w
      && mouseY >= button.y && mouseY <= button.y + button.h)
    : null;
  const hoveredUiTarget = pointerOnBackButton ? MAINPAGE_BACK_BUTTON : hoveredActionButton || hoveredTile;
  if (hoveredUiTarget !== lastHoveredTileForSound) {
    if (hoveredUiTarget) window.playUiHoverSound?.();
    lastHoveredTileForSound = hoveredUiTarget;
  }
  for (const tile of squares) {
    if (tile.dismissed) continue;
    tile.hoverScale ??= 1;
    const targetScale = tile === hoveredTile ? 1.6 : 1;
    tile.hoverScale = targetScale;
    if (tile.hoverScale > 1.002) {
      drawSq(window, tile, progress(tile, elapsed) * tile.hoverScale,
        pointerRepelling
          ? getVeinRepulsionOffset(tile.x + tile.size / 2, tile.y + tile.size / 2)
          : { x: 0, y: 0 });
    }
  }

  ctx.restore();
  drawMainReceptionist();
  if (mainpageReceptionistMotion === 'standing') startMainpagePostGenerationGreeting();
  drawMainpageReceptionistChat();
  if (areMainpageControlsVisible()) drawMainpageButtons();
}

// Controls appear only after generation and the receptionist's message are finished.
function areMainpageControlsVisible() {
  return ready && mainpageGenerationFinished
    && mainpageReceptionistMotion === 'standing' && !mainpageReceptionistTalking
    && millis() >= mainpageChatStayUntil;
}

// Paint the three identity actions and the separate Back to reception button.
function drawMainpageButtons() {
  const ctx = drawingContext;
  for (const button of MAINPAGE_ACTION_BUTTONS) {
    const hovered = mouseX >= button.x && mouseX <= button.x + button.w
      && mouseY >= button.y && mouseY <= button.y + button.h;
    ctx.save();
    image(hovered ? buttonGlossHoverImage : buttonGlossImage,
      button.x, button.y, button.w, button.h);
    ctx.fillStyle = hovered ? '#b7e44a' : '#0e2af5';
    ctx.font = '24px commonsans-regular, brittisans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 2);
    ctx.restore();
  }
  const overBack = mouseX >= MAINPAGE_BACK_BUTTON.x
    && mouseX <= MAINPAGE_BACK_BUTTON.x + MAINPAGE_BACK_BUTTON.w
    && mouseY >= MAINPAGE_BACK_BUTTON.y
    && mouseY <= MAINPAGE_BACK_BUTTON.y + MAINPAGE_BACK_BUTTON.h;
  image(overBack ? buttonGlossHoverImage : buttonGlossImage,
    MAINPAGE_BACK_BUTTON.x, MAINPAGE_BACK_BUTTON.y,
    MAINPAGE_BACK_BUTTON.w, MAINPAGE_BACK_BUTTON.h);
  ctx.save();
  ctx.fillStyle = overBack ? '#b7e44a' : '#0e2af5';
  ctx.font = '20px commonsans-regular, brittisans, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(MAINPAGE_BACK_BUTTON.label,
    MAINPAGE_BACK_BUTTON.x + MAINPAGE_BACK_BUTTON.w / 2,
    MAINPAGE_BACK_BUTTON.y + MAINPAGE_BACK_BUTTON.h / 2 + 2);
  ctx.restore();
  const overAction = MAINPAGE_ACTION_BUTTONS.some((button) => mouseX >= button.x
    && mouseX <= button.x + button.w && mouseY >= button.y && mouseY <= button.y + button.h);
  cursor(overBack || overAction ? 'pointer' : 'default');
}

// Animate the receptionist entering/leaving and give it a subtle talking/idle tilt.
function drawMainReceptionist() {
  if (!receptionistMainImage) return;
  const imageWidth = 430;
  const imageHeight = 766;
  const imageX = 45;
  const motionElapsed = millis() - mainpageReceptionistMotionStartedAt;
  const motionProgress = Math.max(0, Math.min(1, motionElapsed / 900));
  const easedMotion = 1 - Math.pow(1 - motionProgress, 3);
  let imageY = 550;
  if (mainpageReceptionistMotion === 'rising') {
    imageY += (1 - easedMotion) * 650;
    if (motionProgress >= 1) mainpageReceptionistMotion = 'standing';
  } else if (mainpageReceptionistMotion === 'descending') {
    imageY += easedMotion * 650;
    if (motionProgress >= 1) mainpageReceptionistMotion = 'hidden';
  } else if (mainpageReceptionistMotion === 'hidden') {
    imageY += 650;
  }
  const pivotX = imageX + imageWidth / 2;
  const pivotY = 1080;
  const talkElapsed = mainpageReceptionistTalking ? millis() - mainpageGreetingStartedAt : 0;
  const talkFade = mainpageReceptionistTalking
    ? Math.max(0, Math.min(1, talkElapsed / 450, (mainpageCurrentMessageDuration - talkElapsed) / 450))
    : 0;
  const talkTilt = Math.sin(talkElapsed / 360) * 0.028 * talkFade;
  const idleTilt = Math.sin(millis() / 850) * 0.008;
  push();
  translate(pivotX, pivotY);
  rotate(idleTilt + talkTilt);
  image(receptionistMainImage, -imageWidth / 2, imageY - pivotY, imageWidth, imageHeight);
  pop();
}

// Draw the speech-bubble artwork and reveal the current message word by word.
function drawMainpageReceptionistChat() {
  if ((!mainpageReceptionistTalking && !mainpageAwaitingOkay) || !boxchatMainImage) return;
  const ctx = drawingContext;
  const elapsed = millis() - mainpageGreetingStartedAt;
  const visibleText = mainpageCurrentMessage.slice(0,
    Math.min(mainpageCurrentMessage.length, Math.floor(elapsed / 30)));
  image(boxchatMainImage, 520, 854, 1320, 165);

  ctx.save();
  ctx.font = '34px brittisans, sans-serif';
  ctx.fillStyle = '#7500ff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const maxWidth = 1170;
  const lineHeight = 40;
  let line = '';
  let lineY = 890;
  for (const word of visibleText.split(' ')) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      ctx.fillText(line, 580, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = candidate;
    }
  }
  if (line) ctx.fillText(line, 580, lineY);
  ctx.restore();
}

// Create the current/target text state for one animated network label.
function makeLetterAnimation(text) {
  return { current: text, target: text, order: [], nextAt: random(0, 800) };
}

// Set a new label word and randomize which letters change first.
function setLetterAnimationTarget(animation, target, elapsed) {
  animation.target = target;
  const length = Math.max(animation.current.length, target.length);
  animation.current = animation.current.padEnd(length, ' ').slice(0, length);
  animation.order = shuffle(Array.from({ length }, (_, i) => i));
  animation.nextAt = elapsed + random(40, 220);
}

// Change one scheduled character when its per-letter timer has elapsed.
function advanceLetterAnimation(animation, elapsed) {
  if (animation.order.length === 0 || elapsed < animation.nextAt) return;
  const index = animation.order.shift();
  const chars = animation.current.split('');
  chars[index] = animation.target[index] || ' ';
  animation.current = chars.join('').trimEnd();
  animation.nextAt = elapsed + random(40, 220);
}

// Draw one tile’s connecting lines onto the canvas context up to progress k.
// Calculate a bounded displacement away from the pointer for one network point.
function getVeinRepulsionOffset(x, y) {
  if (mouseX < DNA_AREA.x || mouseX > DNA_AREA.x + DNA_AREA.w
    || mouseY < DNA_AREA.y || mouseY > DNA_AREA.y + DNA_AREA.h) return { x: 0, y: 0 };

  let dx = x - mouseX;
  let dy = y - mouseY;
  let distance = Math.hypot(dx, dy);
  if (distance >= VEIN_REPULSION_RADIUS) return { x: 0, y: 0 };
  if (distance < 0.001) {
    const angle = (x * 0.13 + y * 0.17) % TURN;
    dx = Math.cos(angle);
    dy = Math.sin(angle);
    distance = 1;
  }
  const strength = 56 * Math.pow(1 - distance / VEIN_REPULSION_RADIUS, 2);
  return { x: (dx / distance) * strength, y: (dy / distance) * strength };
}

// Enable the repulsion effect only when the pointer is near a visible network element.
function isPointerNearNetwork() {
  if (mouseX < DNA_AREA.x || mouseX > DNA_AREA.x + DNA_AREA.w
    || mouseY < DNA_AREA.y || mouseY > DNA_AREA.y + DNA_AREA.h) return false;
  const radius = VEIN_REPULSION_RADIUS;
  if (strands.some((st) => st.w0 >= MIN_VISIBLE_STRAND_WIDTH
    && mouseX >= st.bounds.minX - radius && mouseX <= st.bounds.maxX + radius
    && mouseY >= st.bounds.minY - radius && mouseY <= st.bounds.maxY + radius)) return true;
  if (somas.some((soma) => Math.hypot(mouseX - soma.x, mouseY - soma.y) <= soma.r + radius)) return true;
  return squares.some((tile) => Math.hypot(mouseX - (tile.x + tile.size / 2),
    mouseY - (tile.y + tile.size / 2)) <= radius);
}

// Draw all connecting veins for one tile, with the same pointer offset as the network.
function drawLinks(ctx, s, k, repel = false) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const link of s.links) {
    const midpoint = link.path.pts[Math.floor(link.path.pts.length / 2)];
    const offset = repel ? getVeinRepulsionOffset(midpoint[0], midpoint[1]) : { x: 0, y: 0 };
    ctx.save();
    ctx.translate(offset.x, offset.y);
    drawRibbon(ctx, link.path, k,
      VEIN_W_START * link.lineW, VEIN_W_END * link.lineW, link.c0, link.cm, link.c1, 0.78,
      repel ? 12 : 30);
    ctx.restore();
  }
}

// Animate glowing particles along the veins to represent blood flow.
// Advance and draw small glowing particles along completed vessels.
function drawFlow(ctx, repel = false) {
  if (FLOW_COUNT <= 0 || veinList.length === 0) return;
  const dt = Math.min(50, deltaTime || 16);
  const want = Math.min(FLOW_COUNT, veinList.length * 2);
  while (flows.length < want) {
    flows.push({ l: veinList[Math.floor(random(veinList.length))], t: random(), v: random(70, 170) });
  }
  ctx.save();
  for (const f of flows) {
    f.t += (f.v * dt) / 1000 / Math.max(f.l.path.total, 1);
    if (f.t >= 1) {
      f.l = veinList[Math.floor(random(veinList.length))];
      f.t = 0;
      f.v = random(70, 170);
    }
    const { pts, cum, total } = f.l.path;
    const target = f.t * total;
    let i = 1;
    while (i < pts.length - 1 && cum[i] < target) i++;
    const seg = cum[i] - cum[i - 1];
    const u = seg > 0 ? (target - cum[i - 1]) / seg : 0;
    const originalX = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u;
    const originalY = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u;
    const midpoint = f.l.path.pts[Math.floor(f.l.path.pts.length / 2)];
    const offset = repel ? getVeinRepulsionOffset(midpoint[0], midpoint[1]) : { x: 0, y: 0 };
    const x = originalX + offset.x;
    const y = originalY + offset.y;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = f.l.cm;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, TURN);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// Draw one square tile and its image onto g (the main canvas or a p5.Graphics layer).
// Draw a floating image tile, including its bubble/glow and any portrait color filter.
function drawSq(g, s, scl, offset = { x: 0, y: 0 }) {
  const phase = s.x * 0.013 + s.y * 0.017;
  const time = millis() / 1000;
  const driftX = Math.sin(time * 1.15 + phase) * 2.4;
  const driftY = Math.cos(time * 0.95 + phase) * 2.8;
  const tilt = Math.sin(time * 0.8 + phase) * 0.018;
  g.push();
  g.translate(s.x + s.size / 2 + driftX + offset.x,
    s.y + s.size / 2 + driftY + offset.y);
  g.rotate(tilt);
  g.scale(scl);
  g.translate(-s.size / 2, -s.size / 2);

  const bubbleSize = s.size * 1.25;
  if (s.bubble) {
    g.image(s.bubble, (s.size - bubbleSize) / 2, (s.size - bubbleSize) / 2, bubbleSize, bubbleSize);
  }

  const ctx = g.drawingContext;
  ctx.save();
  const portraitEffect = s.portraitEffect;
  ctx.shadowColor = portraitEffect?.glow || 'rgba(255, 255, 255, 0.95)';
  ctx.shadowBlur = Math.max(30, s.size * 0.75);
  if (portraitEffect) {
    ctx.filter = `hue-rotate(${portraitEffect.hue}deg) saturate(${portraitEffect.saturation}) contrast(${portraitEffect.contrast})`;
  }
  drawImageInSquare(g, s.img, s.size);
  ctx.restore();
  g.pop();
}

// Bake a completed tile's connecting lines into the line buffer.
// Cache a finished tile's links in the off-screen canvas and flow list.
function bake(s) {
  const c = lineLayer.drawingContext;
  c.save();
  drawLinks(c, s, 1);
  c.restore();

  // Keep these links available for moving particles without adding a tile halo.
  veinList.push(...s.links);
}

// Draw the image inside the square from (0, 0) to (size, size), preserving its aspect ratio.
// Fit one source image inside a square without stretching its proportions.
function drawImageInSquare(g, img, size) {
  const box = size - IMG_PADDING * 2;

  if (IMG_FIT === 'cover') {
    const side = Math.min(img.width, img.height);
    const sx = (img.width - side) / 2;
    const sy = (img.height - side) / 2;
    g.image(img, IMG_PADDING, IMG_PADDING, box, box, sx, sy, side, side);
  } else {
    const r = Math.min(box / img.width, box / img.height);
    const w = img.width * r;
    const h = img.height * r;
    g.image(img, (size - w) / 2, (size - h) / 2, w, h);
  }
}

// Build an organic vein path between two tile centers.
// Build a gently wavy connector and store cumulative path lengths for animation.
function makePath(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const pts = [];

  const amp = Math.min(len * VEIN_WOBBLE, 46);
  const f1 = random(0.6, 1.3);
  const f2 = random(1.6, 2.6);
  const p1 = random(TURN);
  const p2 = random(TURN);
  const m2 = random(0.1, 0.3);
  const n = Math.max(10, Math.min(48, Math.ceil(len / 8)));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const off = amp * Math.sin(Math.PI * t) * (Math.sin(t * f1 * Math.PI + p1) + m2 * Math.sin(t * f2 * TURN + p2));
    pts.push([ax + dx * t + nx * off, ay + dy * t + ny * off]);
  }

  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }

  return { pts, cum, total: cum[cum.length - 1] };
}

// Select an image: use SHIRT_SHARE as the probability of choosing a shirt; otherwise, choose a bag.
// Pick the next artboard from a shuffled deck, using the configured deck probability.
function nextImage() {
  const useShirt = shirtPool.length > 0 && (tuiPool.length === 0 || random() < SHIRT_SHARE);
  if (useShirt) {
    if (shirtDeck.length === 0) shirtDeck = shuffle([...shirtPool]);
    return shirtDeck.pop();
  }
  if (tuiDeck.length === 0) tuiDeck = shuffle([...tuiPool]);
  return tuiDeck.pop();
}

// Generate a random tile size, biased towards smaller tiles by SIZE_POWER.
// Choose a tile size with the configured bias toward smaller squares.
function randomSize() {
  return Math.round(sizeMin + (sizeMax - sizeMin) * Math.pow(random(), SIZE_POWER));
}

// Insert an item into a list sorted by ascending distance d, keeping only the k smallest values.
// Keep the k closest candidates sorted, inserting a new candidate without sorting everything.
function pushBest(arr, item, k) {
  if (arr.length === k && item.d >= arr[k - 1].d) return;
  arr.push(item);
  let j = arr.length - 1;
  while (j > 0 && arr[j - 1].d > arr[j].d) {
    [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
    j--;
  }
  if (arr.length > k) arr.pop();
}

// Add a tile at (x, y), using the top-left corner and the given size, then connect it to other tiles.
// Create one tile, link it to nearby/older tiles, pick its image, and play its pop sound.
function addSquare(x, y, size, born) {
  const cx = x + size / 2;
  const cy = y + size / 2;

  // Find the nearest tiles and some older tiles that are farther along the curve in one pass, without sorting the entire list.
  const parents = [];
  if (squares.length > 0) {
    const near = [];
    const far = [];
    for (let idx = 0; idx < squares.length; idx++) {
      const s = squares[idx];
      if (s.dismissed) continue;
      const dx = cx - (s.x + s.size / 2);
      const dy = cy - (s.y + s.size / 2);
      const o = { idx, d: dx * dx + dy * dy };
      pushBest(near, o, NEAREST_K);
      if (squares.length - idx >= CROSS_MIN_GAP) pushBest(far, o, NEAREST_K);
    }

    if (near.length > 0) {
      parents.push(random(near).idx);
      const pool = shuffle([...far]);
      for (const candidate of pool) {
        if (!parents.includes(candidate.idx)) parents.push(candidate.idx);
      }
    }
  }

  if (parents.length > MAX_LINKS) parents.length = MAX_LINKS;

  // Choose an image (bag or shirt), avoiding the same image as the previously added tile.
  const prevImg = squares.length > 0 ? squares[squares.length - 1].img : null;
  let item = nextImage();
  if (item.img === prevImg && tuiPool.length + shirtPool.length > 1) {
    const other = nextImage();
    (item.kind === 'shirt' ? shirtDeck : tuiDeck).push(item);
    item = other;
  }
  if (userPortraitImage) item = { ...item, img: userPortraitImage, kind: 'portrait' };

  const links = parents.map((pi) => {
    const p = squares[pi];
    return {
      path: makePath(p.x + p.size / 2, p.y + p.size / 2, cx, cy),
      lineW: LINE_W,
      c0: p.color,                       // Vein color transitions from the parent tile ...
      cm: random(VEIN_ACCENTS),          // ... through a randomly selected accent color ...
      c1: item.color,                    // ... to the child tile color.
    };
  });

  squares.push({ x, y, size, img: item.img, bubble: random(bubbleImages), color: item.color, born, links });
  playBubbleSound();
}

// Camera module entry point: replace active tile images with the captured circular portrait.
window.replaceVeinCirclesWithPortrait = async (imageDataUrl) => {
  if (!ready || !lineLayer) return false;
  userPortraitImage = await loadImg(imageDataUrl);
  const portraitLooks = [
    { hue: 0, saturation: 2.2, contrast: 1.18, glow: 'rgba(255, 0, 186, 0.95)' },
    { hue: 72, saturation: 2.5, contrast: 1.24, glow: 'rgba(171, 230, 15, 0.95)' },
    { hue: 145, saturation: 2.1, contrast: 1.3, glow: 'rgba(0, 74, 255, 0.95)' },
    { hue: 220, saturation: 2.8, contrast: 1.2, glow: 'rgba(117, 0, 255, 0.95)' },
    { hue: 300, saturation: 2.4, contrast: 1.28, glow: 'rgba(255, 206, 0, 0.95)' },
  ];
  let portraitIndex = 0;
  for (const square of squares) {
    if (!square.dismissed) {
      square.img = userPortraitImage;
      square.portraitEffect = portraitLooks[portraitIndex % portraitLooks.length];
      portraitIndex++;
    }
  }
  return true;
};

// Add the next tile at its precomputed location and generation time.
function spawnAuto(born) {
  const L = layout[autoSpawned];
  addSquare(L.x, L.y, L.size, born);
  autoSpawned++;
}

// Clear the old network/buffers and build a new randomized layout.
function restart() {
  if (!ready) return;
  squares = [];
  mainpageGenerationFinished = false;
  tuiDeck = [];
  shirtDeck = [];
  autoSpawned = 0;
  settled = 0;
  lineLayer.clear();
  netLayer.clear();
  veinList = [];
  flows = [];
  buildNetworkLayout();
  veinsCompleteAt = Math.max(
    0,
    ...somas.map((soma) => soma.start + SOMA_GROW_MS),
    ...strands.map((strand) => strand.start + strand.dur),
  );
  basicSoundStopped = false;
  startTime = millis();
}

// Route canvas clicks to buttons first, then to remove/add network tiles.
function mousePressed() {
  if (areMainpageControlsVisible()) {
    const actionButton = MAINPAGE_ACTION_BUTTONS.find((button) => mouseX >= button.x
      && mouseX <= button.x + button.w && mouseY >= button.y && mouseY <= button.y + button.h);
    if (actionButton?.action === 'generate') {
      beginMainpageGeneration();
      return false;
    }
    if (actionButton?.action === 'identity') {
      window.dispatchEvent(new Event('open-user-face-modal'));
      return false;
    }
    if (actionButton?.action === 'save') {
      openIdentitySavePanel();
      return false;
    }
  }
  if (areMainpageControlsVisible() && mouseX >= MAINPAGE_BACK_BUTTON.x
    && mouseX <= MAINPAGE_BACK_BUTTON.x + MAINPAGE_BACK_BUTTON.w
    && mouseY >= MAINPAGE_BACK_BUTTON.y
    && mouseY <= MAINPAGE_BACK_BUTTON.y + MAINPAGE_BACK_BUTTON.h) {
    window.location.href = 'index.html';
    return false;
  }
  if (ready) {
    for (let i = squares.length - 1; i >= 0; i--) {
      const tile = squares[i];
      if (tile.dismissed) continue;
      const phase = tile.x * 0.013 + tile.y * 0.017;
      const time = millis() / 1000;
      const centerX = tile.x + tile.size / 2 + Math.sin(time * 1.15 + phase) * 2.4;
      const centerY = tile.y + tile.size / 2 + Math.cos(time * 0.95 + phase) * 2.8;
      const offset = isPointerNearNetwork()
        ? getVeinRepulsionOffset(tile.x + tile.size / 2, tile.y + tile.size / 2)
        : { x: 0, y: 0 };
      if (Math.hypot(mouseX - centerX - offset.x, mouseY - centerY - offset.y) <= tile.size * 0.64) {
        tile.dismissed = true;
        return false;
      }
    }

    // Clicking an empty spot in the DNA panel adds a new image circle and
    // connects it to nearby existing circles with veins.
    if (mainpageGenerationFinished
      && mouseX >= DNA_AREA.x && mouseX <= DNA_AREA.x + DNA_AREA.w
      && mouseY >= DNA_AREA.y && mouseY <= DNA_AREA.y + DNA_AREA.h) {
      const size = randomSize();
      const x = constrain(mouseX - size / 2, DNA_AREA.x + 4, DNA_AREA.x + DNA_AREA.w - size - 4);
      const y = constrain(mouseY - size / 2, DNA_AREA.y + 4, DNA_AREA.y + DNA_AREA.h - size - 4);
      addSquare(x, y, size, millis() - startTime);
      return false;
    }
  }
}

// Press the spacebar to clear everything and restart with a new layout.
// G starts another generated arrangement; Space resets the current layout.
function keyPressed() {
  if ((key === 'g' || key === 'G') && areMainpageControlsVisible()) {
    beginMainpageGeneration();
    return false;
  }
  if (key === ' ') restart();
}
