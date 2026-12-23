// Connect the Gallery's HTML controls and create its looping ambience track.
const galleryRoot = document.getElementById('identity-gallery');
const galleryMenu = document.getElementById('gallery-menu');
const galleryMenuTrigger = document.querySelector('.gallery-menu-trigger');
const gallerySoundToggle = document.getElementById('gallery-sound-toggle');
const galleryAmbienceAudio = new Audio('sounds/ambience-music.wav');
galleryAmbienceAudio.preload = 'auto';
galleryAmbienceAudio.loop = true;
galleryAmbienceAudio.volume = 0.23;
const identityPreview = document.getElementById('identity-preview');
const identityPreviewName = document.getElementById('identity-preview-name');
const identityPreviewTime = document.getElementById('identity-preview-time');
const identityPreviewArtwork = document.getElementById('identity-preview-artwork');
const galleryMarqueeCanvas = document.getElementById('gallery-marquee-canvas');
const galleryMarqueeContext = galleryMarqueeCanvas.getContext('2d');
const identityCardColors = ['#7500FF'];
// Cards and their SVG connection lines live in one world so pan/zoom moves them together.
const galleryWorld = document.createElement('div');
galleryWorld.className = 'identity-gallery-world';
const connectionLayer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
connectionLayer.classList.add('gallery-connections');
connectionLayer.setAttribute('aria-hidden', 'true');
galleryWorld.append(connectionLayer);
galleryRoot.append(galleryWorld);

const GALLERY_CAMERA_STORAGE_KEY = 'reselfGalleryCamera-v2';
// Restore the visitor's previous pan and zoom when the page opens again.
let hasStoredGalleryCamera = false;
let galleryCamera = { x: 0, y: 0, zoom: 1 };
try {
  const storedCamera = JSON.parse(localStorage.getItem(GALLERY_CAMERA_STORAGE_KEY) || 'null');
  if (Number.isFinite(storedCamera?.x) && Number.isFinite(storedCamera?.y)) {
    galleryCamera.x = storedCamera.x;
    galleryCamera.y = storedCamera.y;
    hasStoredGalleryCamera = true;
  }
  if (Number.isFinite(storedCamera?.zoom)) galleryCamera.zoom = Math.min(2.5, Math.max(.1, storedCamera.zoom));
} catch {}

let pendingCard = null;
let pendingIdentity = null;
let pendingHint = null;
// These values track whether the current pointer gesture is placing a save or panning the canvas.
let isPanningGallery = false;
let panPointerId = null;
let lastPanPoint = null;

// Apply the current camera position and zoom to the complete gallery world.
function applyGalleryCamera() {
  galleryWorld.style.transform = `translate3d(${galleryRoot.clientWidth / 2 + galleryCamera.x}px, ${galleryRoot.clientHeight / 2 + galleryCamera.y}px, 0) scale(${galleryCamera.zoom})`;
}

// Remember pan and zoom so the same gallery view can be restored later.
function storeGalleryCamera() {
  localStorage.setItem(GALLERY_CAMERA_STORAGE_KEY, JSON.stringify(galleryCamera));
}

// Convert browser screen coordinates into coordinates inside the zoomable world.
function worldPointFromClient(clientX, clientY) {
  const bounds = galleryRoot.getBoundingClientRect();
  return {
    x: (clientX - bounds.left - galleryRoot.clientWidth / 2 - galleryCamera.x) / galleryCamera.zoom,
    y: (clientY - bounds.top - galleryRoot.clientHeight / 2 - galleryCamera.y) / galleryCamera.zoom,
  };
}

// Center one card at a world point and store that point for line drawing and saving.
function positionCard(card, worldX, worldY) {
  card.style.left = `${worldX - card.offsetWidth / 2}px`;
  card.style.top = `${worldY - card.offsetHeight / 2}px`;
  card.dataset.worldX = String(worldX);
  card.dataset.worldY = String(worldY);
}

