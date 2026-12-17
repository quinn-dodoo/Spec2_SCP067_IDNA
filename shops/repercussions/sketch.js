/*
  CONSUMPTION CLOCK / FRONT FACE ONLY
  Original supplied goods sit in the twelve hour positions.
*/

const products = [
  { asset: 'shorts.png', price: 1080000 },
  { asset: 'dress.png', price: 1200000 },
  { asset: 'glasses.png', price: 50000 },
  { asset: 'bag.png', price: 2800000 },
  { asset: 'hello-kitty-blue.png', price: 230000 },
  { asset: 'hello-kitty-pink.png', price: 230000 },
  { asset: 'shoes.png', price: 400000 },
];

const gearAssets = [
  'Asset 41.svg', 'Asset 42.svg', 'Asset 43.svg', 'Asset 44.svg',
  'Asset 45.svg', 'Asset 46.svg', 'Asset 47.svg', 'Asset 48.svg',
  'Asset 49.svg', 'Asset 50.svg', 'Asset 51.svg', 'Asset 52.svg',
  'Asset 53.svg', 'Asset 54.svg', 'Asset 55.svg',
];

const CLOCK_HOURS = 12;
const HAND_PAUSE_MS = 3000;
const MINUTE_PERIOD_SECONDS = 24;
const MANUAL_WARNING_THRESHOLD = 15;
const MANUAL_CHAOS_THRESHOLD = 20;
const CONSUMPTION_WARNING_MESSAGE = "You’re buying quite a lot at once. Do you really need all of these items?";
const CONSUMPTION_ALERT_MESSAGE = "Some of the things in your cart may not be necessary. Would you like to reconsider and remove a few items?";
const RECEPTION_MESSAGE = "Oh, I don’t sell things nonstop, you know. Shopping like that isn’t good for anyone. My items won’t restock for a few more hours… unless you can manipulate time.";
const ARTWORK_WAIT_MESSAGE = "Ugh, I have to wait a few more hours before I can buy anything. If only I could turn the minute hand and make time go faster…";
const ARTWORK_DRAG_MESSAGE = "Whoa, I love this! Now I can buy as much as I want!";
// Keep the overload state visibly fast, but slow enough to read as rotation
// instead of turning into frame-to-frame jitter.
const CHAOS_SPEED_MULTIPLIER = 18;
const CHAOS_GEAR_MULTIPLIER = 1.5;
const CHAOS_EXTRA_GEAR_COUNT = 18;
const BASE_GEAR_COUNT = 9;
const MAX_GEAR_COUNT = 32;
const selectionMarkerColours = [
  '#ffffff',
  '#abe60f',
  '#ffdc00',
  '#6000ff',
  '#ffdc00',
];
const gearColours = ['#ffdc00', '#002cff', '#6000ff', '#ff00c8', '#ffffff'];
const gearStyles = ['ringCross', 'squareCross', 'soft', 'toothed'];
let clockRadius = 300;
let commonSansFont;
let styleguideBackground;
let hourHandElement;
let minuteHandElement;
let handPivotElement;
let gearImages = [];
let clockGoods = [];
let numericSlots = [];
let flyingGoods = [];
let cartCount = 0;
let manualPurchaseCount = 0;
let purchasedGoods = [];
let extraGearSeeds = [];
let baseGearSeeds = [];
let draggingHand = null;
let draggingGear = null;
let gearRotation = 0;
let lastGearDrive = null;
let viewMode = 'split';
let speedMultiplier = 1;
let chaosMode = false;
let chaosGearSeeds = [];
let chaosWobbleSeeds = [];
let lastHourSlot = null;
let hourAdvanceSteps = 0;
let minuteDragLastPointerAngle = null;
let minuteDragAccumulated = 0;
let minuteDragStartHourRotation = 0;
let clockStopped = false;
let frozenRotations = { hour: 0, minute: 0 };
let frozenChaosProducts = [];
let consumptionAlertShown = false;
let consumptionWarningShown = false;
let consumptionAlertTimer = null;
let receptionChatTimer = null;
let receptionReplyTimer = null;
let receptionSequenceTimer = null;
let artworkBlueChatTimer = null;
let artworkBlueChatAdvanced = false;
let artworkMinutePointerStart = null;
let cartDragState = null;
let receptionWindowDragState = null;
const MINUTE_TURNS_PER_HOUR = 3;
const manualRotations = {
  hour: null,
  minute: null,
};
const resumeAt = {
  hour: 0,
  minute: 0,
};
const rotationOffsets = {
  hour: 0,
  minute: 0,
};

function preload() {
  commonSansFont = loadFont('assets/Commonsans-Regular.ttf');
  styleguideBackground = loadImage('assets/pack/Asset 39.svg');
  products.forEach((product) => {
    product.image = loadImage('goods/' + product.asset);
  });
  gearImages = gearAssets.map((asset) => loadImage('assets/pack/' + asset));
}

function setup() {
  const canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent('canvas-holder');
  pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
  setupStreetReturnLinks();

  hourHandElement = new Image();
  minuteHandElement = new Image();
  handPivotElement = new Image();
  hourHandElement.src = 'hands/hour-hand.svg';
  minuteHandElement.src = 'hands/minute-hand.svg';
  handPivotElement.src = 'hands/hand-pivot.svg';
  canvas.elt.style.cursor = 'grab';
  canvas.elt.addEventListener('pointerdown', (event) => {
    const center = getClockCenter();
    const dx = event.clientX - center.x;
    const dy = event.clientY - center.y;
    const distance = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const onMinuteHand = viewMode !== 'back'
      && distance > clockRadius * 0.12
      && distance < clockRadius * 0.86
      && angularDistance(angle, getHandRotations().minute) < 0.28;
    artworkMinutePointerStart = onMinuteHand
      ? { pointerId: event.pointerId, x: event.clientX, y: event.clientY }
      : null;
  });
  canvas.elt.addEventListener('pointermove', (event) => {
    if (!artworkMinutePointerStart || artworkMinutePointerStart.pointerId !== event.pointerId) return;
    if (Math.hypot(event.clientX - artworkMinutePointerStart.x, event.clientY - artworkMinutePointerStart.y) < 8) return;
    if (!chaosMode && !artworkBlueChatAdvanced) {
      artworkBlueChatAdvanced = true;
      showArtworkBlueChatMessage(ARTWORK_DRAG_MESSAGE);
    }
    artworkMinutePointerStart = null;
  });
  const clearArtworkMinutePointer = () => { artworkMinutePointerStart = null; };
  canvas.elt.addEventListener('pointerup', clearArtworkMinutePointer);
  canvas.elt.addEventListener('pointercancel', clearArtworkMinutePointer);

  products.forEach((product) => {
    product.bounds = getImageBounds(product.image);
  });
  randomizeClockFace();
  randomizeBaseGears();

  document.querySelectorAll('#view-controls [data-view]').forEach((button) => {
    button.addEventListener('click', () => setViewMode(button.dataset.view));
  });
  document.querySelector('#cycle-view')?.addEventListener('click', () => {
    const modes = ['front', 'back', 'split'];
    const nextMode = modes[(modes.indexOf(viewMode) + 1) % modes.length];
    setViewMode(nextMode);
  });
  document.querySelector('[data-recep-enter]')?.addEventListener('click', showArtwork);
  document.querySelector('[data-recep-info]')?.addEventListener('click', openInfoPanel);
  document.querySelector('#recep-screen')?.append(document.querySelector('#info-panel'));
  setupReceptionWindowDragging();
  document.querySelector('[data-back]')?.addEventListener('click', showReception);
  document.querySelector('[data-cart]')?.addEventListener('click', openCartDrawer);
  document.querySelector('[data-info]')?.addEventListener('click', openInfoPanel);
  document.querySelector('[data-info-close]')?.addEventListener('click', closeInfoPanel);
  document.querySelector('[data-cart-close]')?.addEventListener('click', closeCartDrawer);
  document.querySelector('[data-cart-checkout]')?.addEventListener('click', handleCartCheckout);
  document.querySelector('[data-cart-drop]')?.addEventListener('click', dropAllCartItems);
  document.querySelector('#cart-items')?.addEventListener('click', handleCartItemAction);
  setupCartDragging();
  setupInfoDragging();
  setViewMode(viewMode);
  updateStopButton();
  updateCartCount();
  updateCartDrawer();
  startReceptionEntrance();
}