// Calculate a zoom and pan that bring the saved cards into the visible area.
function fitGalleryToCards() {
  const cards = [...galleryWorld.querySelectorAll('.identity-card:not(.is-placement-pending)')];
  if (!cards.length) return;
  const bounds = cards.reduce((area, card) => {
    const x = Number(card.dataset.worldX);
    const y = Number(card.dataset.worldY);
    return {
      left: Math.min(area.left, x - card.offsetWidth / 2),
      right: Math.max(area.right, x + card.offsetWidth / 2),
      top: Math.min(area.top, y - card.offsetHeight / 2),
      bottom: Math.max(area.bottom, y + card.offsetHeight / 2),
    };
  }, { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity });
  const contentWidth = Math.max(1, bounds.right - bounds.left);
  const contentHeight = Math.max(1, bounds.bottom - bounds.top);
  const fitScale = Math.min(
    1.5,
    (galleryRoot.clientWidth - 72) / contentWidth,
    (galleryRoot.clientHeight - 96) / contentHeight,
  );
  galleryCamera.zoom = Math.max(.1, fitScale);
  galleryCamera.x = -((bounds.left + bounds.right) / 2) * galleryCamera.zoom;
  galleryCamera.y = -((bounds.top + bounds.bottom) / 2) * galleryCamera.zoom;
  applyGalleryCamera();
  storeGalleryCamera();
}

// Check whether all cards fit inside the current viewport and camera transform.
function galleryCardsAreInView() {
  return [...galleryWorld.querySelectorAll('.identity-card:not(.is-placement-pending)')].every((card) => {
    const x = Number(card.dataset.worldX);
    const y = Number(card.dataset.worldY);
    const left = galleryRoot.clientWidth / 2 + galleryCamera.x + (x - card.offsetWidth / 2) * galleryCamera.zoom;
    const right = galleryRoot.clientWidth / 2 + galleryCamera.x + (x + card.offsetWidth / 2) * galleryCamera.zoom;
    const top = galleryRoot.clientHeight / 2 + galleryCamera.y + (y - card.offsetHeight / 2) * galleryCamera.zoom;
    const bottom = galleryRoot.clientHeight / 2 + galleryCamera.y + (y + card.offsetHeight / 2) * galleryCamera.zoom;
    return left >= 12 && top >= 12 && right <= galleryRoot.clientWidth - 12 && bottom <= galleryRoot.clientHeight - 12;
  });
}

// Find where a straight connector should touch the rectangular edge of a card.
function cardEdgePoint(from, toward) {
  const dx = toward.x - from.x;
  const dy = toward.y - from.y;
  const halfWidth = from.card.offsetWidth * .5 + 9;
  const halfHeight = from.card.offsetHeight * .5 + 9;
  const scale = 1 / Math.max(Math.abs(dx) / halfWidth, Math.abs(dy) / halfHeight, .001);
  return { x: from.x + dx * scale, y: from.y + dy * scale };
}

// Connect each card to nearby cards and animate a white arrow along every line.
function renderGalleryConnections() {
  const cards = [...galleryWorld.querySelectorAll('.identity-card:not(.is-placement-pending)')]
    .map((card) => ({
      card,
      x: Number(card.dataset.worldX),
      y: Number(card.dataset.worldY),
    }))
    .filter((entry) => Number.isFinite(entry.x) && Number.isFinite(entry.y));
  connectionLayer.replaceChildren();
  if (cards.length < 2) return;

  const edgeKeys = new Set();
  const edges = [];
  cards.forEach((card, index) => {
    const neighbors = cards
      .map((other, otherIndex) => ({
        other,
        otherIndex,
        distance: Math.hypot(other.x - card.x, other.y - card.y),
      }))
      .filter(({ otherIndex }) => otherIndex !== index)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, Math.min(5, cards.length - 1));
    neighbors.forEach(({ other, otherIndex }) => {
      const a = Math.min(index, otherIndex);
      const b = Math.max(index, otherIndex);
      const key = `${a}-${b}`;
      if (edgeKeys.has(key)) return;
      edgeKeys.add(key);
      edges.push({ source: cards[a], target: cards[b], key, index: edges.length });
    });
  });

  edges.forEach(({ source, target, key, index }) => {
    const start = cardEdgePoint(source, target);
    const end = cardEdgePoint(target, source);
    const pathData = `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
    const color = '#ffffff';
    const markerId = `gallery-arrow-${key}`;
    const marker = document.createElementNS(connectionLayer.namespaceURI, 'marker');
    marker.id = markerId;
    marker.setAttribute('viewBox', '0 0 12 12');
    marker.setAttribute('refX', '10');
    marker.setAttribute('refY', '6');
    marker.setAttribute('markerWidth', '9');
    marker.setAttribute('markerHeight', '9');
    marker.setAttribute('markerUnits', 'userSpaceOnUse');
    marker.setAttribute('orient', 'auto');
    const arrowHead = document.createElementNS(connectionLayer.namespaceURI, 'path');
    arrowHead.setAttribute('d', 'M 0 1 L 11 6 L 0 11 Z');
    arrowHead.setAttribute('fill', color);
    marker.append(arrowHead);
    let defs = connectionLayer.querySelector('defs');
    if (!defs) {
      defs = document.createElementNS(connectionLayer.namespaceURI, 'defs');
      connectionLayer.append(defs);
    }
    defs.append(marker);

    const vein = document.createElementNS(connectionLayer.namespaceURI, 'path');
    vein.setAttribute('d', pathData);
    vein.setAttribute('class', 'gallery-vein');
    vein.setAttribute('stroke', color);
    vein.setAttribute('marker-end', `url(#${markerId})`);
    connectionLayer.append(vein);

    const movingArrow = document.createElementNS(connectionLayer.namespaceURI, 'path');
    movingArrow.setAttribute('d', 'M -8 -5 L 5 0 L -8 5 Z');
    movingArrow.setAttribute('class', 'gallery-moving-arrow');
    movingArrow.setAttribute('fill', color);
    const motion = document.createElementNS(connectionLayer.namespaceURI, 'animateMotion');
    motion.setAttribute('path', pathData);
    motion.setAttribute('dur', `${3.2 + (index % 4) * .55}s`);
    motion.setAttribute('begin', `${-(index * .7)}s`);
    motion.setAttribute('repeatCount', 'indefinite');
    motion.setAttribute('rotate', 'auto');
    movingArrow.append(motion);
    connectionLayer.append(movingArrow);
  });
}

// Draw the restored camera view before accepting user input.
applyGalleryCamera();
// Reapply the camera and recompute line endpoints if the viewport changes size.
window.addEventListener('resize', () => {
  applyGalleryCamera();
  renderGalleryConnections();
});

// Start panning only from empty space; pressing a card is reserved for its preview.
galleryRoot.addEventListener('pointerdown', (event) => {
  if (pendingIdentity?.placementPending || event.target.closest('.identity-card')) return;
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  isPanningGallery = true;
  panPointerId = event.pointerId;
  lastPanPoint = { x: event.clientX, y: event.clientY };
  galleryRoot.classList.add('is-panning');
  galleryRoot.setPointerCapture(event.pointerId);
  event.preventDefault();
});

// Move a pending save card with the pointer, or pan the world during a drag.
galleryRoot.addEventListener('pointermove', (event) => {
  if (pendingIdentity?.placementPending && pendingCard) {
    const point = worldPointFromClient(event.clientX, event.clientY);
    positionCard(pendingCard, point.x, point.y);
  }
  if (!isPanningGallery || event.pointerId !== panPointerId || !lastPanPoint) return;
  galleryCamera.x += event.clientX - lastPanPoint.x;
  galleryCamera.y += event.clientY - lastPanPoint.y;
  lastPanPoint = { x: event.clientX, y: event.clientY };
  applyGalleryCamera();
});