function setupStreetReturnLinks() {
  const params = new URLSearchParams(location.search);
  const street = new URL('../../landing/index.html', location.href);
  const x = Number(params.get('streetX'));
  const camera = Number(params.get('streetCamera'));
  if (params.has('streetX') && Number.isFinite(x)) {
    street.hash = new URLSearchParams({
      x: String(Math.max(65, Math.min(5986, x))),
      camera: String(Math.max(0, Math.min(4131, Number.isFinite(camera) ? camera : 0))),
    }).toString();
  }
  document.querySelectorAll('[data-back-to-street]').forEach((link) => {
    link.href = street.href;
  });
}

function startReceptionEntrance() {
  const receptionist = document.querySelector('.recep-receptionist');
  if (!receptionist) return;
  let finished = false;
  const finishEntrance = () => {
    if (finished) return;
    finished = true;
    receptionist.classList.add('has-arrived');
    receptionist.classList.remove('is-arrived');
    startReceptionMessage();
  };
  receptionist.addEventListener('animationend', (event) => {
    if (event.animationName === 'receptionist-slide-in') finishEntrance();
  }, { once: true });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    receptionist.classList.add('is-arrived');
  }));
  setTimeout(finishEntrance, 4200);
}

function startReceptionMessage() {
  const message = document.querySelector('#recep-chat-message');
  if (!message) return;
  clearInterval(receptionChatTimer);
  clearInterval(receptionReplyTimer);
  clearTimeout(receptionSequenceTimer);
  document.querySelector('#recep-chat').hidden = false;
  document.querySelector('#recep-reply').hidden = true;
  const invitation = document.querySelector('#recep-invitation');
  invitation.hidden = true;
  invitation.style.left = '';
  invitation.style.top = '';
  invitation.style.transform = '';
  message.textContent = '';
  let characterIndex = 0;
  receptionChatTimer = setInterval(() => {
    characterIndex += 1;
    message.textContent = RECEPTION_MESSAGE.slice(0, characterIndex);
    if (characterIndex >= RECEPTION_MESSAGE.length) {
      clearInterval(receptionChatTimer);
      receptionChatTimer = null;
      receptionSequenceTimer = setTimeout(showReceptionReply, 550);
    }
  }, 28);
}

function showReceptionReply() {
  const reply = document.querySelector('#recep-reply');
  const message = document.querySelector('#recep-reply-message');
  if (!reply || !message) return;
  reply.hidden = false;
  message.textContent = '';
  const replyText = 'Well, maybe…';
  let characterIndex = 0;
  receptionReplyTimer = setInterval(() => {
    characterIndex += 1;
    message.textContent = replyText.slice(0, characterIndex);
    if (characterIndex >= replyText.length) {
      clearInterval(receptionReplyTimer);
      receptionReplyTimer = null;
      receptionSequenceTimer = setTimeout(() => {
        document.querySelector('#recep-invitation').hidden = false;
      }, 700);
    }
  }, 80);
}

function showArtwork() {
  clearInterval(receptionChatTimer);
  clearInterval(receptionReplyTimer);
  clearTimeout(receptionSequenceTimer);
  receptionChatTimer = null;
  receptionReplyTimer = null;
  receptionSequenceTimer = null;
  const reception = document.querySelector('#recep-screen');
  const artwork = document.querySelector('#artwork-screen');
  closeInfoPanel();
  artwork?.append(document.querySelector('#info-panel'));
  if (reception) reception.hidden = true;
  if (artwork) artwork.hidden = false;
  artworkBlueChatAdvanced = false;
  artworkMinutePointerStart = null;
  showArtworkBlueChatMessage(ARTWORK_WAIT_MESSAGE);
}

function showArtworkBlueChatMessage(text) {
  if (chaosMode) return;
  const chat = document.querySelector('#artwork-blue-chat');
  const message = document.querySelector('#artwork-blue-chat-message');
  if (!chat || !message) return;
  clearInterval(artworkBlueChatTimer);
  chat.hidden = false;
  message.textContent = '';
  let characterIndex = 0;
  artworkBlueChatTimer = setInterval(() => {
    characterIndex += 1;
    message.textContent = text.slice(0, characterIndex);
    if (characterIndex >= text.length) {
      clearInterval(artworkBlueChatTimer);
      artworkBlueChatTimer = null;
    }
  }, 28);
}

function hideArtworkBlueChat() {
  clearInterval(artworkBlueChatTimer);
  artworkBlueChatTimer = null;
  const chat = document.querySelector('#artwork-blue-chat');
  if (chat) chat.hidden = true;
}

function setupReceptionWindowDragging() {
  const panel = document.querySelector('#recep-invitation');
  const handle = panel?.querySelector('[data-recep-drag-handle]');
  if (!panel || !handle) return;

  handle.addEventListener('pointerdown', (event) => {
    const bounds = panel.getBoundingClientRect();
    receptionWindowDragState = {
      pointerId: event.pointerId,
      offsetX: event.clientX - bounds.left,
      offsetY: event.clientY - bounds.top,
    };
    panel.style.left = `${bounds.left}px`;
    panel.style.top = `${bounds.top}px`;
    panel.style.transform = 'none';
    handle.setPointerCapture(event.pointerId);
  });

  handle.addEventListener('pointermove', (event) => {
    if (receptionWindowDragState?.pointerId !== event.pointerId) return;
    const maxLeft = Math.max(0, window.innerWidth - panel.offsetWidth);
    const maxTop = Math.max(0, window.innerHeight - panel.offsetHeight);
    panel.style.left = `${Math.max(0, Math.min(maxLeft, event.clientX - receptionWindowDragState.offsetX))}px`;
    panel.style.top = `${Math.max(0, Math.min(maxTop, event.clientY - receptionWindowDragState.offsetY))}px`;
  });

  const stopDragging = (event) => {
    if (receptionWindowDragState?.pointerId === event.pointerId) receptionWindowDragState = null;
  };
  handle.addEventListener('pointerup', stopDragging);
  handle.addEventListener('pointercancel', stopDragging);
}