// Release the pan state and persist the final camera position.
function finishGalleryPan(event) {
  if (!isPanningGallery || event.pointerId !== panPointerId) return;
  isPanningGallery = false;
  panPointerId = null;
  lastPanPoint = null;
  galleryRoot.classList.remove('is-panning');
  storeGalleryCamera();
}

galleryRoot.addEventListener('pointerup', finishGalleryPan);
galleryRoot.addEventListener('pointercancel', finishGalleryPan);
// Zoom around the pointer's world position so the point under the cursor stays put.
galleryRoot.addEventListener('wheel', (event) => {
  event.preventDefault();
  const bounds = galleryRoot.getBoundingClientRect();
  const pointerX = event.clientX - bounds.left;
  const pointerY = event.clientY - bounds.top;
  const worldPoint = worldPointFromClient(event.clientX, event.clientY);
  galleryCamera.zoom = Math.min(2.5, Math.max(.1, galleryCamera.zoom * Math.exp(-event.deltaY * .001)));
  galleryCamera.x = pointerX - galleryRoot.clientWidth / 2 - worldPoint.x * galleryCamera.zoom;
  galleryCamera.y = pointerY - galleryRoot.clientHeight / 2 - worldPoint.y * galleryCamera.zoom;
  applyGalleryCamera();
  storeGalleryCamera();
}, { passive: false });

// Preview dialog can close from its X button or from a click on the dim backdrop.
document.getElementById('identity-preview-close').addEventListener('click', () => identityPreview.close());
identityPreview.addEventListener('click', (event) => {
  if (event.target === identityPreview) identityPreview.close();
});

// Open the Gallery menu and move keyboard focus into its first control.
galleryMenuTrigger.addEventListener('click', () => {
  galleryMenu.hidden = false;
  galleryMenuTrigger.setAttribute('aria-expanded', 'true');
  gallerySoundToggle.focus({ preventScroll: true });
});
galleryMenu.addEventListener('click', (event) => {
  if (event.target === galleryMenu) {
    galleryMenu.hidden = true;
    galleryMenuTrigger.setAttribute('aria-expanded', 'false');
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !galleryMenu.hidden) {
    galleryMenu.hidden = true;
    galleryMenuTrigger.setAttribute('aria-expanded', 'false');
    galleryMenuTrigger.focus({ preventScroll: true });
  }
});
// Read the same persistent sound setting as Reception and the Generated Area.
let gallerySoundEnabled = localStorage.getItem('reselfSoundEnabled') !== 'false';
galleryAmbienceAudio.muted = !gallerySoundEnabled;

// Start the looping ambience after a user gesture if autoplay was initially blocked.
function startGalleryAmbience() {
  if (!gallerySoundEnabled) return;
  galleryAmbienceAudio.muted = false;
  galleryAmbienceAudio.play().catch(() => {});
}

if (gallerySoundEnabled) {
  galleryAmbienceAudio.play().catch(() => {
    window.addEventListener('pointerdown', startGalleryAmbience, { once: true });
    window.addEventListener('keydown', startGalleryAmbience, { once: true });
  });
}

gallerySoundToggle.textContent = gallerySoundEnabled ? 'Sound on' : 'Sound off';
gallerySoundToggle.setAttribute('aria-pressed', String(gallerySoundEnabled));
// Update the saved setting and start/pause the Gallery's looping ambience.
gallerySoundToggle.addEventListener('click', () => {
  gallerySoundEnabled = !gallerySoundEnabled;
  localStorage.setItem('reselfSoundEnabled', String(gallerySoundEnabled));
  gallerySoundToggle.textContent = gallerySoundEnabled ? 'Sound on' : 'Sound off';
  gallerySoundToggle.setAttribute('aria-pressed', String(gallerySoundEnabled));
  if (gallerySoundEnabled) {
    startGalleryAmbience();
  } else {
    galleryAmbienceAudio.pause();
    galleryAmbienceAudio.currentTime = 0;
  }
});

// Format a saved timestamp using the visitor's own locale and time zone.
function formatIdentityTimestamp(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return 'Date and time unavailable';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

// Make a compact ID that is unlikely to collide with another saved identity.
function createIdentityId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

// Add exactly ten persistent copies around the source, then redraw and refit the graph.
function duplicateIdentityIntoCanvas({ sourceCard, identityRecord, name, image, savedAt }) {
  const originX = Number(sourceCard.dataset.worldX);
  const originY = Number(sourceCard.dataset.worldY);
  if (!Number.isFinite(originX) || !Number.isFinite(originY)) return;

  const sourceId = identityRecord.id || (identityRecord.id = createIdentityId());
  const sourceIsYours = sourceCard.classList.contains('is-yours');
  if (sourceIsYours) identityRecord.isYours = true;
  const previousCopies = savedIdentities.filter((identity) => identity.duplicateOf === sourceId).length;
  const radiusMin = 380 + Math.floor(previousCopies / 10) * 280;
  const radiusMax = radiusMin + 560;
  const occupiedPoints = [...galleryWorld.querySelectorAll('.identity-card:not(.is-placement-pending)')]
    .map((existingCard) => ({
      x: Number(existingCard.dataset.worldX),
      y: Number(existingCard.dataset.worldY),
      radius: (Number.parseFloat(existingCard.style.width) || existingCard.offsetWidth) / 2,
    }))
    .filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y));

  const randomOpenPosition = (copySize) => {
    // Try random points around the source, expanding outward when a point is occupied.
    for (let attempt = 0; attempt < 1200; attempt += 1) {
      const angle = Math.random() * Math.PI * 2;
      const radius = radiusMin + Math.random() * (radiusMax - radiusMin)
        + Math.floor(attempt / 30) * (copySize + 120);
      const point = {
        x: originX + Math.cos(angle) * radius,
        y: originY + Math.sin(angle) * radius,
      };
      if (occupiedPoints.every((occupied) => Math.hypot(occupied.x - point.x, occupied.y - point.y)
        >= copySize / 2 + occupied.radius + 32)) {
        occupiedPoints.push({ ...point, radius: copySize / 2 });
        return point;
      }
    }
    const farthestOccupied = Math.max(0, ...occupiedPoints.map((occupied) => Math.hypot(occupied.x - originX, occupied.y - originY) + occupied.radius));
    const angle = Math.random() * Math.PI * 2;
    const radius = farthestOccupied + copySize / 2 + 48;
    const point = {
      x: originX + Math.cos(angle) * radius,
      y: originY + Math.sin(angle) * radius,
    };
    occupiedPoints.push({ ...point, radius: copySize / 2 });
    return point;
  };

  for (let index = 0; index < 10; index += 1) {
    const size = Math.round(145 + Math.random() * 130);
    const position = randomOpenPosition(size);
    const copyRecord = {
      id: createIdentityId(),
      duplicateOf: sourceId,
      imageRef: identityRecord.imageRef || sourceId,
      format: 'dna-veins-full-artboard-v2',
      name,
      savedAt,
      size,
      isYours: sourceIsYours,
      placementPending: false,
      worldX: position.x,
      worldY: position.y,
    };
    Object.defineProperty(copyRecord, 'image', {
      value: image,
      writable: true,
      configurable: true,
      enumerable: false,
    });
    const copy = makeCard({
      name,
      image,
      savedAt,
      size,
      yours: sourceIsYours,
      identityRecord: copyRecord,
    });
    copy.classList.add('identity-copy-arriving');
    copy.style.setProperty('--copy-from-x', `${originX - copyRecord.worldX}px`);
    copy.style.setProperty('--copy-from-y', `${originY - copyRecord.worldY}px`);
    copy.addEventListener('animationend', () => copy.classList.remove('identity-copy-arriving'), { once: true });
    galleryWorld.append(copy);
    positionCard(copy, copyRecord.worldX, copyRecord.worldY);
    savedIdentities.push(copyRecord);
  }
  localStorage.setItem('reselfSavedGalleryIdentities', JSON.stringify(savedIdentities));
  renderGalleryConnections();
  fitGalleryToCards();
}