function showReception() {
  const reception = document.querySelector('#recep-screen');
  const artwork = document.querySelector('#artwork-screen');
  closeCartDrawer();
  closeInfoPanel();
  hideArtworkBlueChat();
  artworkMinutePointerStart = null;
  if (artwork) artwork.hidden = true;
  if (reception) reception.hidden = false;
  reception?.append(document.querySelector('#info-panel'));
  startReceptionMessage();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function draw() {
  drawStyleguideBackground();

  const layout = getClockLayout();
  clockRadius = layout.radius;
  const rotations = getHandRotations();
  checkHourSelection(rotations.hour, draggingHand === 'minute' || manualRotations.minute !== null);
  const currentGearRotation = updateGearRotation(rotations);

  if (viewMode !== 'back') {
    drawFrontClock(layout.front.x, layout.front.y, clockRadius, rotations);
  }
  if (viewMode !== 'front') {
    drawBackClock(layout.back.x, layout.back.y, clockRadius, currentGearRotation);
  }

  drawFlyingGoods();
}

function drawStyleguideBackground() {
  if (styleguideBackground) {
    image(styleguideBackground, 0, 0, width, height);
    return;
  }
  const gradient = drawingContext.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#ffdc00');
  gradient.addColorStop(0.42, '#fff3a8');
  gradient.addColorStop(1, '#ffffff');
  drawingContext.save();
  drawingContext.fillStyle = gradient;
  drawingContext.fillRect(0, 0, width, height);
  drawingContext.restore();
}

function getCartTarget() {
  const cartButton = document.querySelector('[data-cart]');
  if (cartButton) {
    const bounds = cartButton.getBoundingClientRect();
    return {
      x: bounds.left + bounds.width * 0.5,
      y: bounds.top + bounds.height * 0.5,
    };
  }

  return {
    x: width - 48,
    y: 48,
  };
}

function updateCartCount() {
  const count = document.querySelector('#cart-count');
  if (count) count.textContent = String(cartCount);
}

function productLabel(product) {
  return product.asset
    .replace(/\.(png|jpg|jpeg)$/i, '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function updateCartDrawer() {
  const list = document.querySelector('#cart-items');
  const total = document.querySelector('#cart-total');
  if (!list || !total) return;

  const grouped = new Map();
  purchasedGoods.forEach((product) => {
    grouped.set(product.asset, (grouped.get(product.asset) || 0) + 1);
  });
  list.innerHTML = grouped.size
    ? Array.from(grouped.entries())
      .map(([asset, quantity]) => {
        const product = products.find((item) => item.asset === asset);
        const image = product?.asset ? `goods/${product.asset}` : '';
        const price = product?.price || 0;
        return `<li class="cart-item-row" data-asset="${asset}">
          <img src="${image}" alt="">
          <div class="cart-item-details">
            <strong>${productLabel(product || { asset })}</strong>
            <span>${formatVnd(price)}</span>
            <div class="cart-quantity" aria-label="Quantity for ${productLabel(product || { asset })}">
              <button type="button" data-cart-action="decrease" aria-label="Decrease quantity">−</button>
              <span>${quantity}</span>
              <button type="button" data-cart-action="increase" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button type="button" class="cart-remove" data-cart-action="remove">Remove</button>
        </li>`;
      })
      .join('')
    : '';
  total.textContent = String(cartCount);
  const subtotal = Array.from(grouped.entries()).reduce((sum, [asset, quantity]) => {
    const product = products.find((item) => item.asset === asset);
    return sum + (product?.price || 0) * quantity;
  }, 0);
  const subtotalElement = document.querySelector('#cart-subtotal');
  const totalElement = document.querySelector('#cart-final-total');
  if (subtotalElement) subtotalElement.textContent = formatVnd(subtotal);
  if (totalElement) totalElement.textContent = formatVnd(subtotal);
  const emptyNote = document.querySelector('.cart-empty-note');
  if (emptyNote) emptyNote.hidden = grouped.size > 0;
}

function formatVnd(value) {
  return `${Math.round(value).toLocaleString('vi-VN')}`;
}

function handleCartItemAction(event) {
  const button = event.target.closest('[data-cart-action]');
  const row = event.target.closest('[data-asset]');
  if (!button || !row) return;
  const asset = row.dataset.asset;
  const action = button.dataset.cartAction;
  if (action === 'remove') {
    purchasedGoods = purchasedGoods.filter((product) => product.asset !== asset);
  } else if (action === 'increase') {
    const product = products.find((item) => item.asset === asset);
    if (product) purchasedGoods.push(product);
  } else if (action === 'decrease') {
    const index = purchasedGoods.findIndex((product) => product.asset === asset);
    if (index >= 0) purchasedGoods.splice(index, 1);
  }
  cartCount = purchasedGoods.length;
  updateCartCount();
  updateCartDrawer();
}

function handleCartCheckout() {
  // Checkout remains a demo interaction; no status message is shown.
}

function dropAllCartItems() {
  resetProjectState();
}

function openCartDrawer() {
  updateCartDrawer();
  const drawer = document.querySelector('#cart-drawer');
  if (drawer) drawer.hidden = false;
}

function closeCartDrawer() {
  const drawer = document.querySelector('#cart-drawer');
  if (drawer) drawer.hidden = true;
}

function openInfoPanel() {
  const panel = document.querySelector('#info-panel');
  if (panel) panel.hidden = false;
}

function closeInfoPanel() {
  const panel = document.querySelector('#info-panel');
  if (panel) panel.hidden = true;
}

function setupInfoDragging() {
  const panel = document.querySelector('#info-panel');
  const handle = panel?.querySelector('[data-info-drag-handle]');
  if (!panel || !handle) return;

  handle.addEventListener('pointerdown', (event) => {
    if (event.target.closest('[data-info-close]')) return;
    const bounds = panel.getBoundingClientRect();
    cartDragState = {
      pointerId: event.pointerId,
      offsetX: event.clientX - bounds.left,
      offsetY: event.clientY - bounds.top,
    };
    handle.setPointerCapture?.(event.pointerId);
  });

  handle.addEventListener('pointermove', (event) => {
    if (!cartDragState || cartDragState.pointerId !== event.pointerId) return;
    const maxLeft = Math.max(0, window.innerWidth - panel.offsetWidth);
    const maxTop = Math.max(0, window.innerHeight - panel.offsetHeight);
    panel.style.left = `${constrain(event.clientX - cartDragState.offsetX, 0, maxLeft)}px`;
    panel.style.top = `${constrain(event.clientY - cartDragState.offsetY, 0, maxTop)}px`;
    panel.style.right = 'auto';
  });

  const stopDragging = (event) => {
    if (cartDragState?.pointerId === event.pointerId) cartDragState = null;
  };
  handle.addEventListener('pointerup', stopDragging);
  handle.addEventListener('pointercancel', stopDragging);
}

function setupCartDragging() {
  const drawer = document.querySelector('#cart-drawer');
  const handle = drawer?.querySelector('[data-cart-drag-handle]');
  if (!drawer || !handle) return;

  handle.addEventListener('pointerdown', (event) => {
    if (event.target.closest('[data-cart-close]')) return;
    const bounds = drawer.getBoundingClientRect();
    cartDragState = {
      pointerId: event.pointerId,
      offsetX: event.clientX - bounds.left,
      offsetY: event.clientY - bounds.top,
    };
    handle.setPointerCapture?.(event.pointerId);
  });

  handle.addEventListener('pointermove', (event) => {
    if (!cartDragState || cartDragState.pointerId !== event.pointerId) return;
    const maxLeft = Math.max(0, window.innerWidth - drawer.offsetWidth);
    const maxTop = Math.max(0, window.innerHeight - drawer.offsetHeight);
    const left = constrain(event.clientX - cartDragState.offsetX, 0, maxLeft);
    const top = constrain(event.clientY - cartDragState.offsetY, 0, maxTop);
    drawer.style.left = `${left}px`;
    drawer.style.top = `${top}px`;
    drawer.style.right = 'auto';
  });

  const stopDragging = (event) => {
    if (cartDragState?.pointerId === event.pointerId) cartDragState = null;
  };
  handle.addEventListener('pointerup', stopDragging);
  handle.addEventListener('pointercancel', stopDragging);
}

function drawFlyingGoods() {
  const now = millis();
  flyingGoods = flyingGoods.filter((item) => {
    const progress = min(1, (now - item.startedAt) / item.duration);
    const eased = 1 - (1 - progress) ** 3;
    const x = lerp(item.start.x, item.target.x, eased);
    const y = lerp(item.start.y, item.target.y, eased);
    const size = item.size * (1 - eased * 0.45);
    drawProduct(x, y, size, item.product);
    return progress < 1;
  });
}

function getClockLayout() {
  const margin = Math.min(72, Math.max(24, width * 0.037));
  const gutter = Math.min(24, Math.max(12, width * 0.0125));
  const column = (width - 2 * margin - 11 * gutter) / 12;
  const columnSpan = (count) => count * column + (count - 1) * gutter;
  const halfCenter = margin + columnSpan(6) / 2;
  const singleRadius = min(columnSpan(8) / 2, width * 0.30, height * 0.30);
  if (viewMode === 'front') {
    return {
      radius: singleRadius,
      front: { x: width * 0.5, y: height * 0.5 },
      back: { x: width * 0.5, y: height * 0.5 },
    };
  }

  if (viewMode === 'back') {
    return {
      radius: singleRadius,
      front: { x: width * 0.5, y: height * 0.5 },
      back: { x: width * 0.5, y: height * 0.5 },
    };
  }

  const radius = min(columnSpan(5) / 2, height * 0.30);
  return {
    radius,
    front: { x: halfCenter, y: height * 0.5 },
    back: { x: width - halfCenter, y: height * 0.5 },
  };
}

function setViewMode(nextMode) {
  if (!['front', 'back', 'split'].includes(nextMode)) return;
  viewMode = nextMode;

  document.querySelectorAll('#view-controls [data-view]').forEach((button) => {
    const isActive = button.dataset.view === viewMode;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

function resetProjectState() {
  randomizeClockFace();
  randomizeBaseGears();
  flyingGoods = [];
  cartCount = 0;
  manualPurchaseCount = 0;
  purchasedGoods = [];
  updateCartCount();
  updateCartDrawer();
  extraGearSeeds = [];
  chaosGearSeeds = [];
  chaosWobbleSeeds = [];
  chaosMode = false;
  draggingHand = null;
  draggingGear = null;
  speedMultiplier = 1;
  gearRotation = 0;
  lastGearDrive = null;
  lastHourSlot = null;
  hourAdvanceSteps = 0;
  minuteDragLastPointerAngle = null;
  minuteDragAccumulated = 0;
  minuteDragStartHourRotation = 0;
  clockStopped = false;
  frozenRotations = { hour: 0, minute: 0 };
  frozenChaosProducts = [];
  closeCartDrawer();
  hideConsumptionAlert();
  consumptionAlertShown = false;
  consumptionWarningShown = false;
  updateStopButton();

  ['hour', 'minute'].forEach((hand) => {
    manualRotations[hand] = null;
    resumeAt[hand] = 0;
    rotationOffsets[hand] = 0;
  });
}

function toggleClockStopped() {
  if (!clockStopped) {
    frozenRotations = getHandRotations();
    frozenChaosProducts = products.map((_, index) => getChaosProduct(index));
    clockStopped = true;
  } else {
    const elapsedSeconds = millis() / 1000;
    ['hour', 'minute'].forEach((hand) => {
      const automaticBase = chaosMode
        ? getChaosAutomaticRotation(hand, elapsedSeconds)
        : getAutomaticRotation(hand, elapsedSeconds);
      rotationOffsets[hand] += frozenRotations[hand] - automaticBase;
    });
    clockStopped = false;
  }
  updateStopButton();
}

function showConsumptionAlert(alertMessage = CONSUMPTION_ALERT_MESSAGE, force = false) {
  if (consumptionAlertShown && !force) return;
  const alert = document.querySelector('#consumption-alert');
  const message = document.querySelector('#consumption-alert-message');
  if (!alert || !message) return;

  consumptionAlertShown = true;
  alert.hidden = false;
  message.textContent = '';
  let characterIndex = 0;
  clearInterval(consumptionAlertTimer);
  consumptionAlertTimer = setInterval(() => {
    message.textContent = alertMessage.slice(0, characterIndex);
    characterIndex += 1;
    if (characterIndex > alertMessage.length) {
      clearInterval(consumptionAlertTimer);
      consumptionAlertTimer = null;
    }
  }, 28);
}

function hideConsumptionAlert() {
  const alert = document.querySelector('#consumption-alert');
  if (alert) alert.hidden = true;
  clearInterval(consumptionAlertTimer);
  consumptionAlertTimer = null;
}

function updateStopButton() {
  const button = document.querySelector('#view-controls [data-stop]');
  if (!button) return;
  const label = button.querySelector('span');
  if (label) label.textContent = clockStopped ? 'RUN' : 'STOP';
  button.classList.toggle('is-stopped', clockStopped);
  button.setAttribute('aria-pressed', String(clockStopped));
}

function drawFrontClock(cx, cy, r, rotations) {
  drawClockFaceGradient(cx, cy, r, '#ff00c8', '#ffffff');
  drawClockFrame(cx, cy, r, '#ffffff');

  drawSelectionMarkers(cx, cy, r, rotations.hour);

  for (let i = 0; i < CLOCK_HOURS; i++) {
    const angle = -Math.PI / 2 + i * TWO_PI / CLOCK_HOURS;
    const position = productPosition(cx, cy, r, angle);
    const wobble = getChaosWobble(i);
    if (isNumericSlot(i)) {
      drawClockNumber(position.x, position.y, r, i, wobble);
    } else {
      const product = clockGoods[i];
      const goodsMotion = getChaosGoodsMotion(i, r);
      drawProduct(
        position.x + goodsMotion.x,
        position.y + goodsMotion.y,
        r * 0.18,
        product,
        goodsMotion.rotation,
      );
    }
  }

  drawHands(cx, cy, r, rotations.hour, rotations.minute);
}

function getChaosWobble(index) {
  if (!chaosMode) return 0;
  const wobble = chaosWobbleSeeds[index];
  if (!wobble) return 0;
  const step = floor(frameCount / wobble.holdFrames);
  const direction = sin(step * wobble.frequency + wobble.phase) >= 0 ? 1 : -1;
  return direction * wobble.amplitude;
}

function getChaosGoodsMotion(index, r) {
  if (!chaosMode) return { x: 0, y: 0, rotation: 0 };
  const wobble = chaosWobbleSeeds[index];
  if (!wobble) return { x: 0, y: 0, rotation: 0 };
  const step = floor(frameCount / wobble.holdFrames);
  const shakeAmount = r * randomSeededAmount(index);
  const xDirection = sin(step * wobble.frequency + wobble.phase + 1.4) >= 0 ? 1 : -1;
  const yDirection = cos(step * wobble.frequency * 1.25 + wobble.phase) >= 0 ? 1 : -1;
  const rotationDirection = sin(step * wobble.frequency + wobble.phase + 2.2) >= 0 ? 1 : -1;
  const spinRotation = wobble.canSpin
    ? frameCount * wobble.spinSpeed * wobble.spinDirection
    : 0;
  return {
    x: xDirection * shakeAmount,
    y: yDirection * shakeAmount * 0.75,
    rotation: (wobble.canRotate ? rotationDirection * wobble.rotationAmount : 0) + spinRotation,
  };
}

function randomSeededAmount(index) {
  return 0.004 + (index % 4) * 0.002;
}

function randomizeClockFace() {
  numericSlots = shuffleArray(Array.from({ length: CLOCK_HOURS }, (_, index) => index))
    .slice(0, 4)
    .sort((first, second) => first - second);
  clockGoods = Array.from({ length: CLOCK_HOURS }, (_, index) => products[index % products.length]);
}

function isNumericSlot(index) {
  return numericSlots.includes(index);
}

function drawClockNumber(x, y, r, index, rotation = 0) {
  push();
  noStroke();
  fill('#6000ff');
  textFont(commonSansFont);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(r * 0.14);
  translate(x, y);
  rotate(rotation);
  text(index === 0 ? '12' : String(index), 0, 0);
  pop();
}

function getChaosProduct(index) {
  if (clockStopped && frozenChaosProducts[index]) return frozenChaosProducts[index];
  const changeRate = 0.45 + (index % 6) * 0.17;
  const changeStep = Math.floor((millis() / 1000) * changeRate);
  return products[(index + changeStep) % products.length];
}

function drawBackClock(cx, cy, r, currentGearRotation) {
  drawClockFaceGradient(cx, cy, r, '#abe60f', '#ffffff');

  drawClockFrame(cx, cy, r, '#ffffff');
  drawGearSystem(cx, cy, r, currentGearRotation);
}

function updateGearRotation(rotations) {
  const drive = rotations.minute + rotations.hour * 0.35;
  if (lastGearDrive === null) {
    lastGearDrive = drive;
    return gearRotation;
  }

  let delta = drive - lastGearDrive;
  if (delta > Math.PI) delta -= TWO_PI;
  if (delta < -Math.PI) delta += TWO_PI;
  gearRotation += delta * 1.5 * (chaosMode ? CHAOS_GEAR_MULTIPLIER : 1);
  lastGearDrive = drive;
  return gearRotation;
}

function drawGearSystem(cx, cy, r, systemRotation) {
  baseGearSeeds.forEach((gear) => {
    drawFittedGear(
      cx + gear.x * r,
      cy + gear.y * r,
      r,
      gear.size * r,
      systemRotation * gear.direction,
      gear.assetIndex,
    );
  });

  extraGearSeeds.forEach((gear) => {
    drawFittedGear(
      cx + cos(gear.angle) * gear.distance * r,
      cy + sin(gear.angle) * gear.distance * r,
      r,
      gear.size * r,
      systemRotation * gear.direction,
      gear.assetIndex,
    );
  });

  chaosGearSeeds.forEach((gear) => {
    drawFittedGear(
      cx + cos(gear.angle) * gear.distance * r,
      cy + sin(gear.angle) * gear.distance * r,
      r,
      gear.size * r,
      systemRotation * gear.direction,
      gear.assetIndex,
    );
  });
}

function drawFittedGear(cx, cy, r, size, rotation, assetIndex) {
  drawGearAsset(cx, cy, size, rotation, assetIndex);
}

function randomizeBaseGears() {
  const positions = [
    [-0.58, -0.50], [-0.16, -0.58], [0.33, -0.47],
    [-0.52, -0.08], [-0.04, -0.16], [0.55, 0.02],
    [-0.48, 0.42], [0.04, 0.50], [0.49, 0.42],
  ];

  baseGearSeeds = positions.map(([x, y], index) => ({
    x,
    y,
    size: random(0.18, 0.22),
    direction: index % 2 === 0 ? 1 : -1,
    assetIndex: floor(random(gearAssets.length)),
  }));
}

function drawGearAsset(cx, cy, size, rotation, assetIndex) {
  const gearImage = gearImages[assetIndex % gearImages.length];
  if (!gearImage || !gearImage.width) return;

  push();
  imageMode(CENTER);
  translate(cx, cy);
  rotate(rotation);
  image(gearImage, 0, 0, size * 2.15, size * 2.15);
  pop();
}

function drawGearByStyle(cx, cy, outerRadius, teeth, rotation, hexColour, style) {
  if (style === 'ringCross') {
    drawRingCrossGear(cx, cy, outerRadius, rotation, hexColour);
    return;
  }
  if (style === 'squareCross') {
    drawSquareCrossGear(cx, cy, outerRadius, rotation, hexColour);
    return;
  }
  if (style === 'soft') {
    drawSoftGear(cx, cy, outerRadius, teeth, rotation, hexColour);
    return;
  }
  if (style === 'angular') {
    drawAngularGear(cx, cy, outerRadius, teeth, rotation, hexColour);
    return;
  }
  drawToothedGear(cx, cy, outerRadius, teeth, rotation, hexColour);
}

function drawRingCrossGear(cx, cy, outerRadius, rotation, hexColour) {
  push();
  translate(cx, cy);
  rotate(rotation);
  noStroke();
  fill(hexColour);
  circle(0, 0, outerRadius * 1.45);
  for (let i = 0; i < 8; i++) {
    push();
    rotate(i * TWO_PI / 8);
    rectMode(CENTER);
    rect(0, -outerRadius * 0.73, outerRadius * 0.2, outerRadius * 0.55);
    pop();
  }
  fill('#ffffff');
  circle(0, 0, outerRadius * 0.42);
  pop();
}

function drawSquareCrossGear(cx, cy, outerRadius, rotation, hexColour) {
  push();
  translate(cx, cy);
  rotate(rotation);
  noStroke();
  fill(hexColour);
  for (let i = 0; i < 8; i++) {
    push();
    rotate(i * TWO_PI / 8);
    rectMode(CENTER);
    rect(0, -outerRadius * 0.62, outerRadius * 0.32, outerRadius * 0.88);
    pop();
  }
  circle(0, 0, outerRadius * 1.25);
  fill('#ffffff');
  circle(0, 0, outerRadius * 0.48);
  pop();
}

function drawSoftGear(cx, cy, outerRadius, teeth, rotation, hexColour) {
  push();
  noStroke();
  fill(hexColour);
  beginShape();
  for (let i = 0; i < teeth * 4; i++) {
    const angle = rotation + i * TWO_PI / (teeth * 4);
    const wave = 0.9 + 0.1 * Math.cos(i * TWO_PI / 4);
    vertex(cx + cos(angle) * outerRadius * wave, cy + sin(angle) * outerRadius * wave);
  }
  endShape(CLOSE);
  fill('#ffffff');
  circle(cx, cy, outerRadius * 0.5);
  pop();
}

function drawAngularGear(cx, cy, outerRadius, teeth, rotation, hexColour) {
  const points = teeth * 2;
  push();
  noStroke();
  fill(hexColour);
  beginShape();
  for (let i = 0; i < points; i++) {
    const angle = rotation + i * TWO_PI / points;
    const radius = i % 2 === 0 ? outerRadius : outerRadius * (0.62 + (i % 3) * 0.06);
    vertex(cx + cos(angle) * radius, cy + sin(angle) * radius);
  }
  endShape(CLOSE);
  fill('#ffffff');
  circle(cx, cy, outerRadius * 0.48);
  pop();
}

function drawToothedGear(cx, cy, outerRadius, teeth, rotation, hexColour) {
  const innerRadius = outerRadius * 0.78;
  const points = teeth * 4;

  push();
  noStroke();
  fill(hexColour);
  beginShape();
  for (let i = 0; i < points; i++) {
    const angle = rotation + i * TWO_PI / points;
    const radius = i % 4 < 2 ? outerRadius : innerRadius;
    vertex(cx + cos(angle) * radius, cy + sin(angle) * radius);
  }
  endShape(CLOSE);

  fill('#ffffff');
  circle(cx, cy, outerRadius * 0.48);
  fill(hexColour);
  circle(cx, cy, outerRadius * 0.18);
  pop();
}

function drawCentreColour(cx, cy, r, hexColour) {
  push();
  noStroke();
  fill(hexColour);
  circle(cx, cy, r * 2.02);
  pop();
}

function drawClockFaceGradient(cx, cy, r, centreColour, edgeColour) {
  const gradient = drawingContext.createRadialGradient(cx, cy, 0, cx, cy, r * 1.02);
  gradient.addColorStop(0, centreColour);
  gradient.addColorStop(0.55, centreColour);
  gradient.addColorStop(1, edgeColour);
  drawingContext.save();
  drawingContext.fillStyle = gradient;
  drawingContext.beginPath();
  drawingContext.arc(cx, cy, r * 1.01, 0, TWO_PI);
  drawingContext.fill();
  drawingContext.restore();
}

function drawClockFrame(cx, cy, r, hexColour) {
  push();
  translate(cx, cy);
  noFill();
  const frameColour = color(hexColour);
  frameColour.setAlpha(105);
  stroke(frameColour);
  strokeWeight(1.2);
  circle(0, 0, r * 2.02);
  pop();
}

function productPosition(cx, cy, r, angle) {
  const goodsRadius = r * 0.82;
  return {
    x: cx + cos(angle) * goodsRadius,
    y: cy + sin(angle) * goodsRadius,
  };
}

function drawProduct(x, y, size, product, rotation = 0) {
  if (!product || !product.image || !product.bounds) return;

  const maxW = size * 1.9;
  const maxH = size * 1.36;
  const scale = min(maxW / product.bounds.w, maxH / product.bounds.h);

  push();
  imageMode(CENTER);
  translate(x, y);
  rotate(rotation);
  image(
    product.image,
    0,
    0,
    product.bounds.w * scale,
    product.bounds.h * scale,
    product.bounds.x,
    product.bounds.y,
    product.bounds.w,
    product.bounds.h,
  );
  pop();
}

function getHandRotations() {
  if (clockStopped) return frozenRotations;

  const elapsedSeconds = millis() / 1000;
  const currentTime = millis();

  ['hour', 'minute'].forEach((hand) => {
    if (manualRotations[hand] !== null && resumeAt[hand] > 0 && currentTime >= resumeAt[hand]) {
      const automaticBase = chaosMode
        ? getChaosAutomaticRotation(hand, elapsedSeconds)
        : getAutomaticRotation(hand, elapsedSeconds);
      rotationOffsets[hand] = manualRotations[hand] - automaticBase;
      manualRotations[hand] = null;
      resumeAt[hand] = 0;
    }
  });

  if (chaosMode) {
    return {
      hour: manualRotations.hour ?? getChaosAutomaticRotation('hour', elapsedSeconds),
      minute: manualRotations.minute ?? getChaosAutomaticRotation('minute', elapsedSeconds),
    };
  }

  const hourBase = manualRotations.hour ?? getAutomaticRotation('hour', elapsedSeconds);
  const minuteBase = manualRotations.minute ?? getAutomaticRotation('minute', elapsedSeconds);
  return {
    hour: hourBase,
    minute: minuteBase,
  };
}

function getAutomaticRotation(hand, elapsedSeconds) {
  const baseSpeed = hand === 'hour'
    ? TWO_PI / (MINUTE_PERIOD_SECONDS * 12)
    : TWO_PI / MINUTE_PERIOD_SECONDS;
  const hourOffset = hand === 'hour'
    ? hourAdvanceSteps * TWO_PI / CLOCK_HOURS
    : 0;
  return elapsedSeconds * baseSpeed * speedMultiplier + rotationOffsets[hand] + hourOffset;
}

function getChaosAutomaticRotation(hand, elapsedSeconds) {
  // Chaos stays fast but mechanically steady: no oscillating offset, so both
  // hands keep a readable clockwise sweep instead of appearing to stutter.
  const baseSpeed = hand === 'hour'
    ? TWO_PI / (MINUTE_PERIOD_SECONDS * 3)
    : TWO_PI / MINUTE_PERIOD_SECONDS;
  const hourOffset = hand === 'hour'
    ? hourAdvanceSteps * TWO_PI / CLOCK_HOURS
    : 0;
  return elapsedSeconds * baseSpeed * speedMultiplier + rotationOffsets[hand] + hourOffset;
}

function getClockCenter() {
  const layout = getClockLayout();
  return {
    x: layout.front.x,
    y: layout.front.y,
  };
}

function angularDistance(first, second) {
  let difference = (first - second + Math.PI) % TWO_PI;
  if (difference < 0) difference += TWO_PI;
  return Math.abs(difference - Math.PI);
}

function handAtPointer() {
  if (viewMode === 'back' || clockStopped) return null;

  const center = getClockCenter();
  const dx = mouseX - center.x;
  const dy = mouseY - center.y;
  const distance = Math.hypot(dx, dy);
  const pointerAngle = Math.atan2(dy, dx);
  const rotations = getHandRotations();
  const candidates = [{
    name: 'minute',
    angle: rotations.minute,
    length: clockRadius * 0.78,
  }];

  return candidates
    .filter((hand) => (
      distance > clockRadius * 0.12
      && distance < hand.length + clockRadius * 0.08
      && angularDistance(pointerAngle, hand.angle) < 0.28
    ))
    .sort((first, second) => (
      angularDistance(pointerAngle, first.angle) - angularDistance(pointerAngle, second.angle)
    ))[0]?.name || null;
}

function updateDraggedHand() {
  if (!draggingHand) return;

  const center = getClockCenter();
  const pointerAngle = Math.atan2(mouseY - center.y, mouseX - center.x);
  if (draggingHand === 'minute' && minuteDragLastPointerAngle !== null) {
    let delta = pointerAngle - minuteDragLastPointerAngle;
    if (delta > Math.PI) delta -= TWO_PI;
    if (delta < -Math.PI) delta += TWO_PI;
    minuteDragAccumulated += delta;

  }
  if (draggingHand === 'minute') minuteDragLastPointerAngle = pointerAngle;

  const baseAngle = 0;
  let rotation = pointerAngle - baseAngle;
  if (rotation < 0) rotation += TWO_PI;
  manualRotations[draggingHand] = rotation;

  // Three manual turns of the minute hand advance the hour hand by one hour.
  // The hour hand follows continuously while the minute hand is being dragged,
  // instead of waiting for a full turn and then jumping.
  if (draggingHand === 'minute') {
    manualRotations.hour = minuteDragStartHourRotation
      + minuteDragAccumulated / MINUTE_TURNS_PER_HOUR;
  }
}

function checkHourSelection(hourRotation, wasManual) {
  const hourSlot = angleToHourIndex(-HALF_PI + hourRotation);
  if (lastHourSlot === null) {
    lastHourSlot = hourSlot;
    return;
  }
  if (hourSlot === lastHourSlot) return;

  lastHourSlot = hourSlot;
  if (isNumericSlot(hourSlot)) return;
  triggerGoodSelectionAtIndex(hourSlot, wasManual);
}

function triggerGoodSelectionAtIndex(selectedIndex, wasManual = false) {
  const selectedProduct = clockGoods[selectedIndex];
  if (!selectedProduct) return;

  const center = getClockCenter();
  const selectedAngle = -HALF_PI + selectedIndex * TWO_PI / CLOCK_HOURS;
  const selectedPosition = productPosition(center.x, center.y, clockRadius, selectedAngle);
  flyingGoods.push({
    product: selectedProduct,
    start: selectedPosition,
    target: getCartTarget(),
    startedAt: millis(),
    duration: 720,
    size: clockRadius * 0.18,
  });

  cartCount += 1;
  purchasedGoods.push(selectedProduct);
  updateCartCount();
  updateCartDrawer();
  if (wasManual && BASE_GEAR_COUNT + extraGearSeeds.length + chaosGearSeeds.length < MAX_GEAR_COUNT) {
    extraGearSeeds.push(createExtraGearSeed(cartCount - 1));
  }
  if (wasManual) manualPurchaseCount += 1;
  if (wasManual && manualPurchaseCount >= MANUAL_WARNING_THRESHOLD && !consumptionWarningShown) {
    consumptionWarningShown = true;
    showConsumptionAlert(CONSUMPTION_WARNING_MESSAGE);
  }
  if (manualPurchaseCount >= MANUAL_CHAOS_THRESHOLD && !chaosMode) {
    enterChaosMode();
    showConsumptionAlert(CONSUMPTION_ALERT_MESSAGE, true);
  }
  clockGoods[selectedIndex] = null;
  if (!clockGoods.some((product, index) => !isNumericSlot(index) && product)) {
    resetClockFaceForNextRound();
  }
}

function resetClockFaceForNextRound() {
  randomizeClockFace();
  hourAdvanceSteps = 0;
  lastHourSlot = null;
  manualRotations.hour = null;
  resumeAt.hour = 0;
  rotationOffsets.hour = 0;
}

function enterChaosMode() {
  chaosMode = true;
  hideArtworkBlueChat();
  speedMultiplier = CHAOS_SPEED_MULTIPLIER;
  chaosWobbleSeeds = Array.from({ length: CLOCK_HOURS }, () => ({
    amplitude: random(0.045, 0.14),
    frequency: random(0.75, 1.65),
    phase: random(TWO_PI),
    holdFrames: floor(random(3, 8)),
    canRotate: random() > 0.45,
    rotationAmount: random(0.06, 0.18),
    canSpin: random() > 0.72,
    spinSpeed: random(0.12, 0.22),
    spinDirection: random() > 0.5 ? 1 : -1,
  }));
  manualRotations.hour = null;
  manualRotations.minute = null;
  resumeAt.hour = 0;
  resumeAt.minute = 0;
  const availableChaosGears = Math.max(
    0,
    MAX_GEAR_COUNT - BASE_GEAR_COUNT - extraGearSeeds.length,
  );
  chaosGearSeeds = Array.from(
    { length: Math.min(CHAOS_EXTRA_GEAR_COUNT, availableChaosGears) },
    (_, index) => createChaosGearSeed(index),
  );
}

function resetClockGoods(removedAsset) {
  const availableProducts = products.filter((product) => product.asset !== removedAsset);
  const source = availableProducts.length ? availableProducts : products;
  const nextGoods = clockGoods.slice();
  const goodSlots = Array.from({ length: CLOCK_HOURS }, (_, index) => index)
    .filter((index) => !isNumericSlot(index));
  const shuffledGoods = shuffleArray(goodSlots.map((_, index) => (
    source[(index + cartCount) % source.length]
  )));
  goodSlots.forEach((slot, index) => {
    nextGoods[slot] = shuffledGoods[index];
  });
  clockGoods = nextGoods;
}

function shuffleArray(items) {
  const shuffled = items.slice();
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = floor(random(index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function createExtraGearSeed(index) {
  return {
    angle: index * TWO_PI / 12 + random(-0.08, 0.08),
    distance: random(0.38, 0.72),
    size: random(0.16, 0.19),
    assetIndex: (index + 9) % gearAssets.length,
    style: gearStyles[index % gearStyles.length],
    colour: gearColours[floor(random(gearColours.length))],
    direction: index % 2 === 0 ? 1 : -1,
  };
}

function createChaosGearSeed(index) {
  return {
    angle: random(TWO_PI),
    distance: random(0.16, 0.78),
    size: random(0.16, 0.20),
    assetIndex: (index + BASE_GEAR_COUNT + extraGearSeeds.length) % gearAssets.length,
    style: gearStyles[floor(random(gearStyles.length))],
    colour: gearColours[floor(random(gearColours.length))],
    direction: index % 2 === 0 ? 1 : -1,
  };
}

function mousePressed() {
  draggingHand = handAtPointer();
  if (!draggingHand) {
    draggingGear = viewMode !== 'front' ? gearAtPointer() : null;
    if (!draggingGear) return true;
    const canvas = document.querySelector('canvas');
    if (canvas) canvas.style.cursor = 'grabbing';
    moveDraggedGear();
    return false;
  }

  resumeAt[draggingHand] = 0;
  minuteDragLastPointerAngle = draggingHand === 'minute'
    ? Math.atan2(mouseY - getClockCenter().y, mouseX - getClockCenter().x)
    : null;
  minuteDragAccumulated = 0;
  minuteDragStartHourRotation = draggingHand === 'minute'
    ? getHandRotations().hour
    : 0;
  updateDraggedHand();
  const canvas = document.querySelector('canvas');
  if (canvas) canvas.style.cursor = 'grabbing';
  return false;
}

function mouseDragged() {
  if (draggingGear) {
    moveDraggedGear();
    return false;
  }
  if (!draggingHand) return true;
  updateDraggedHand();
  if (draggingHand === 'minute' && !chaosMode && !artworkBlueChatAdvanced) {
    artworkBlueChatAdvanced = true;
    showArtworkBlueChatMessage(ARTWORK_DRAG_MESSAGE);
  }
  return false;
}

function mouseReleased() {
  if (draggingHand) {
    const releasedHand = draggingHand;
    const resumeTime = millis() + HAND_PAUSE_MS;
    resumeAt[releasedHand] = resumeTime;
    if (releasedHand === 'minute') resumeAt.hour = resumeTime;
  }
  draggingHand = null;
  draggingGear = null;
  minuteDragLastPointerAngle = null;
  minuteDragAccumulated = 0;
  minuteDragStartHourRotation = 0;
  const canvas = document.querySelector('canvas');
  if (canvas) canvas.style.cursor = 'grab';
  return false;
}

function gearAtPointer() {
  const center = getClockLayout().back;
  const normalizedX = (mouseX - center.x) / clockRadius;
  const normalizedY = (mouseY - center.y) / clockRadius;
  const candidates = [
    ...baseGearSeeds.map((gear) => ({ gear, type: 'base' })),
    ...extraGearSeeds.map((gear) => ({ gear, type: 'extra' })),
    ...chaosGearSeeds.map((gear) => ({ gear, type: 'chaos' })),
  ];

  for (let index = candidates.length - 1; index >= 0; index -= 1) {
    const candidate = candidates[index];
    const gear = candidate.gear;
    const gearX = candidate.type === 'base'
      ? gear.x
      : cos(gear.angle) * gear.distance;
    const gearY = candidate.type === 'base'
      ? gear.y
      : sin(gear.angle) * gear.distance;
    const hitRadius = max(0.08, gear.size * 1.2);
    if (dist(normalizedX, normalizedY, gearX, gearY) <= hitRadius) {
      return candidate;
    }
  }
  return null;
}

function moveDraggedGear() {
  if (!draggingGear) return;
  const center = getClockLayout().back;
  const normalizedX = (mouseX - center.x) / clockRadius;
  const normalizedY = (mouseY - center.y) / clockRadius;
  const distance = min(0.76, max(0.12, Math.hypot(normalizedX, normalizedY)));
  const angle = Math.atan2(normalizedY, normalizedX);
  const gear = draggingGear.gear;

  if (draggingGear.type === 'base') {
    const baseDistance = min(0.76, Math.hypot(normalizedX, normalizedY));
    const baseScale = baseDistance > 0 ? baseDistance / Math.hypot(normalizedX, normalizedY) : 0;
    gear.x = normalizedX * baseScale;
    gear.y = normalizedY * baseScale;
  } else {
    gear.angle = angle;
    gear.distance = distance;
  }
}

function touchStarted() {
  return mousePressed();
}

function touchMoved() {
  return mouseDragged();
}

function touchEnded() {
  return mouseReleased();
}

function angleToHourIndex(angle) {
  const hourStep = TWO_PI / CLOCK_HOURS;
  const rawIndex = Math.round((angle + HALF_PI) / hourStep);
  return ((rawIndex % CLOCK_HOURS) + CLOCK_HOURS) % CLOCK_HOURS;
}

function drawSelectionMarkers(cx, cy, r, hourRotation) {
  const hourIndex = angleToHourIndex(-HALF_PI + hourRotation);
  if (isNumericSlot(hourIndex)) return;
  const selected = [{ index: hourIndex, marker: hourIndex }];
  const markerSize = r * 0.28;

  selected.forEach((selection) => {
    const angle = -HALF_PI + selection.index * TWO_PI / CLOCK_HOURS;
    const position = productPosition(cx, cy, r, angle);
    const colour = selectionMarkerColours[selection.marker % selectionMarkerColours.length];
    drawSelectionMarker(position.x, position.y, markerSize, colour);
  });
}

function drawSelectionMarker(cx, cy, size, hexColour) {
  const spikeCount = 18;
  const outerRadius = size * 0.5;
  const innerRadius = size * 0.32;

  push();
  noStroke();
  fill(hexColour);
  beginShape();
  for (let i = 0; i < spikeCount * 2; i++) {
    const angle = -HALF_PI + i * TWO_PI / (spikeCount * 2);
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    vertex(cx + cos(angle) * radius, cy + sin(angle) * radius);
  }
  endShape(CLOSE);
  pop();
}

function drawHands(cx, cy, r, hourRotation, minuteRotation) {
  const hourHeight = r * 0.62;
  const hourWidth = hourHeight * (83.61 / 345.95);
  const minuteWidth = r * 0.78;
  const minuteHeight = minuteWidth * (75.91 / 356.8);
  const pivotSize = r * 0.11;

  push();
  imageMode(CORNER);

  // The SVG assets start at 12 o'clock (hour) and 3 o'clock (minute).
  // Rotate each one around the clock centre like real clock hands.
  if (hourHandElement && hourHandElement.complete) {
    drawingContext.save();
    drawingContext.translate(cx, cy);
    drawingContext.rotate(hourRotation);
    drawingContext.drawImage(hourHandElement, -hourWidth / 2, -hourHeight, hourWidth, hourHeight);
    drawingContext.restore();
  }
  if (minuteHandElement && minuteHandElement.complete) {
    drawingContext.save();
    drawingContext.translate(cx, cy);
    drawingContext.rotate(minuteRotation);
    drawingContext.drawImage(minuteHandElement, 0, -minuteHeight / 2, minuteWidth, minuteHeight);
    drawingContext.restore();
  }

  // Cover the two hand bases first, then place the supplied pivot on top.
  // This keeps the centre clean while using only the style-guide pink.
  noStroke();
  fill('#ff00c8');
  circle(cx, cy, pivotSize * 0.78);
  if (handPivotElement && handPivotElement.complete) {
    drawingContext.drawImage(handPivotElement, cx - pivotSize / 2, cy - pivotSize / 2, pivotSize, pivotSize);
  }
  pop();
}

function getImageBounds(img) {
  if (!img || !img.width || !img.height) return null;

  img.loadPixels();
  let minX = img.width;
  let minY = img.height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      const alpha = img.pixels[(y * img.width + x) * 4 + 3];
      if (alpha > 12) {
        minX = min(minX, x);
        minY = min(minY, y);
        maxX = max(maxX, x);
        maxY = max(maxY, y);
      }
    }
  }

  if (maxX < 0) {
    return { x: 0, y: 0, w: img.width, h: img.height };
  }

  const padding = 3;
  const x = max(0, minX - padding);
  const y = max(0, minY - padding);
  const right = min(img.width - 1, maxX + padding);
  const bottom = min(img.height - 1, maxY + padding);

  return {
    x,
    y,
    w: right - x + 1,
    h: bottom - y + 1,
  };
}