// Build the visible card and attach its single-click preview and double-click copy actions.
function makeCard({ name, image, savedAt, size, yours = false, identityRecord = null }) {
  const card = document.createElement('article');
  card.className = `identity-card${yours ? ' is-yours' : ''}`;
  const floatDirection = Math.random() * Math.PI * 2;
  card.style.setProperty('--float-x', `${Math.cos(floatDirection) * (4 + Math.random() * 7)}px`);
  card.style.setProperty('--float-y', `${Math.sin(floatDirection) * (6 + Math.random() * 8)}px`);
  card.style.setProperty('--float-duration', `${5.5 + Math.random() * 5}s`);
  card.style.setProperty('--float-delay', `${-Math.random() * 8}s`);
  const cardColor = identityCardColors[Math.floor(Math.random() * identityCardColors.length)];
  card.style.setProperty('--identity-card-color', cardColor);
  if (Number.isFinite(size)) card.style.width = `${size}px`;
  const openButton = document.createElement('button');
  openButton.className = 'identity-card-open';
  openButton.type = 'button';
  openButton.setAttribute('aria-label', `Preview ${name}'s identity`);
  const artwork = document.createElement('img');
  artwork.className = 'identity-artwork';
  artwork.src = image;
  artwork.alt = `${name}'s generative identity artwork`;
  const title = document.createElement('p');
  title.className = 'identity-card-name';
  title.textContent = name;
  const timestamp = document.createElement('time');
  timestamp.className = 'identity-card-time';
  timestamp.textContent = `Generated ${formatIdentityTimestamp(savedAt)}`;
  const parsedTimestamp = savedAt ? new Date(savedAt) : null;
  if (parsedTimestamp && !Number.isNaN(parsedTimestamp.getTime())) {
    timestamp.dateTime = parsedTimestamp.toISOString();
  }
  openButton.append(artwork, title, timestamp);
  let previewTimer = null;
  const openPreview = () => {
    // Fill and open the enlarged preview dialog for this identity.
    previewTimer = null;
    identityPreviewName.textContent = name;
    identityPreviewTime.textContent = `Generated ${formatIdentityTimestamp(savedAt)}`;
    identityPreviewArtwork.src = image;
    identityPreviewArtwork.alt = `${name}'s generative identity artwork, enlarged preview`;
    if (!identityPreview.open) identityPreview.showModal();
  };
  openButton.addEventListener('click', (event) => {
    if (card.classList.contains('is-placement-pending')) return;
    window.clearTimeout(previewTimer);
    if (event.detail > 1) return;
    previewTimer = window.setTimeout(openPreview, 350);
  });
  openButton.addEventListener('dblclick', (event) => {
    if (card.classList.contains('is-placement-pending')) return;
    event.preventDefault();
    window.clearTimeout(previewTimer);
    duplicateIdentityIntoCanvas({ sourceCard: card, identityRecord, name, image, savedAt });
    previewTimer = window.setTimeout(openPreview, 1_000);
  });
  card.append(openButton);
  return card;
}

// Metadata is held in localStorage; image data is loaded from IndexedDB below.
let savedIdentities = [];
let hasOlderCroppedSave = false;

// Restore identities, migrate older saves, place cards, and set up save-placement mode.
async function initializeGalleryIdentities() {
  let identities = [];
  try {
    const storedIdentities = JSON.parse(localStorage.getItem('reselfSavedGalleryIdentities') || '[]');
    identities = Array.isArray(storedIdentities) ? storedIdentities : [];
  } catch {}
  try {
    const sharedIdentities = await window.ReselfSharedGallery.listIdentities();
    const identitiesById = new Map(identities.map((identity) => [identity.id, identity]));
    sharedIdentities.forEach((identity) => identitiesById.set(identity.id, identity));
    identities = [...identitiesById.values()];
  } catch (error) {
    console.error('Could not load the shared gallery:', error);
  }
  hasOlderCroppedSave = identities.some((identity) => identity?.format === 'dna-veins-transparent-v1' && identity.image);

  let imageById = new Map(identities
    .filter((identity) => identity?.id && identity.image)
    .map((identity) => [identity.id, identity.image]));
  try {
    const indexedImages = await window.ReselfIdentityStorage.getAllImages();
    indexedImages.forEach((record) => {
      if (record?.id && typeof record.image === 'string') imageById.set(record.id, record.image);
    });
  } catch (error) {
    console.error('Could not read gallery artwork storage:', error);
  }

  let migratedLegacyImages = false;
  let legacyMigrationFailed = false;
  savedIdentities = identities
    .filter((identity) => identity?.format === 'dna-veins-full-artboard-v2' && (identity.image || identity.imageRef))
    .map((identity) => {
      if (!identity.id) identity.id = createIdentityId();
      return identity;
    });

  for (const identity of savedIdentities) {
    const inlineImage = typeof identity.image === 'string' ? identity.image : null;
    const imageRef = identity.imageRef || identity.id;
    let image = inlineImage || imageById.get(imageRef);
    if (inlineImage) {
      try {
        await window.ReselfIdentityStorage.putImage(imageRef, inlineImage);
        identity.imageRef = imageRef;
        migratedLegacyImages = true;
        imageById.set(imageRef, inlineImage);
      } catch (error) {
        legacyMigrationFailed = true;
        console.error('Could not migrate gallery artwork:', error);
      }
    }
    image = image || imageById.get(identity.imageRef || imageRef);
    if (image) {
      Object.defineProperty(identity, 'image', {
        value: image,
        writable: true,
        configurable: true,
        enumerable: false,
      });
    }
  }
  savedIdentities = savedIdentities.filter((identity) => Boolean(identity.image));

  if (savedIdentities.length) {
  let shouldPersistPositions = migratedLegacyImages;
  savedIdentities.forEach((identity, index) => {
    if (!identity?.image) return;
    const isPending = identity.placementPending === true && index === savedIdentities.length - 1;
    if (!identity.id) {
      identity.id = createIdentityId();
      shouldPersistPositions = true;
    }
    const spread = index * 2.399963229728653;
    const radius = Math.min(galleryRoot.clientWidth, galleryRoot.clientHeight) * .3
      * Math.sqrt(index / Math.max(1, savedIdentities.length - 1));
    let position;
    if (Number.isFinite(identity.worldX) && Number.isFinite(identity.worldY)) {
      position = { x: identity.worldX, y: identity.worldY };
    } else if (!isPending && Number.isFinite(identity.x) && Number.isFinite(identity.y)) {
      // Convert positions saved by the previous bounded-canvas version.
      position = {
        x: (identity.x - .5) * galleryRoot.clientWidth,
        y: (identity.y - .5) * galleryRoot.clientHeight,
      };
      identity.worldX = position.x;
      identity.worldY = position.y;
      delete identity.x;
      delete identity.y;
      shouldPersistPositions = true;
    } else {
      position = { x: Math.cos(spread) * radius, y: Math.sin(spread) * radius };
      if (!isPending) {
        identity.worldX = position.x;
        identity.worldY = position.y;
        shouldPersistPositions = true;
      }
    }
    if (isPending) {
      pendingIdentity = identity;
    } else {
      shouldPersistPositions = true;
    }
    const card = makeCard({
      name: identity.name || `Visitor ${String(index + 1).padStart(3, '0')}`,
      image: identity.image,
      savedAt: identity.savedAt || identity.generatedAt,
      size: identity.size,
      yours: identity.isYours === true || index === savedIdentities.length - 1,
      identityRecord: identity,
    });
    if (isPending) {
      pendingCard = card;
      card.classList.add('is-placement-pending');
    }
    galleryWorld.append(card);
    positionCard(card, isPending ? -galleryCamera.x / galleryCamera.zoom : position.x,
      isPending ? -galleryCamera.y / galleryCamera.zoom : position.y);
  });
  if (shouldPersistPositions && !legacyMigrationFailed) {
    try {
      localStorage.setItem('reselfSavedGalleryIdentities', JSON.stringify(savedIdentities));
    } catch (error) {
      console.error('Could not save gallery positions:', error);
    }
  }
  if (!hasStoredGalleryCamera || !galleryCardsAreInView()) fitGalleryToCards();
  renderGalleryConnections();

  if (pendingCard && pendingIdentity) {
    galleryRoot.classList.add('is-place-mode');
    pendingHint = document.createElement('p');
    pendingHint.className = 'identity-placement-hint';
    pendingHint.textContent = 'Move your identity, then click anywhere to place it';
    galleryRoot.append(pendingHint);
    const centerPoint = worldPointFromClient(
      galleryRoot.getBoundingClientRect().left + galleryRoot.clientWidth / 2,
      galleryRoot.getBoundingClientRect().top + galleryRoot.clientHeight / 2,
    );
    positionCard(pendingCard, centerPoint.x, centerPoint.y);
    galleryRoot.addEventListener('click', (event) => {
      // Place a newly saved card on the first click and persist its world position.
      if (!pendingIdentity.placementPending) return;
      const position = worldPointFromClient(event.clientX, event.clientY);
      pendingIdentity.worldX = position.x;
      pendingIdentity.worldY = position.y;
      pendingIdentity.placementPending = false;
      positionCard(pendingCard, position.x, position.y);
      localStorage.setItem('reselfSavedGalleryIdentities', JSON.stringify(savedIdentities));
      pendingCard.classList.remove('is-placement-pending');
      pendingCard.classList.add('was-just-placed');
      galleryRoot.classList.remove('is-place-mode');
      pendingHint?.remove();
      renderGalleryConnections();
      window.setTimeout(() => pendingCard?.classList.remove('was-just-placed'), 650);
      event.preventDefault();
      event.stopPropagation();
    }, true);
  }
} else {
  const empty = document.createElement('p');
  empty.className = 'gallery-empty';
  if (hasOlderCroppedSave) {
    empty.append('Your previous save used the cropped image format. Save your identity again to create the full uncropped artwork. ');
    const saveAgainLink = document.createElement('a');
    saveAgainLink.href = 'mainpage.html';
    saveAgainLink.textContent = 'Return to your identity';
    empty.append(saveAgainLink);
  } else {
    empty.textContent = 'No identities saved yet. Yours can be the first.';
  }
  galleryRoot.append(empty);
}
}

initializeGalleryIdentities().catch((error) => {
  console.error('Could not load the identity gallery:', error);
  const empty = document.createElement('p');
  empty.className = 'gallery-empty';
  empty.textContent = 'Your saved identities could not be loaded. Refresh the page to try again.';
  galleryRoot.append(empty);
});

// Paint the moving footer text and request another frame for its continuous scroll.
function animateGalleryMarquee(time = 0) {
  const ctx = galleryMarqueeContext;
  const width = galleryMarqueeCanvas.width;
  const height = galleryMarqueeCanvas.height;
  const text = 'IN HERE, WE CAN CHANGE YOUR IDENTITY BASED ON THE ITEMS YOU CHOOSE.   '.repeat(4);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#7600ed';
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(8, 0, width - 16, height);
  ctx.clip();
  ctx.font = '18px brittisans, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  const unitWidth = ctx.measureText(text).width;
  const shift = ((time / 1000) * 72) % unitWidth;
  for (let x = 8 - unitWidth + shift; x < width; x += unitWidth) {
    ctx.fillText(text, x, height / 2);
  }
  ctx.restore();
  requestAnimationFrame(animateGalleryMarquee);
}

requestAnimationFrame(animateGalleryMarquee);
