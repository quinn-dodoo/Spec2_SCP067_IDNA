/* Reception experience and interactive consumption clock artwork.
 * Visual direction, assets, and interaction goals were supplied by the project author.
 * Complex math and state logic marked below were implemented primarily with AI assistance.
 * The remaining code was developed by the project author through AI-guided learning,
 * repeated editing, testing, and refinement.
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
const starAssets = ['star-green.svg', 'star-yellow.svg', 'star-white.svg'];
const chaosStarAssets = ['star-blue-chaos.svg', 'star-yellow-chaos.svg', 'star-white-chaos.svg'];

const CLOCK_HOURS = 12;
const GOODS_RADIUS_FACTOR = 0.72;
const PINK_RING_RADIUS_FACTOR = 1.01 * 349 / 373;
const GEAR_REST_MARGIN_FACTOR = 0.04;
const SECOND_PERIOD_SECONDS = 60;
const HOUR_HAND_LENGTH_FACTOR = 0.36;
const MINUTE_HAND_LENGTH_FACTOR = 0.52;
const SECOND_HAND_LENGTH_FACTOR = 0.60;
const MINUTE_PERIOD_SECONDS = 24;
const CHAOS_CART_THRESHOLD = 15;
const CONSUMPTION_ALERT_MESSAGE = "You're buying a lot of items in a short amount of time. Would you like to review your cart?";
const CHECKOUT_ALERT_MESSAGE = "Buying beyond what you truly need can affect individuals and communities in many ways. It may shape how you see yourself or contribute to pollution in the places we share, among other effects. Notice the pattern and break it. A simple first step is to review your cart.";
const RECEPTION_MESSAGE = "Oh, I don’t sell things nonstop, you know. Shopping like that isn’t good for anyone. My items won’t restock for a few more hours… unless you can manipulate time.";
const ARTWORK_WAIT_MESSAGE = "Ugh, I have to wait a few more hours before I can buy anything. If only I could turn the minute hand and make time go faster…";
const ARTWORK_DRAG_MESSAGE = "Whoa, I love this! Now I can buy as much as I want!";
// Keep the overload state visibly fast, but slow enough to read as rotation
// instead of turning into frame-to-frame jitter.
const CHAOS_SPEED_MULTIPLIER = 18;
const CHAOS_GEAR_MULTIPLIER = 1;
const CHAOS_EXTRA_GEAR_COUNT = 18;
const BASE_GEAR_COUNT = 9;
const MAX_GEAR_COUNT = 32;
const CHECKOUT_REFERENCE_VOLUME = 0.10;
const CLOCK_TICK_FRONT_VOLUME = 1;
const CLOCK_TICK_SPLIT_VOLUME = 0.5;
const CLOCK_TICK_NORMAL_TICKS_PER_SECOND = 1.25;
const CLOCK_TICK_CHAOS_TICKS_PER_SECOND = 3;
const GEAR_WINDUP_SPLIT_VOLUME = 0.07;
const GEAR_WINDUP_BACK_VOLUME = 0.36;
const GEAR_WINDUP_CHAOS_RATE = 1.5;
const GEAR_WINDUP_CHAOS_VOLUME_SCALE = 0.85;
const CART_REMOVAL_VOLUME = 0.22;
const DRAG_AUDIO_REFERENCE_ANGULAR_SPEED = 1.2;
const DRAG_AUDIO_MIN_RATE_FACTOR = 0.4;
const DRAG_AUDIO_MAX_RATE_FACTOR = 4;
const SELECTION_MARKER_COLOUR = '#ff00c8';
const gearColours = ['#ffdc00', '#002cff', '#6000ff', '#ff00c8', '#ffffff'];
const gearStyles = ['ringCross', 'squareCross', 'soft', 'toothed'];
const gearStyleDrawers = {
  ringCross: drawRingCrossGear, squareCross: drawSquareCrossGear,
  soft: drawSoftGear, angular: drawAngularGear,
};
let clockRadius = 300;
let clockNumberFont;
let styleguideBackground;
let clockFaceImage;
let chaosClockFaceImage;
let chaosBackgroundImage;
let hourHandElement;
let minuteHandElement;
let secondHandElement;
let handPivotElement;
let chaosHourHandElement;
let chaosMinuteHandElement;
let chaosSecondHandElement;
let chaosHandPivotElement;
let gearImages = [];
let starImages = [];
let chaosStarImages = [];
let clockStars = [];
let nextStarSpawnAt = 0;
let clockGoods = [];
let numericSlots = [];
let flyingGoods = [];
let cartCount = 0;
let purchasedGoods = [];
let extraGearSeeds = [];
let baseGearSeeds = [];
let draggingHand = null;
let draggingGear = null;
let gearRotation = 0;
let lastGearDrive = null;
let viewMode = 'front';
let speedMultiplier = 1;
let chaosMode = false;
let chaosGearSeeds = [];
let chaosWobbleSeeds = [];
let lastHourSlot = null;
let hourAdvanceSteps = 0;
let handDragLastPointerAngle = null;
let handDragAccumulated = 0;
let dragAudioLastEventAt = 0;
let draggedSecondAudioRateFactor = 1;
let draggedGearAudioRateFactor = 1;
let handDragStartRotations = { hour: 0, minute: 0, second: 0 };
let clockStopped = false;
let frozenRotations = { hour: 0, minute: 0 };
let secondRotationOffset = 0;
let chaosSecondOffset = 0;
let frozenSecondRotation = 0;
let frozenChaosProducts = [];
let clockEpochMillis = 0;
let consumptionAlertShown = false;
let consumptionAlertTimer = null;
let consumptionAlertDragState = null;
let receptionChatTimer = null;
let receptionReplyTimer = null;
let receptionSequenceTimer = null;
let artworkBlueChatTimer = null;
let artworkBlueChatAdvanced = false;
let artworkMinutePointerStart = null;
let cartDragState = null;
let receptionWindowDragState = null;
let shopAudioEnabled = true;
let interfaceSounds = {};
let clockTickingAudio = null;
let clockTickTimer = null;
let clockTickNextAt = 0;
let clockTickLastAt = 0;
let clockTickIntervalMs = 0;
let gearWindupAudioContext = null;
let gearWindupAudioBuffer = null;
let gearWindupAudioGain = null;
let gearWindupAudioSource = null;
let gearWindupStartRequested = false;
let gearWindupStarting = false;
let checkoutConfirmationAudio = null;
let cartRemovalAudio = null;
let receptionistVoiceElement = null;
let receptionistDialogueIsTyping = false;
let receptionistVoiceNeedsGesture = false;
const MINUTE_TURNS_PER_HOUR = 3;
const SECOND_TURNS_PER_MINUTE = 3;
const HAND_DRAG_RATIOS = {
  hour: 1,
  minute: MINUTE_TURNS_PER_HOUR,
  second: MINUTE_TURNS_PER_HOUR * SECOND_TURNS_PER_MINUTE,
};
const manualRotations = {
  hour: null,
  minute: null,
  second: null,
};
const rotationOffsets = {
  hour: 0,
  minute: 0,
};

// Assets needed by the reception and artwork screens
function preload() {
  clockNumberFont = loadFont('assets/BrittiSansTrial-Regular.otf');
  styleguideBackground = loadImage('assets/background-main.svg');
  chaosBackgroundImage = loadImage('assets/background-chaos.svg');
  clockFaceImage = loadImage('assets/clock-face.svg');
  chaosClockFaceImage = loadImage('assets/clock-face-chaos.svg');
  starImages = starAssets.map((asset) => loadImage('assets/' + asset));
  chaosStarImages = chaosStarAssets.map((asset) => loadImage('assets/' + asset));
  products.forEach((product) => {
    product.image = loadImage('goods/' + product.asset);
  });
  gearImages = gearAssets.map((asset) => loadImage('assets/pack/' + asset));
}

function setup() {
  setupStreetReturnLinks();
  const canvas = setupCanvas();
  setupArtworkFoundation(canvas);
  setupReceptionControls();
  setupAudioAndSettings();
  setupPopupControls();
  setupArtworkActions();
  setupPopupDragging();
  initializeArtworkState();
  startReceptionEntrance();
}

function setupArtworkFoundation(canvas) {
  setupHandAssets();
  setupArtworkPointerHandlers(canvas.elt);
  setupArtworkControls();
}

function setupAudioAndSettings() {
  setupInterfaceSounds();
  setupClockTickingSound();
  setupReceptionistVoice();
  setupHamburgerPopup();
}

function setupCanvas() {
  const canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent('canvas-holder');
  pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
  frameRate(30);
  canvas.elt.style.cursor = 'default';
  return canvas;
}

function setupHandAssets() {
  hourHandElement = loadHandAsset('hands/artwork-hour.svg');
  minuteHandElement = loadHandAsset('hands/artwork-minute.svg');
  secondHandElement = loadHandAsset('hands/artwork-second.svg?rev=2');
  handPivotElement = loadHandAsset('hands/artwork-pivot.svg');
  chaosHourHandElement = loadHandAsset('hands/artwork-hour-chaos.svg');
  chaosMinuteHandElement = loadHandAsset('hands/artwork-minute-chaos.svg');
  chaosSecondHandElement = loadHandAsset('hands/artwork-second-chaos.svg?rev=2');
  chaosHandPivotElement = loadHandAsset('hands/artwork-pivot-chaos.svg');
}

function loadHandAsset(source) {
  const hand = new Image();
  hand.src = source;
  return hand;
}

function setupArtworkPointerHandlers(canvas) {
  canvas.addEventListener('pointerdown', handleArtworkPointerDown);
  canvas.addEventListener('pointermove', handleArtworkPointerMove);
  canvas.addEventListener('pointerup', clearArtworkMinutePointer);
  canvas.addEventListener('pointercancel', clearArtworkMinutePointer);
  canvas.addEventListener('pointerleave', resetArtworkCursor);
}

function handleArtworkPointerDown(event) {
  const bounds = event.currentTarget.getBoundingClientRect();
  const hand = handAtPointer(event.clientX - bounds.left, event.clientY - bounds.top);
  artworkMinutePointerStart = hand === 'minute'
    ? { pointerId: event.pointerId, x: event.clientX, y: event.clientY }
    : null;
}

function handleArtworkPointerMove(event) {
  const bounds = event.currentTarget.getBoundingClientRect();
  updateCanvasCursor(event.clientX - bounds.left, event.clientY - bounds.top);
  if (!isArtworkMinuteDrag(event)) return;
  if (!chaosMode && !artworkBlueChatAdvanced) artworkBlueChatAdvanced = true;
  artworkMinutePointerStart = null;
}

function isArtworkMinuteDrag(event) {
  if (!artworkMinutePointerStart || artworkMinutePointerStart.pointerId !== event.pointerId) return false;
  const dx = event.clientX - artworkMinutePointerStart.x;
  const dy = event.clientY - artworkMinutePointerStart.y;
  return Math.hypot(dx, dy) >= 8;
}

function clearArtworkMinutePointer() {
  artworkMinutePointerStart = null;
}

function resetArtworkCursor() {
  if (draggingHand || draggingGear) return;
  const canvas = document.querySelector('canvas');
  if (canvas) canvas.style.cursor = 'default';
}

function setupArtworkControls() {
  products.forEach((product) => { product.bounds = getImageBounds(product.image); });
  randomizeClockFace();
  randomizeBaseGears();
  setupViewButtons();
}

function setupViewButtons() {
  document.querySelectorAll('#view-controls [data-view]').forEach((button) => {
    button.addEventListener('click', () => setViewMode(button.dataset.view));
  });
  document.querySelector('#cycle-view')?.addEventListener('click', cycleViewMode);
}

function cycleViewMode() {
  const modes = ['front', 'back', 'split'];
  const nextMode = modes[(modes.indexOf(viewMode) + 1) % modes.length];
  setViewMode(nextMode);
  playInterfaceSound('open');
}

function setupReceptionControls() {
  const entry = document.querySelector('[data-recep-enter]');
  entry?.addEventListener('click', startReceptionDialogue);
  entry?.addEventListener('keydown', handleReceptionEntryKeydown);
}

function handleReceptionEntryKeydown(event) {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  startReceptionDialogue();
}

function setupPopupControls() {
  document.querySelector('[data-recep-info]')?.addEventListener('click', openInfoPanel);
  document.querySelector('#recep-screen')?.append(document.querySelector('#info-panel'));
}

function setupArtworkActions() {
  bindArtworkActionButtons();
  document.querySelector('#cart-items')?.addEventListener('click', handleCartItemAction);
}

function bindArtworkActionButtons() {
  bindClick('[data-back]', showReception);
  bindClick('[data-cart]', openCartDrawer);
  bindClick('[data-info]', openInfoPanel);
  bindClick('[data-info-close]', closeInfoPanel);
  bindClick('[data-cart-close]', closeCartDrawer);
  bindClick('[data-cart-checkout]', handleCartCheckout);
  bindClick('[data-cart-drop]', dropAllCartItems);
  bindClick('[data-consumption-alert-close]', closeConsumptionAlert);
  bindClick('[data-consumption-alert-ok]', handleConsumptionAlertOk);
}

function bindClick(selector, action) {
  document.querySelector(selector)?.addEventListener('click', action);
}

function setupPopupDragging() {
  setupCartDragging();
  setupInfoDragging();
  setupConsumptionAlertDragging();
}

function initializeArtworkState() {
  setViewMode(viewMode);
  updateStopButton();
  updateCartCount();
  updateCartDrawer();
}

function setupStreetReturnLinks() {
  const params = new URLSearchParams(window.location.search);
  const landing = new URL('../../landing/index.html', window.location.href);
  const streetX = Number(params.get('streetX'));
  const streetCamera = Number(params.get('streetCamera'));
  if (params.has('streetX') && Number.isFinite(streetX)) {
    landing.hash = new URLSearchParams({
      x: String(Math.max(65, Math.min(5986, streetX))),
      camera: String(Math.max(0, Math.min(4131, Number.isFinite(streetCamera) ? streetCamera : 0))),
    }).toString();
  }
  document.querySelectorAll('[data-back-to-street]').forEach((link) => {
    link.href = landing.href;
  });
}

// Audio setup and playback controls
function setupInterfaceSounds() {
  setupUiSoundAssets();
  setupShopActionSounds();
  setupHoverSoundListener();
}

function setupUiSoundAssets() {
  interfaceSounds = {
    hover: { audio: new Audio('assets/ui-hover.wav'), volume: 0.065 },
    open: { audio: new Audio('assets/ui-open.wav'), volume: 0.076 },
    close: { audio: new Audio('assets/ui-close.wav'), volume: 0.087 },
  };
  Object.values(interfaceSounds).forEach(({ audio, volume }) => {
    audio.preload = 'auto';
    audio.volume = volume;
  });
}

function setupShopActionSounds() {
  checkoutConfirmationAudio = createAudio('assets/checkout-confirmation.wav', CHECKOUT_REFERENCE_VOLUME);
  cartRemovalAudio = createAudio('assets/trash-sound.wav', CART_REMOVAL_VOLUME);
}

function createAudio(source, volume) {
  const audio = new Audio(source);
  audio.preload = 'auto';
  audio.volume = volume;
  return audio;
}

function playAudioSafely(audio) {
  try {
    return Promise.resolve(audio.play());
  } catch (error) {
    return Promise.reject(error);
  }
}

function setupHoverSoundListener() {
  const state = { hoveredIdentity: null };
  document.addEventListener('pointermove', (event) => handleUiHoverPointer(event, state));
}

function handleUiHoverPointer(event, state) {
  if (event.pointerType !== 'mouse' || !shopAudioEnabled) {
    state.hoveredIdentity = null;
    return;
  }
  const button = event.target.closest?.('[data-ui-hover-sound]');
  if (!button) return resetHoveredUiSound(state);
  playUiHoverForButton(button, state);
}

function resetHoveredUiSound(state) {
  state.hoveredIdentity = null;
}

function playUiHoverForButton(button, state) {
  const cartAction = button.closest('#cart-drawer [data-cart-action]');
  const identity = cartAction
    ? `cart-action:${cartAction.closest('[data-asset]')?.dataset.asset}:${cartAction.dataset.cartAction}`
    : button;
  if (identity === state.hoveredIdentity) return;
  state.hoveredIdentity = identity;
  playInterfaceSound('hover', Boolean(button.closest('#cart-drawer, #consumption-alert')));
}

function playCheckoutConfirmationSound() {
  if (!shopAudioEnabled || !checkoutConfirmationAudio) return;
  checkoutConfirmationAudio.currentTime = 0;
  playAudioSafely(checkoutConfirmationAudio).catch(() => {});
}

function playCartRemovalSound() {
  if (!shopAudioEnabled || !cartRemovalAudio) return;
  cartRemovalAudio.currentTime = 0;
  playAudioSafely(cartRemovalAudio).catch(() => {});
}

function setupClockTickingSound() {
  clockTickingAudio = createAudio('assets/clock-tick.wav', CLOCK_TICK_SPLIT_VOLUME);
  setupGearWindupAudioContext();
}

function setupGearWindupAudioContext() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  gearWindupAudioContext = new Context();
  gearWindupAudioGain = gearWindupAudioContext.createGain();
  gearWindupAudioGain.gain.value = GEAR_WINDUP_SPLIT_VOLUME;
  gearWindupAudioGain.connect(gearWindupAudioContext.destination);
  loadGearWindupAudio();
}

function loadGearWindupAudio() {
  fetch('assets/gear-wind-up-seamless.wav')
    .then((response) => {
      if (!response.ok) throw new Error('Could not load gear wind-up audio');
      return response.arrayBuffer();
    })
    .then((buffer) => gearWindupAudioContext.decodeAudioData(buffer))
    .then((buffer) => { gearWindupAudioBuffer = buffer; startGearWindupAudio(); })
    .catch((error) => console.error(error));
}

// Complex logic, primarily implemented with AI assistance: schedules continuous sound and follows clock/gear state.
function syncClockTickingSound() {
  if (!clockTickingAudio) return;
  setClockTickVolume();
  if (shouldPauseClockAudio()) return pauseAllClockAudio();
  syncClockTickLoop();
  syncGearWindupAudio();
}

function setClockTickVolume() {
  clockTickingAudio.volume = viewMode === 'front'
    ? CLOCK_TICK_FRONT_VOLUME : CLOCK_TICK_SPLIT_VOLUME;
}

function shouldPauseClockAudio() {
  const screen = document.querySelector('#artwork-screen');
  return !screen || screen.hidden || !shopAudioEnabled || isCartDrawerOpen();
}

function pauseAllClockAudio() {
  stopClockTickLoop();
  clockTickingAudio.pause();
  stopGearWindupAudio();
}

function stopClockTickLoop() {
  if (clockTickTimer !== null) clearInterval(clockTickTimer);
  clockTickTimer = null;
  clockTickIntervalMs = 0;
}

function syncClockTickLoop() {
  if (viewMode === 'back') return pauseClockTickSound();
  if (clockTickTimer === null) return startClockTickLoop();
  updateClockTickSchedule();
}

function pauseClockTickSound() {
  stopClockTickLoop();
  clockTickingAudio.pause();
}

function startClockTickLoop() {
  clockTickLastAt = performance.now();
  clockTickIntervalMs = 1000 / getCurrentClockTickRate();
  clockTickNextAt = clockTickLastAt + clockTickIntervalMs;
  clockTickTimer = window.setInterval(playClockTickWhenDue, 16);
}

function playClockTickWhenDue() {
  const now = performance.now();
  if (now < clockTickNextAt) return;
  clockTickingAudio.currentTime = 0;
  playAudioSafely(clockTickingAudio).catch(() => {});
  clockTickLastAt = now;
  clockTickIntervalMs = 1000 / getCurrentClockTickRate();
  clockTickNextAt = now + clockTickIntervalMs;
}

function updateClockTickSchedule() {
  const now = performance.now();
  const progress = Math.min(0.98, Math.max(0, (now - clockTickLastAt) / clockTickIntervalMs));
  clockTickIntervalMs = 1000 / getCurrentClockTickRate();
  clockTickNextAt = now + clockTickIntervalMs * (1 - progress);
  clockTickLastAt = clockTickNextAt - clockTickIntervalMs;
}

function syncGearWindupAudio() {
  updateGearWindupVolume();
  updateGearWindupRate();
  if (viewMode === 'front') return stopGearWindupAudio();
  gearWindupStartRequested = true;
  startGearWindupAudio();
}

function updateGearWindupVolume() {
  const viewVolume = viewMode === 'back' ? GEAR_WINDUP_BACK_VOLUME : GEAR_WINDUP_SPLIT_VOLUME;
  const chaosScale = chaosMode ? GEAR_WINDUP_CHAOS_VOLUME_SCALE : 1;
  gearWindupAudioGain?.gain.setTargetAtTime(
    viewVolume * chaosScale, gearWindupAudioContext.currentTime, 0.03,
  );
}

function updateGearWindupRate() {
  const chaosRate = chaosMode ? GEAR_WINDUP_CHAOS_RATE : 1;
  gearWindupAudioSource?.playbackRate.setTargetAtTime(
    chaosRate * draggedGearAudioRateFactor, gearWindupAudioContext.currentTime, 0.03,
  );
}

function isCartDrawerOpen() {
  const drawer = document.querySelector('#cart-drawer');
  return Boolean(drawer && !drawer.hidden);
}

function stopGearWindupAudio() {
  gearWindupStartRequested = false;
  if (gearWindupAudioSource) {
    gearWindupAudioSource.onended = null;
    gearWindupAudioSource.stop();
    gearWindupAudioSource.disconnect();
    gearWindupAudioSource = null;
  }
}

function startGearWindupAudio() {
  if (!canStartGearWindupAudio()) return;
  gearWindupStarting = true;
  resumeGearAudioContext().then(createGearWindupSource).catch(resetGearWindupStart);
}

function canStartGearWindupAudio() {
  return gearWindupStartRequested && gearWindupAudioContext
    && !gearWindupAudioSource && !gearWindupStarting;
}

function resumeGearAudioContext() {
  return gearWindupAudioContext.state === 'suspended'
    ? gearWindupAudioContext.resume() : Promise.resolve();
}

function createGearWindupSource() {
  gearWindupStarting = false;
  if (!gearWindupStartRequested || !gearWindupAudioBuffer || gearWindupAudioSource) return;
  gearWindupAudioSource = buildGearWindupSource();
  gearWindupAudioSource.start();
}

function buildGearWindupSource() {
  const source = gearWindupAudioContext.createBufferSource();
  source.buffer = gearWindupAudioBuffer;
  source.loop = true;
  source.loopStart = 0;
  source.loopEnd = gearWindupAudioBuffer.duration;
  source.playbackRate.value = currentGearWindupRate();
  source.connect(gearWindupAudioGain);
  return source;
}

function currentGearWindupRate() {
  return (chaosMode ? GEAR_WINDUP_CHAOS_RATE : 1) * draggedGearAudioRateFactor;
}

function resetGearWindupStart() {
  gearWindupStarting = false;
}

function getCurrentClockTickRate() {
  const baseRate = chaosMode
    ? CLOCK_TICK_CHAOS_TICKS_PER_SECOND
    : CLOCK_TICK_NORMAL_TICKS_PER_SECOND;
  return baseRate * draggedSecondAudioRateFactor;
}

function getDragAudioRateFactor(angularSpeed) {
  const normalizedSpeed = Math.min(angularSpeed / DRAG_AUDIO_REFERENCE_ANGULAR_SPEED, 1);
  return DRAG_AUDIO_MIN_RATE_FACTOR
    + normalizedSpeed * (DRAG_AUDIO_MAX_RATE_FACTOR - DRAG_AUDIO_MIN_RATE_FACTOR);
}

function playInterfaceSound(name, allowWhileCartOpen = false) {
  if (!shopAudioEnabled || (isCartDrawerOpen() && !allowWhileCartOpen)) return;
  const sound = interfaceSounds[name];
  if (!sound) return;
  sound.audio.currentTime = 0;
  playAudioSafely(sound.audio).catch(() => {});
}

// Receptionist voice and dialogue flow
function setupReceptionistVoice() {
  receptionistVoiceElement = document.querySelector('#receptionist-voice');
  if (!receptionistVoiceElement) return;
  configureReceptionistVoice();
  bindReceptionistVoiceResume();
}

function configureReceptionistVoice() {
  receptionistVoiceElement.preload = 'auto';
  receptionistVoiceElement.loop = true;
  receptionistVoiceElement.volume = 0.15;
}

function bindReceptionistVoiceResume() {
  document.addEventListener('pointerdown', resumeVoiceFromGesture, true);
  document.addEventListener('keydown', resumeVoiceFromGesture, true);
  document.addEventListener('visibilitychange', syncVoiceWithVisibility);
}

function resumeVoiceFromGesture() {
  if (!receptionistDialogueIsTyping || !shopAudioEnabled) return;
  if (receptionistVoiceNeedsGesture || receptionistVoiceElement.paused) setReceptionistSpeaking(true);
}

function syncVoiceWithVisibility() {
  if (document.hidden) setReceptionistSpeaking(false);
  else if (receptionistDialogueIsTyping) setReceptionistSpeaking(true);
}

function setReceptionistSpeaking(isSpeaking) {
  if (!receptionistVoiceElement) return;
  if (!isSpeaking || !shopAudioEnabled) {
    receptionistVoiceElement.pause();
    receptionistVoiceElement.currentTime = 0;
    receptionistVoiceNeedsGesture = false;
    return;
  }
  if (receptionistVoiceElement.paused) {
    playAudioSafely(receptionistVoiceElement)
      .then(() => { receptionistVoiceNeedsGesture = false; })
      .catch(() => { receptionistVoiceNeedsGesture = true; });
  }
}
window.setReceptionistSpeaking = setReceptionistSpeaking;

// Settings popup and draggable popup panels
function setupHamburgerPopup() {
  const popup = document.querySelector('#hamburger-popup');
  const card = popup?.querySelector('.hamburger-popup-card');
  const toggle = popup?.querySelector('[data-sound-toggle]');
  if (!popup || !card || !toggle) return;
  const state = { enabled: true, hovered: false };
  setupHamburgerDragging(popup, card);
  bindHamburgerPopupButtons(popup, card);
  bindHamburgerSoundToggle(toggle, state);
  updateHamburgerSound(toggle, state);
}

function bindHamburgerPopupButtons(popup, card) {
  bindHamburgerOpenButtons(popup, card);
  popup.querySelectorAll('[data-hamburger-close]').forEach((button) => {
    button.addEventListener('click', () => closeHamburgerPopup(popup));
  });
  popup.querySelector('[data-landing-page]')?.addEventListener('click', resetExperienceFromMenu);
}

function bindHamburgerOpenButtons(popup, card) {
  document.querySelectorAll('[data-menu], [data-recep-menu]').forEach((button) => {
    button.addEventListener('click', () => openHamburgerPopup(popup, card));
  });
}

function openHamburgerPopup(popup, card) {
  if (popup.hidden) playInterfaceSound('open');
  resetHamburgerPosition(card);
  popup.hidden = false;
}

function resetHamburgerPosition(card) {
  card.style.position = 'relative';
  card.style.left = '';
  card.style.top = '';
  card.style.right = '';
  card.style.transform = '';
}

function closeHamburgerPopup(popup) {
  if (!popup.hidden) playInterfaceSound('close');
  popup.hidden = true;
}

function resetExperienceFromMenu() {
  closeHamburgerPopup(document.querySelector('#hamburger-popup'));
  showReception();
}

function bindHamburgerSoundToggle(toggle, state) {
  toggle.addEventListener('pointerenter', () => setHamburgerHover(toggle, state, true));
  toggle.addEventListener('pointerleave', () => setHamburgerHover(toggle, state, false));
  toggle.addEventListener('focus', () => setHamburgerHover(toggle, state, true));
  toggle.addEventListener('blur', () => setHamburgerHover(toggle, state, false));
  toggle.addEventListener('click', () => toggleHamburgerSound(toggle, state));
}

function setHamburgerHover(toggle, state, hovered) {
  state.hovered = hovered;
  updateHamburgerSound(toggle, state);
}

function toggleHamburgerSound(toggle, state) {
  state.enabled = !state.enabled;
  updateHamburgerSound(toggle, state);
}

function updateHamburgerSound(toggle, state) {
  shopAudioEnabled = state.enabled;
  updateHamburgerSoundAppearance(toggle, state);
  setMediaMuted(!state.enabled);
  syncP5AudioVolume(state.enabled);
  syncClockTickingSound();
}

function updateHamburgerSoundAppearance(toggle, state) {
  const action = state.enabled ? 'off' : 'on';
  toggle.textContent = `Sound ${action}`;
  toggle.setAttribute('aria-label', `Sound ${action}`);
  toggle.setAttribute('aria-pressed', String(state.enabled));
  const image = toggle.querySelector('.sound-toggle-image');
  if (image) image.src = `assets/sound-${action}${state.hovered ? '-hover' : ''}.svg`;
}

function setMediaMuted(muted) {
  document.querySelectorAll('audio, video').forEach((media) => { media.muted = muted; });
}

function syncP5AudioVolume(enabled) {
  if (typeof getAudioContext !== 'function' || typeof masterVolume !== 'function') return;
  masterVolume(enabled ? 1 : 0, 0.05);
}

function setupHamburgerDragging(popup, card) {
  const handle = popup.querySelector('.hamburger-popup-header');
  setupPanelDragging(card, handle, '.hamburger-popup-close', 'cart');
}

function setupPanelDragging(panel, handle, closeSelector, stateType) {
  if (!panel || !handle) return;
  handle.addEventListener('pointerdown', (event) => beginPanelDrag(event, panel, handle, closeSelector, stateType));
  handle.addEventListener('pointermove', (event) => movePanelDrag(event, panel, stateType));
  handle.addEventListener('pointerup', (event) => finishPanelDrag(event, stateType));
  handle.addEventListener('pointercancel', (event) => finishPanelDrag(event, stateType));
}

function beginPanelDrag(event, panel, handle, closeSelector, stateType) {
  if (closeSelector && event.target.closest(closeSelector)) return;
  const bounds = panel.getBoundingClientRect();
  setPanelDragState(stateType, {
    pointerId: event.pointerId,
    offsetX: event.clientX - bounds.left,
    offsetY: event.clientY - bounds.top,
  });
  positionPanelForDrag(panel, bounds);
  handle.setPointerCapture?.(event.pointerId);
}

function positionPanelForDrag(panel, bounds) {
  panel.style.position = 'fixed';
  panel.style.left = `${bounds.left}px`;
  panel.style.top = `${bounds.top}px`;
  panel.style.right = 'auto';
  panel.style.transform = 'none';
}

function movePanelDrag(event, panel, stateType) {
  const state = getPanelDragState(stateType);
  if (!state || state.pointerId !== event.pointerId) return;
  const maxLeft = Math.max(0, window.innerWidth - panel.offsetWidth);
  const maxTop = Math.max(0, window.innerHeight - panel.offsetHeight);
  const left = constrain(event.clientX - state.offsetX, 0, maxLeft);
  const top = constrain(event.clientY - state.offsetY, 0, maxTop);
  panel.style.left = `${left}px`;
  panel.style.top = `${top}px`;
  panel.style.right = 'auto';
}

function finishPanelDrag(event, stateType) {
  const state = getPanelDragState(stateType);
  if (state?.pointerId === event.pointerId) setPanelDragState(stateType, null);
}

function getPanelDragState(stateType) {
  return stateType === 'alert' ? consumptionAlertDragState : cartDragState;
}

function setPanelDragState(stateType, state) {
  if (stateType === 'alert') consumptionAlertDragState = state;
  else cartDragState = state;
}

function startReceptionEntrance() {
  const receptionist = document.querySelector('.recep-receptionist');
  if (!receptionist) return;
  const finish = () => finishReceptionEntrance(receptionist);
  receptionist.addEventListener('animationend', handleReceptionEntranceEnd(finish), { once: true });
  requestAnimationFrame(() => requestAnimationFrame(() => receptionist.classList.add('is-arrived')));
  setTimeout(finish, 4200);
}

function handleReceptionEntranceEnd(finish) {
  return (event) => {
    if (event.animationName === 'receptionist-slide-in') finish();
  };
}

function finishReceptionEntrance(receptionist) {
  if (receptionist.classList.contains('has-arrived')) return;
  receptionist.classList.add('has-arrived');
  receptionist.classList.remove('is-arrived');
  startReceptionDialogue();
}

const RECEPTION_WELCOME_MESSAGE = 'Welcome! I’ve seen you visit quite a few shops along the street and buy quite a bit. That must have cost a lot, huh?';
const RECEPTION_IMPACT_MESSAGE = 'Buying so much can affect more than how you define yourself and what’s in your wallet. It can affect a lot more. Want to find out how?';
let receptionistDialogueToken = 0;

function clearReceptionDialogue() {
  receptionistDialogueToken += 1;
  clearReceptionTimers();
  receptionistDialogueIsTyping = false;
  setReceptionistSpeaking(false);
  hideReceptionDialogue();
}

function clearReceptionTimers() {
  clearTimeout(receptionSequenceTimer);
  clearTimeout(receptionChatTimer);
  receptionSequenceTimer = null;
  receptionChatTimer = null;
}

function hideReceptionDialogue() {
  const dialogue = document.querySelector('#recep-dialogue');
  const text = document.querySelector('#recep-dialogue-text');
  const replies = document.querySelector('#recep-dialogue-replies');
  if (dialogue) dialogue.hidden = true;
  resetReceptionDialogueText(text);
  if (replies) replies.replaceChildren();
}

function resetReceptionDialogueText(text) {
  if (!text) return;
  text.removeAttribute('data-writing');
  text.setAttribute('aria-busy', 'false');
}

function typeReceptionDialogue(message, onComplete) {
  clearReceptionTimers();
  const state = prepareReceptionDialogue(message);
  if (!state) return;
  receptionistDialogueIsTyping = true;
  setReceptionistSpeaking(true);
  typeNextReceptionCharacter(state, onComplete);
}

function prepareReceptionDialogue(message) {
  const dialogue = document.querySelector('#recep-dialogue');
  const text = document.querySelector('#recep-dialogue-text');
  const replies = document.querySelector('#recep-dialogue-replies');
  if (!dialogue || !text || !replies) return null;
  dialogue.hidden = false;
  replies.replaceChildren();
  text.textContent = '';
  text.dataset.writing = '';
  text.setAttribute('aria-busy', 'true');
  return { token: ++receptionistDialogueToken, message, text, index: 0 };
}

function typeNextReceptionCharacter(state, onComplete) {
  if (state.token !== receptionistDialogueToken) return;
  if (state.index >= state.message.length) return finishReceptionDialogue(state, onComplete);
  const character = state.message[state.index++];
  state.text.textContent += character;
  scheduleReceptionCharacter(state, onComplete, character);
}

function scheduleReceptionCharacter(state, onComplete, character) {
  const pause = /[.!?…]/.test(character) ? 135 : /[,;]/.test(character) ? 75 : 0;
  receptionChatTimer = setTimeout(() => typeNextReceptionCharacter(state, onComplete), 25 + pause);
}

function finishReceptionDialogue(state, onComplete) {
  resetReceptionDialogueText(state.text);
  receptionChatTimer = null;
  receptionistDialogueIsTyping = false;
  setReceptionistSpeaking(false);
  onComplete?.();
}

// Defer hover audio activation until after insertion so a stationary pointer does not trigger it.
function addReceptionReply(label, action) {
  const replies = document.querySelector('#recep-dialogue-replies');
  if (!replies) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'recep-dialogue-reply hamburger-popup-pill';
  button.textContent = label;
  button.addEventListener('click', action);
  replies.append(button);
  requestAnimationFrame(() => {
    if (button.isConnected) button.dataset.uiHoverSound = '';
  });
}

function startReceptionDialogue() {
  const dialogue = document.querySelector('#recep-dialogue');
  if (!dialogue || document.querySelector('#recep-screen')?.hidden) return;
  typeReceptionDialogue(RECEPTION_WELCOME_MESSAGE, () => {
    const token = receptionistDialogueToken;
    receptionSequenceTimer = setTimeout(() => {
      if (token !== receptionistDialogueToken) return;
      receptionSequenceTimer = null;
      typeReceptionDialogue(RECEPTION_IMPACT_MESSAGE, () => {
        addReceptionReply('Let’s explore', enterArtworkFromReception);
      });
    }, 1000);
  });
}

function enterArtworkFromReception() {
  clearReceptionDialogue();
  showArtwork();
  requestAnimationFrame(() => openInfoPanel());
}

function showArtwork() {
  clearReceptionDialogue();
  resetReceptionTimers();
  clockEpochMillis = millis();
  const reception = document.querySelector('#recep-screen');
  const artwork = document.querySelector('#artwork-screen');
  moveInfoPanelToArtwork(artwork);
  if (reception) reception.hidden = true;
  if (artwork) artwork.hidden = false;
  setViewMode('front');
  artworkBlueChatAdvanced = false;
  artworkMinutePointerStart = null;
  syncClockTickingSound();
}

function resetReceptionTimers() {
  clearInterval(receptionChatTimer);
  clearInterval(receptionReplyTimer);
  clearTimeout(receptionSequenceTimer);
  receptionChatTimer = null;
  receptionReplyTimer = null;
  receptionSequenceTimer = null;
}

function moveInfoPanelToArtwork(artwork) {
  closeInfoPanel();
  artwork?.append(document.querySelector('#info-panel'));
}

function showReception() {
  const reception = document.querySelector('#recep-screen');
  const artwork = document.querySelector('#artwork-screen');
  resetProjectState();
  setViewMode('split');
  closeCartDrawer();
  closeInfoPanel();

  artworkMinutePointerStart = null;
  if (artwork) artwork.hidden = true;
  if (reception) reception.hidden = false;
  syncClockTickingSound();
  reception?.append(document.querySelector('#info-panel'));

}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// Main artwork frame and clock-face rendering
function draw() {
  if (document.querySelector('#artwork-screen')?.hidden) return;
  drawStyleguideBackground();
  const layout = getClockLayout();
  clockRadius = layout.radius;
  const rotations = getHandRotations();
  checkHourSelection(rotations.hour);
  drawVisibleClockFaces(layout, rotations);
  drawFlyingGoods();
}

function drawVisibleClockFaces(layout, rotations) {
  const gearRotation = updateGearRotation(rotations);
  if (viewMode !== 'back') drawFrontClock(layout.front.x, layout.front.y, clockRadius, rotations);
  if (viewMode !== 'front') drawBackClock(layout.back.x, layout.back.y, clockRadius, gearRotation);
}

function drawStyleguideBackground() {
  const backgroundImage = chaosMode ? chaosBackgroundImage : styleguideBackground;
  const backgroundTop = Math.min(width * 0.0375, height * 0.066667);
  if (backgroundImage) {
    image(backgroundImage, 0, backgroundTop, width, height - backgroundTop);
    return;
  }
  const gradient = drawingContext.createLinearGradient(0, backgroundTop, 0, height);
  gradient.addColorStop(0, '#ffdc00'); gradient.addColorStop(0.42, '#fff3a8'); gradient.addColorStop(1, '#ffffff');
  drawingContext.save();
  drawingContext.fillStyle = gradient;
  drawingContext.fillRect(0, backgroundTop, width, height - backgroundTop);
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

// Cart content and purchase actions
function updateCartDrawer() {
  const list = document.querySelector('#cart-items');
  const total = document.querySelector('#cart-total');
  if (!list || !total) return;
  const grouped = groupPurchasedGoods();
  list.innerHTML = renderCartRows(grouped);
  total.textContent = String(cartCount);
  updateCartTotals(grouped);
  updateCartEmptyState(grouped.size);
}

function groupPurchasedGoods() {
  return purchasedGoods.reduce((grouped, product) => {
    grouped.set(product.asset, (grouped.get(product.asset) || 0) + 1);
    return grouped;
  }, new Map());
}

function renderCartRows(grouped) {
  return Array.from(grouped.entries()).map(([asset, quantity]) => renderCartRow(asset, quantity)).join('');
}

function renderCartRow(asset, quantity) {
  const product = products.find((item) => item.asset === asset);
  const label = productLabel(product || { asset });
  const image = product?.asset ? `goods/${product.asset}` : '';
  return `<li class="cart-item-row" data-asset="${asset}">
    <img src="${image}" alt=""><div class="cart-item-details">
    <strong>${label}</strong><span>${formatVnd(product?.price || 0)}</span>
    <div class="cart-quantity" aria-label="Quantity for ${label}">
    <button type="button" class="cart-quantity-control" data-ui-hover-sound data-cart-action="decrease" aria-label="Decrease quantity">−</button>
    <span>${quantity}</span>
    <button type="button" class="cart-quantity-control" data-ui-hover-sound data-cart-action="increase" aria-label="Increase quantity">+</button>
    </div></div></li>`;
}

function updateCartTotals(grouped) {
  const subtotal = [...grouped.entries()].reduce((sum, [asset, quantity]) => {
    const product = products.find((item) => item.asset === asset);
    return sum + (product?.price || 0) * quantity;
  }, 0);
  setCartTotalText('#cart-subtotal', subtotal);
  setCartTotalText('#cart-final-total', subtotal);
}

function setCartTotalText(selector, amount) {
  const element = document.querySelector(selector);
  if (element) element.textContent = formatVnd(amount);
}

function updateCartEmptyState(itemCount) {
  const emptyNote = document.querySelector('.cart-empty-note');
  if (emptyNote) emptyNote.hidden = itemCount > 0;
}

function formatVnd(value) {
  return `${Math.round(value).toLocaleString('vi-VN')}`;
}

function handleCartItemAction(event) {
  const button = event.target.closest('[data-cart-action]');
  const row = event.target.closest('[data-asset]');
  if (!button || !row) return;
  changeCartQuantity(row.dataset.asset, button.dataset.cartAction);
  finishCartItemAction();
}

function changeCartQuantity(asset, action) {
  if (action === 'increase') return addCartProduct(asset);
  if (action === 'decrease') removeCartProduct(asset);
}

function addCartProduct(asset) {
  const product = products.find((item) => item.asset === asset);
  if (!product) return;
  playCheckoutConfirmationSound();
  purchasedGoods.push(product);
}

function removeCartProduct(asset) {
  playCartRemovalSound();
  const index = purchasedGoods.findIndex((product) => product.asset === asset);
  if (index >= 0) purchasedGoods.splice(index, 1);
}

function finishCartItemAction() {
  cartCount = purchasedGoods.length;
  updateCartCount();
  updateCartDrawer();
  checkChaosCartThreshold();
  const status = document.querySelector('#cart-checkout-status');
  if (status) status.hidden = true;
}

function checkChaosCartThreshold() {
  if (cartCount < CHAOS_CART_THRESHOLD || chaosMode) return;
  enterChaosMode();
  showConsumptionAlert(CONSUMPTION_ALERT_MESSAGE, { force: true, okAction: 'open-cart' });
}

function handleCartCheckout() {
  playCheckoutConfirmationSound();
  const status = document.querySelector('#cart-checkout-status');
  if (status) status.hidden = true;
  showConsumptionAlert(CHECKOUT_ALERT_MESSAGE, { force: true, playOpenSound: false });
}

function dropAllCartItems() {
  playCartRemovalSound();
  resetProjectState({ playCartCloseSound: false });
}

function openCartDrawer(playOpenSound = true) {
  updateCartDrawer();
  const drawer = document.querySelector('#cart-drawer');
  if (!drawer) return;
  const wasHidden = drawer.hidden;
  drawer.style.left = '50%';
  drawer.style.top = '50%';
  drawer.style.right = 'auto';
  drawer.style.transform = 'translate(-50%, -50%)';
  if (wasHidden && playOpenSound) playInterfaceSound('open');
  drawer.hidden = false;
  syncClockTickingSound();
}

function closeCartDrawer(playCloseSound = true) {
  const drawer = document.querySelector('#cart-drawer');
  const wasOpen = drawer && !drawer.hidden;
  if (drawer) drawer.hidden = true;
  syncClockTickingSound();
  if (wasOpen && playCloseSound) playInterfaceSound('close');
}

function openInfoPanel() {
  const panel = document.querySelector('#info-panel');
  const wasHidden = panel?.hidden;
  if (panel) {
    panel.style.left = '50%';
    panel.style.top = '50%';
    panel.style.right = 'auto';
    panel.style.transform = 'translate(-50%, -50%)';
    panel.hidden = false;
  }
  const backdrop = document.querySelector('#info-backdrop');
  if (backdrop) backdrop.hidden = false;
  if (wasHidden) playInterfaceSound('open');
}

function closeInfoPanel() {
  const panel = document.querySelector('#info-panel');
  const wasOpen = panel && !panel.hidden;
  if (panel) panel.hidden = true;
  const backdrop = document.querySelector('#info-backdrop');
  if (backdrop) backdrop.hidden = true;
  if (wasOpen) playInterfaceSound('close');
}

function setupInfoDragging() {
  const panel = document.querySelector('#info-panel');
  const handle = panel?.querySelector('[data-info-drag-handle]');
  setupPanelDragging(panel, handle, '[data-info-close]', 'cart');
}

function setupCartDragging() {
  const panel = document.querySelector('#cart-drawer');
  const handle = panel?.querySelector('[data-cart-drag-handle]');
  setupPanelDragging(panel, handle, '[data-cart-close]', 'cart');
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

// Complex math, primarily implemented with AI assistance: maps the responsive interface to a 12-column grid.
function getClockLayout() {
  return viewMode === 'split' ? getSplitClockLayout() : getSingleClockLayout();
}

function getSingleClockLayout() {
  const radius = min(getColumnSpan(8) / 2, width * 0.30, height * 0.30);
  const center = { x: width * 0.5, y: height * 0.5 };
  return { radius, front: center, back: center };
}

function getSplitClockLayout() {
  const radius = min(getColumnSpan(5) / 2, height * 0.30);
  const margin = Math.min(72, Math.max(24, width * 0.037));
  const halfCenter = margin + getColumnSpan(6) / 2;
  return {
    radius,
    front: { x: halfCenter, y: height * 0.5 },
    back: { x: width - halfCenter, y: height * 0.5 },
  };
}

function getColumnSpan(count) {
  const margin = Math.min(72, Math.max(24, width * 0.037));
  const gutter = Math.min(24, Math.max(12, width * 0.0125));
  const column = (width - 2 * margin - 11 * gutter) / 12;
  return count * column + (count - 1) * gutter;
}

function setViewMode(nextMode) {
  if (!['front', 'back', 'split'].includes(nextMode)) return;
  viewMode = nextMode;
  syncClockTickingSound();

  document.querySelectorAll('#view-controls [data-view]').forEach((button) => {
    const isActive = button.dataset.view === viewMode;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

function resetProjectState({ playCartCloseSound = true } = {}) {
  resetCartAndGearState();
  resetClockTimingState();
  closeCartDrawer(playCartCloseSound);
  hideConsumptionAlert();
  consumptionAlertShown = false;
  updateStopButton();
}

function resetCartAndGearState() {
  randomizeClockFace();
  randomizeBaseGears();
  flyingGoods = [];
  purchasedGoods = [];
  cartCount = 0;
  extraGearSeeds = [];
  chaosGearSeeds = [];
  chaosWobbleSeeds = [];
  updateCartCount();
  updateCartDrawer();
  hideCartCheckoutStatus();
}

function hideCartCheckoutStatus() {
  const status = document.querySelector('#cart-checkout-status');
  if (status) status.hidden = true;
}

function resetClockTimingState() {
  clockEpochMillis = millis();
  clockStars = [];
  nextStarSpawnAt = 0;
  chaosMode = false;
  speedMultiplier = 1;
  clockStopped = false;
  gearRotation = 0;
  lastGearDrive = null;
  lastHourSlot = null;
  hourAdvanceSteps = 0;
  syncClockTickingSound();
  resetHandState();
}

function resetHandState() {
  draggingHand = null; draggingGear = null;
  handDragLastPointerAngle = null; handDragAccumulated = 0;
  dragAudioLastEventAt = 0;
  draggedSecondAudioRateFactor = 1;
  draggedGearAudioRateFactor = 1;
  handDragStartRotations = { hour: 0, minute: 0, second: 0 };
  frozenRotations = { hour: 0, minute: 0 };
  secondRotationOffset = 0;
  chaosSecondOffset = 0;
  frozenSecondRotation = 0;
  frozenChaosProducts = [];
  resetManualRotations();
}

function resetManualRotations() {
  ['hour', 'minute'].forEach((hand) => {
    manualRotations[hand] = null;
    rotationOffsets[hand] = 0;
  });
  manualRotations.second = null;
}

function toggleClockStopped() {
  if (clockStopped) resumeClockHands();
  else freezeClockHands();
  updateStopButton();
}

function freezeClockHands() {
  frozenRotations = getHandRotations();
  frozenSecondRotation = getSecondRotation();
  frozenChaosProducts = products.map((_, index) => getChaosProduct(index));
  clockStopped = true;
}

function resumeClockHands() {
  const elapsed = getClockElapsedSeconds();
  resumeManualRotations(elapsed);
  resumeSecondHand(elapsed);
  clockStopped = false;
}

function resumeManualRotations(elapsed) {
  ['hour', 'minute'].forEach((hand) => {
    const base = getAutomaticHandRotation(hand, elapsed);
    rotationOffsets[hand] += frozenRotations[hand] - base;
  });
}

function getAutomaticHandRotation(hand, elapsed) {
  return chaosMode
    ? getChaosAutomaticRotation(hand, elapsed)
    : getAutomaticRotation(hand, elapsed);
}

function resumeSecondHand(elapsed) {
  if (chaosMode) {
    chaosSecondOffset = frozenSecondRotation
      - SECOND_TURNS_PER_MINUTE * getChaosAutomaticRotation('minute', elapsed);
  } else {
    secondRotationOffset = frozenSecondRotation - elapsed * TWO_PI / SECOND_PERIOD_SECONDS;
  }
}

function showConsumptionAlert(
  alertMessage = CONSUMPTION_ALERT_MESSAGE,
  { force = false, okAction = 'close', playOpenSound = true } = {},
) {
  if (consumptionAlertShown && !force) return;
  const alert = document.querySelector('#consumption-alert');
  const message = document.querySelector('#consumption-alert-message');
  if (!alert || !message) return;
  showAlertPanel(alert, message, okAction, playOpenSound);
  startConsumptionAlertTyping(message, alertMessage);
}

function showAlertPanel(alert, message, okAction, playOpenSound) {
  const wasHidden = alert.hidden;
  consumptionAlertShown = true;
  centerPopup(alert);
  alert.dataset.okAction = okAction;
  alert.hidden = false;
  if (wasHidden && playOpenSound) playInterfaceSound('open');
  message.textContent = '';
}

function centerPopup(panel) {
  panel.style.left = '50%';
  panel.style.top = '50%';
  panel.style.right = 'auto';
  panel.style.transform = 'translate(-50%, -50%)';
}

function startConsumptionAlertTyping(message, alertMessage) {
  clearInterval(consumptionAlertTimer);
  let index = 0;
  consumptionAlertTimer = setInterval(() => {
    message.textContent = alertMessage.slice(0, index++);
    if (index > alertMessage.length) stopConsumptionAlertTyping();
  }, 28);
}

function stopConsumptionAlertTyping() {
  clearInterval(consumptionAlertTimer);
  consumptionAlertTimer = null;
}

function hideConsumptionAlert() {
  const alert = document.querySelector('#consumption-alert');
  if (alert) alert.hidden = true;
  clearInterval(consumptionAlertTimer);
  consumptionAlertTimer = null;
}

function closeConsumptionAlert(playCloseSound = true) {
  const alert = document.querySelector('#consumption-alert');
  const wasOpen = alert && !alert.hidden;
  hideConsumptionAlert();
  if (wasOpen && playCloseSound) playInterfaceSound('close');
}

function handleConsumptionAlertOk() {
  const action = document.querySelector('#consumption-alert')?.dataset.okAction;
  closeConsumptionAlert(false);
  playInterfaceSound('open', true);
  if (action === 'open-cart') openCartDrawer(false);
}

function setupConsumptionAlertDragging() {
  const panel = document.querySelector('#consumption-alert');
  const handle = panel?.querySelector('[data-consumption-alert-drag-handle]');
  setupPanelDragging(panel, handle, '[data-consumption-alert-close]', 'alert');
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
  drawClockFaceSvg(cx, cy, r);
  drawClockStars(cx, cy, r);
  drawSelectionMarkers(cx, cy, r, rotations.hour);
  drawClockGoods(cx, cy, r);
  drawHands(cx, cy, r, rotations.hour, rotations.minute, getSecondRotation());
}

function drawClockGoods(cx, cy, r) {
  for (let index = 0; index < CLOCK_HOURS; index += 1) drawClockHour(cx, cy, r, index);
}

function drawClockHour(cx, cy, r, index) {
  const angle = -Math.PI / 2 + index * TWO_PI / CLOCK_HOURS;
  const numeric = isNumericSlot(index);
  const position = productPosition(cx, cy, r, angle, numeric ? 0.82 : GOODS_RADIUS_FACTOR);
  if (numeric) return drawClockNumber(position.x, position.y, r, index, getChaosWobble(index));
  drawClockProduct(position, r, index);
}

function drawClockProduct(position, r, index) {
  const motion = getChaosGoodsMotion(index, r);
  drawProduct(position.x + motion.x, position.y + motion.y, r * 0.18, clockGoods[index], motion.rotation);
}

function drawClockStars(cx, cy, r) {
  const now = millis();
  updateClockStarList(now);
  drawClockStarImages(cx, cy, r, chaosMode ? chaosStarImages : starImages);
}

function updateClockStarList(now) {
  clockStars = clockStars.filter((star) => now - star.bornAt < star.lifetime);
  const maxStars = chaosMode ? 16 : 9;
  if (now < nextStarSpawnAt || clockStars.length >= maxStars) return;
  const star = createClockStar(now);
  if (star) clockStars.push(star);
  nextStarSpawnAt = now + (chaosMode ? random(160, 300) : random(550, 950));
}

function drawClockStarImages(cx, cy, r, images) {
  push();
  imageMode(CENTER);
  clockStars.forEach((star) => drawClockStarImage(cx, cy, r, star, images));
  pop();
}

function drawClockStarImage(cx, cy, r, star, images) {
  const imageAsset = images[star.imageIndex];
  if (imageAsset?.width) image(imageAsset, cx + star.x * r, cy + star.y * r, star.size * r, star.size * r);
}

// Complex logic, primarily implemented with AI assistance: random star positions are checked against goods and other stars.
function createClockStar(now) {
  const size = random(0.065, 0.14);
  const maxRadius = min(0.8, PINK_RING_RADIUS_FACTOR - size / 2 - 0.025);
  const position = findClockStarPosition(size, maxRadius);
  if (!position) return null;
  return { ...position, size, imageIndex: chooseClockStarImage(), bornAt: now, lifetime: getClockStarLifetime() };
}

function findClockStarPosition(size, maxRadius) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const position = randomClockStarPosition(maxRadius);
    if (!isClockStarCrowded(position, size)) return position;
  }
  return null;
}

function randomClockStarPosition(maxRadius) {
  const angle = random(TWO_PI);
  const distance = random(0.2, maxRadius);
  return { x: cos(angle) * distance, y: sin(angle) * distance };
}

function isClockStarCrowded(position, size) {
  return isNearClockGoods(position, size) || isNearClockStars(position, size);
}

function isNearClockGoods(position, size) {
  return Array.from({ length: CLOCK_HOURS }, (_, index) => index).some((index) => {
    const angle = -HALF_PI + index * TWO_PI / CLOCK_HOURS;
    const radius = isNumericSlot(index) ? 0.82 : GOODS_RADIUS_FACTOR;
    return Math.hypot(position.x - cos(angle) * radius, position.y - sin(angle) * radius) < 0.15 + size / 2;
  });
}

function isNearClockStars(position, size) {
  return clockStars.some((star) => Math.hypot(position.x - star.x, position.y - star.y)
    < (size + star.size) / 2 + 0.035);
}

function chooseClockStarImage() {
  return [0, 1, 1, 2, 2, 2][floor(random(6))];
}

function getClockStarLifetime() {
  return chaosMode ? random(2300, 4000) : random(4000, 6500);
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
  return {
    x: xDirection * shakeAmount,
    y: yDirection * shakeAmount * 0.75,
    rotation: wobble.canRotate ? rotationDirection * wobble.rotationAmount : 0,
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
  textFont(clockNumberFont);
  textAlign(CENTER, CENTER);
  textStyle(NORMAL);
  textSize(r * 0.16);
  translate(x, y);
  rotate(rotation);
  text(index === 0 ? '12' : String(index), 0, 0);
  pop();
}

function getChaosProduct(index) {
  if (clockStopped && frozenChaosProducts[index]) return frozenChaosProducts[index];
  const changeRate = 0.45 + (index % 6) * 0.17;
  const changeStep = Math.floor(getClockElapsedSeconds() * changeRate);
  return products[(index + changeStep) % products.length];
}

function drawBackClock(cx, cy, r, currentGearRotation) {
  drawClockFaceSvg(cx, cy, r);
  drawGearSystem(cx, cy, r, currentGearRotation);
}

// Complex logic, primarily implemented with AI assistance: coordinates gear rotation with clock speed and chaos state.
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

// Reverse-face gear layout and rotation
function drawGearSystem(cx, cy, r, systemRotation) {
  drawGearSeeds(baseGearSeeds, (gear) => ({ x: gear.x, y: gear.y }), cx, cy, r, systemRotation);
  drawGearSeeds(extraGearSeeds, getOrbitGearPosition, cx, cy, r, systemRotation);
  drawGearSeeds(chaosGearSeeds, getOrbitGearPosition, cx, cy, r, systemRotation);
}

function drawGearSeeds(seeds, getPosition, cx, cy, r, systemRotation) {
  seeds.forEach((gear) => drawGearSeed(gear, getPosition(gear), cx, cy, r, systemRotation));
}

function getOrbitGearPosition(gear) {
  return { x: cos(gear.angle) * gear.distance, y: sin(gear.angle) * gear.distance };
}

function drawGearSeed(gear, position, cx, cy, r, systemRotation) {
  drawFittedGear(cx + position.x * r, cy + position.y * r, r, gear.size * r,
    systemRotation * gear.direction, gear.assetIndex);
}

function drawFittedGear(cx, cy, r, size, rotation, assetIndex) {
  drawGearAsset(cx, cy, size, rotation, assetIndex);
}

// Complex math, primarily implemented with AI assistance: calculates safe radial limits for draggable gears.
function maxGearCenterDistance(size, margin = 0) {
  return PINK_RING_RADIUS_FACTOR - size * 1.075 - margin;
}

function randomizeBaseGears() {
  baseGearSeeds = getBaseGearPositions().map(createBaseGearSeed);
}

function getBaseGearPositions() {
  return [
    [-0.58, -0.50], [-0.16, -0.58], [0.33, -0.47],
    [-0.52, -0.08], [-0.04, -0.16], [0.55, 0.02],
    [-0.48, 0.42], [0.04, 0.50], [0.49, 0.42],
  ];
}

function createBaseGearSeed([x, y], index) {
  const size = random(0.18, 0.22);
  const scale = Math.min(1, maxGearCenterDistance(size, GEAR_REST_MARGIN_FACTOR) / Math.hypot(x, y));
  return {
    x: x * scale, y: y * scale, size,
    direction: index % 2 === 0 ? 1 : -1,
    assetIndex: floor(random(gearAssets.length)),
  };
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
  const render = gearStyleDrawers[style] || drawToothedGear;
  render(cx, cy, outerRadius, teeth, rotation, hexColour);
}

function drawRingCrossGear(cx, cy, outerRadius, rotation, hexColour) {
  push();
  translate(cx, cy);
  rotate(rotation);
  noStroke(); fill(hexColour);
  circle(0, 0, outerRadius * 1.45);
  drawRadialGearTeeth(outerRadius, 0.73, 0.2, 0.55);
  drawGearHole(0, 0, outerRadius * 0.42);
  pop();
}

function drawRadialGearTeeth(radius, offset, width, length) {
  for (let index = 0; index < 8; index += 1) {
    push();
    rotate(index * TWO_PI / 8);
    rectMode(CENTER);
    rect(0, -radius * offset, radius * width, radius * length);
    pop();
  }
}

function drawGearHole(cx, cy, diameter) {
  fill('#ffffff');
  circle(cx, cy, diameter);
}

function drawSquareCrossGear(cx, cy, outerRadius, rotation, hexColour) {
  push();
  translate(cx, cy);
  rotate(rotation);
  noStroke(); fill(hexColour);
  drawRadialGearTeeth(outerRadius, 0.62, 0.32, 0.88);
  circle(0, 0, outerRadius * 1.25);
  drawGearHole(0, 0, outerRadius * 0.48);
  pop();
}

function drawSoftGear(cx, cy, outerRadius, teeth, rotation, hexColour) {
  push();
  noStroke(); fill(hexColour);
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
  noStroke(); fill(hexColour);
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
  push();
  drawGearPolygon(cx, cy, outerRadius, teeth, rotation, hexColour);
  drawGearHole(cx, cy, outerRadius * 0.48);
  fill(hexColour);
  circle(cx, cy, outerRadius * 0.18);
  pop();
}

function drawGearPolygon(cx, cy, outerRadius, teeth, rotation, hexColour) {
  const innerRadius = outerRadius * 0.78;
  const points = teeth * 4;
  push();
  noStroke(); fill(hexColour);
  beginShape();
  for (let index = 0; index < points; index += 1) {
    const angle = rotation + index * TWO_PI / points;
    const radius = index % 4 < 2 ? outerRadius : innerRadius;
    vertex(cx + cos(angle) * radius, cy + sin(angle) * radius);
  }
  endShape(CLOSE);
  pop();
}

function drawCentreColour(cx, cy, r, hexColour) {
  push();
  noStroke(); fill(hexColour);
  circle(cx, cy, r * 2.02);
  pop();
}

function drawClockFaceSvg(cx, cy, r) {
  const faceImage = chaosMode ? chaosClockFaceImage : clockFaceImage;
  if (!faceImage) return;
  const diameter = r * 2.02;
  push();
  imageMode(CENTER);
  image(faceImage, cx, cy, diameter, diameter * (745 / 746));
  pop();
}

// Complex math, primarily implemented with AI assistance: uses angles and radius to place goods around the clock face.
function productPosition(cx, cy, r, angle, radiusFactor = 0.82) {
  const goodsRadius = r * radiusFactor;
  return {
    x: cx + cos(angle) * goodsRadius,
    y: cy + sin(angle) * goodsRadius,
  };
}

function drawProduct(x, y, size, product, rotation = 0) {
  if (!product?.image || !product.bounds) return;
  const dimensions = getProductDrawDimensions(size, product.bounds);
  renderProductImage(x, y, rotation, product, dimensions);
}

function getProductDrawDimensions(size, bounds) {
  const scale = min(size * 1.9 / bounds.w, size * 1.36 / bounds.h);
  return { width: bounds.w * scale, height: bounds.h * scale };
}

function renderProductImage(x, y, rotation, product, dimensions) {
  push();
  imageMode(CENTER);
  translate(x, y);
  rotate(rotation);
  image(product.image, 0, 0, dimensions.width, dimensions.height,
    product.bounds.x, product.bounds.y, product.bounds.w, product.bounds.h);
  pop();
}

// Clock-hand motion and pointer interaction
function getHandRotations() {
  if (clockStopped) return frozenRotations;
  const elapsed = getClockElapsedSeconds();
  return chaosMode ? getChaosHandRotations(elapsed) : getNormalHandRotations(elapsed);
}

function getChaosHandRotations(elapsed) {
  return {
    hour: manualRotations.hour ?? getChaosAutomaticRotation('hour', elapsed),
    minute: manualRotations.minute ?? getChaosAutomaticRotation('minute', elapsed),
  };
}

function getNormalHandRotations(elapsed) {
  return {
    hour: manualRotations.hour ?? getAutomaticRotation('hour', elapsed),
    minute: manualRotations.minute ?? getAutomaticRotation('minute', elapsed),
  };
}

// Complex math, primarily implemented with AI assistance: converts elapsed time and hand relationships into rotations.
function getSecondRotation() {
  if (clockStopped) return frozenSecondRotation;
  if (manualRotations.second !== null) return manualRotations.second;
  if (chaosMode) {
    return SECOND_TURNS_PER_MINUTE * getChaosAutomaticRotation('minute', getClockElapsedSeconds())
      + chaosSecondOffset;
  }
  return getClockElapsedSeconds() * TWO_PI / SECOND_PERIOD_SECONDS + secondRotationOffset;
}

function getClockElapsedSeconds() {
  return Math.max(0, (millis() - clockEpochMillis) / 1000);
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

// Complex math, primarily implemented with AI assistance: wraps angular differences for accurate hand hit-testing.
function angularDistance(first, second) {
  let difference = (first - second + Math.PI) % TWO_PI;
  if (difference < 0) difference += TWO_PI;
  return Math.abs(difference - Math.PI);
}

// Complex math, primarily implemented with AI assistance: maps pointer coordinates to the nearest clock-hand angle.
function handAtPointer(pointerX = mouseX, pointerY = mouseY) {
  if (viewMode === 'back' || clockStopped) return null;
  const pointer = getHandPointerPosition(pointerX, pointerY);
  return findNearestHandCandidate(pointer, getHandCandidates());
}

function getHandPointerPosition(x, y) {
  const center = getClockCenter();
  return { distance: Math.hypot(x - center.x, y - center.y), angle: Math.atan2(y - center.y, x - center.x) };
}

function getHandCandidates() {
  const rotations = getHandRotations();
  return [
    { name: 'hour', angle: rotations.hour - HALF_PI, length: clockRadius * HOUR_HAND_LENGTH_FACTOR },
    { name: 'minute', angle: rotations.minute, length: clockRadius * MINUTE_HAND_LENGTH_FACTOR },
    { name: 'second', angle: getSecondRotation() - HALF_PI, length: clockRadius * SECOND_HAND_LENGTH_FACTOR },
  ];
}

function findNearestHandCandidate(pointer, candidates) {
  return candidates.map((hand) => projectHandCandidate(pointer, hand))
    .filter((hand) => isHandPointerHit(pointer, hand))
    .sort((first, second) => first.across - second.across || first.length - second.length)[0]?.name || null;
}

function projectHandCandidate(pointer, hand) {
  const difference = angularDistance(pointer.angle, hand.angle);
  return { ...hand, along: pointer.distance * cos(difference), across: pointer.distance * sin(difference) };
}

function isHandPointerHit(pointer, hand) {
  return pointer.distance > clockRadius * 0.1 && hand.along >= 0
    && hand.along <= hand.length + clockRadius * 0.04
    && hand.across <= max(7, clockRadius * 0.045);
}

function updateCanvasCursor(pointerX, pointerY) {
  const canvas = document.querySelector('canvas');
  if (!canvas) return;
  if (draggingHand || draggingGear) {
    canvas.style.cursor = 'grabbing';
    return;
  }
  const onHand = handAtPointer(pointerX, pointerY);
  const onGear = viewMode !== 'front' && gearAtPointer(pointerX, pointerY);
  canvas.style.cursor = onHand || onGear ? 'grab' : 'default';
}

function updateDraggedHand() {
  if (!draggingHand) return;
  const pointerAngle = getCurrentHandPointerAngle();
  const now = performance.now();
  if (handDragLastPointerAngle !== null) updateDragAudioSpeed(pointerAngle, now);
  handDragLastPointerAngle = pointerAngle;
  dragAudioLastEventAt = now;
  applyHandDragRotations();
}

function getCurrentHandPointerAngle() {
  const center = getClockCenter();
  return Math.atan2(mouseY - center.y, mouseX - center.x);
}

function updateDragAudioSpeed(pointerAngle, now) {
  const delta = getHandPointerDelta(pointerAngle);
  handDragAccumulated += delta;
  const elapsed = Math.max(0.008, Math.min(0.1, (now - dragAudioLastEventAt) / 1000));
  updateDraggedAudioRates(delta, elapsed);
}

function getHandPointerDelta(pointerAngle) {
  let delta = pointerAngle - handDragLastPointerAngle;
  if (delta > Math.PI) delta -= TWO_PI;
  if (delta < -Math.PI) delta += TWO_PI;
  return delta;
}

function updateDraggedAudioRates(delta, elapsed) {
  const ratio = HAND_DRAG_RATIOS[draggingHand];
  const secondSpeed = Math.abs(delta) * HAND_DRAG_RATIOS.second / ratio / elapsed;
  const gearSpeed = Math.abs(delta) * 3.35 / ratio / elapsed;
  draggedSecondAudioRateFactor += (getDragAudioRateFactor(secondSpeed) - draggedSecondAudioRateFactor) * 0.48;
  draggedGearAudioRateFactor += (getDragAudioRateFactor(gearSpeed) - draggedGearAudioRateFactor) * 0.48;
  syncClockTickingSound();
}

function applyHandDragRotations() {
  ['hour', 'minute', 'second'].forEach((hand) => {
    manualRotations[hand] = handDragStartRotations[hand]
      + handDragAccumulated * HAND_DRAG_RATIOS[hand] / HAND_DRAG_RATIOS[draggingHand];
  });
}

function resumeAutomaticHandsFromCurrentPosition() {
  if (!hasManualHandPosition()) return;
  if (clockStopped) preservePausedHandPositions();
  else resumeManualHandOffsets();
  clearManualHandPositions();
}

function hasManualHandPosition() {
  return Object.values(manualRotations).some((rotation) => rotation !== null);
}

function preservePausedHandPositions() {
  frozenRotations.hour = manualRotations.hour ?? frozenRotations.hour;
  frozenRotations.minute = manualRotations.minute ?? frozenRotations.minute;
  frozenSecondRotation = manualRotations.second ?? frozenSecondRotation;
}

function resumeManualHandOffsets() {
  const elapsed = getClockElapsedSeconds();
  resumeMovingHandOffsets(elapsed);
  resumeSecondHandOffset(elapsed);
}

function resumeMovingHandOffsets(elapsed) {
  ['hour', 'minute'].forEach((hand) => {
    if (manualRotations[hand] === null) return;
    rotationOffsets[hand] += manualRotations[hand] - getAutomaticHandRotation(hand, elapsed);
  });
}

function resumeSecondHandOffset(elapsed) {
  if (manualRotations.second === null) return;
  chaosSecondOffset = chaosMode
    ? manualRotations.second - SECOND_TURNS_PER_MINUTE * getChaosAutomaticRotation('minute', elapsed)
    : chaosSecondOffset;
  if (!chaosMode) secondRotationOffset = manualRotations.second - elapsed * TWO_PI / SECOND_PERIOD_SECONDS;
}

function clearManualHandPositions() {
  ['hour', 'minute', 'second'].forEach((hand) => { manualRotations[hand] = null; });
}

function checkHourSelection(hourRotation) {
  const hourSlot = angleToHourIndex(-HALF_PI + hourRotation);
  if (lastHourSlot === null) {
    lastHourSlot = hourSlot;
    return;
  }
  if (hourSlot === lastHourSlot) return;

  lastHourSlot = hourSlot;
  if (isNumericSlot(hourSlot)) return;
  triggerGoodSelectionAtIndex(hourSlot);
}

// Complex state logic, primarily implemented with AI assistance: applies cart, gear, and chaos transitions when a good is selected.
function triggerGoodSelectionAtIndex(selectedIndex) {
  const product = clockGoods[selectedIndex];
  if (!product) return;
  playSelectionSound();
  animateSelectedGood(product, selectedIndex);
  addSelectedGoodToCart(product);
  clockGoods[selectedIndex] = null;
  resetClockFaceIfEmpty();
}

function playSelectionSound() {
  const artworkIsVisible = !document.querySelector('#artwork-screen')?.hidden;
  if (artworkIsVisible && !isCartDrawerOpen()) playCheckoutConfirmationSound();
}

function animateSelectedGood(product, index) {
  const center = getClockCenter();
  const angle = -HALF_PI + index * TWO_PI / CLOCK_HOURS;
  flyingGoods.push({
    product,
    start: productPosition(center.x, center.y, clockRadius, angle, GOODS_RADIUS_FACTOR),
    target: getCartTarget(), startedAt: millis(), duration: 720, size: clockRadius * 0.18,
  });
}

function addSelectedGoodToCart(product) {
  cartCount += 1;
  purchasedGoods.push(product);
  updateCartCount();
  updateCartDrawer();
  addGearForSelectedGood();
  checkChaosCartThreshold();
}

function addGearForSelectedGood() {
  if (BASE_GEAR_COUNT + extraGearSeeds.length + chaosGearSeeds.length >= MAX_GEAR_COUNT) return;
  extraGearSeeds.push(createExtraGearSeed(cartCount - 1));
}

function resetClockFaceIfEmpty() {
  const remainingGoods = clockGoods.some((product, index) => !isNumericSlot(index) && product);
  if (!remainingGoods) resetClockFaceForNextRound();
}

function resetClockFaceForNextRound() {
  randomizeClockFace();
  hourAdvanceSteps = 0;
  lastHourSlot = null;
  manualRotations.hour = null;
  rotationOffsets.hour = 0;
}

// Complex state logic, primarily implemented with AI assistance: switches clock, gear, and sound behavior at the chaos threshold.
function enterChaosMode() {
  const rotations = getHandRotations();
  const seconds = getSecondRotation();
  chaosMode = true;
  syncClockTickingSound();
  nextStarSpawnAt = 0;
  speedMultiplier = CHAOS_SPEED_MULTIPLIER;
  preserveClockPositionInChaos(rotations, seconds);
  chaosWobbleSeeds = createChaosWobbleSeeds();
  clearManualHandPositions();
  addChaosGears();
}

function preserveClockPositionInChaos(rotations, seconds) {
  const elapsed = getClockElapsedSeconds();
  ['hour', 'minute'].forEach((hand) => {
    rotationOffsets[hand] += rotations[hand] - getChaosAutomaticRotation(hand, elapsed);
  });
  chaosSecondOffset = seconds - SECOND_TURNS_PER_MINUTE * getChaosAutomaticRotation('minute', elapsed);
}

function createChaosWobbleSeeds() {
  return Array.from({ length: CLOCK_HOURS }, () => ({
    amplitude: random(0.045, 0.14), frequency: random(0.75, 1.65), phase: random(TWO_PI),
    holdFrames: floor(random(3, 8)), canRotate: random() > 0.45,
    rotationAmount: random(0.06, 0.18),
  }));
}

function addChaosGears() {
  const available = Math.max(0, MAX_GEAR_COUNT - BASE_GEAR_COUNT - extraGearSeeds.length);
  const count = Math.min(CHAOS_EXTRA_GEAR_COUNT, available);
  chaosGearSeeds = Array.from({ length: count }, (_, index) => createChaosGearSeed(index));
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
  const angle = index * TWO_PI / 12 + random(-0.08, 0.08);
  const distance = random(0.38, 0.72);
  const size = random(0.16, 0.19);
  return {
    angle,
    distance: min(distance, maxGearCenterDistance(size, GEAR_REST_MARGIN_FACTOR)),
    size,
    assetIndex: (index + 9) % gearAssets.length,
    style: gearStyles[index % gearStyles.length],
    colour: gearColours[floor(random(gearColours.length))],
    direction: index % 2 === 0 ? 1 : -1,
  };
}

function createChaosGearSeed(index) {
  const angle = random(TWO_PI);
  const distance = random(0.16, 0.78);
  const size = random(0.16, 0.20);
  return {
    angle,
    distance: min(distance, maxGearCenterDistance(size, GEAR_REST_MARGIN_FACTOR)),
    size,
    assetIndex: (index + BASE_GEAR_COUNT + extraGearSeeds.length) % gearAssets.length,
    style: gearStyles[floor(random(gearStyles.length))],
    colour: gearColours[floor(random(gearColours.length))],
    direction: index % 2 === 0 ? 1 : -1,
  };
}

function mousePressed() {
  draggingHand = handAtPointer();
  if (draggingHand) return beginHandDrag();
  draggingGear = viewMode !== 'front' ? gearAtPointer() : null;
  if (!draggingGear) return true;
  beginGearDrag();
  return false;
}

function beginGearDrag() {
  const canvas = document.querySelector('canvas');
  if (canvas) canvas.style.cursor = 'grabbing';
  moveDraggedGear();
}

function beginHandDrag() {
  handDragStartRotations = { ...getHandRotations(), second: getSecondRotation() };
  handDragLastPointerAngle = getCurrentHandPointerAngle();
  handDragAccumulated = 0;
  dragAudioLastEventAt = performance.now();
  draggedSecondAudioRateFactor = 1;
  draggedGearAudioRateFactor = 1;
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
  if (!chaosMode && !artworkBlueChatAdvanced) {
    artworkBlueChatAdvanced = true;
  }
  return false;
}

function mouseReleased() {
  if (draggingHand) {
    updateDraggedHand();
    resumeAutomaticHandsFromCurrentPosition();
  }
  draggingHand = null; draggingGear = null;
  handDragLastPointerAngle = null; handDragAccumulated = 0;
  handDragStartRotations = { hour: 0, minute: 0, second: 0 };
  draggedSecondAudioRateFactor = 1;
  draggedGearAudioRateFactor = 1;
  syncClockTickingSound();
  updateCanvasCursor(mouseX, mouseY);
  return false;
}

function gearAtPointer(pointerX = mouseX, pointerY = mouseY) {
  const center = getClockLayout().back;
  const point = { x: (pointerX - center.x) / clockRadius, y: (pointerY - center.y) / clockRadius };
  return findGearAtPoint(point, getGearHitCandidates());
}

function getGearHitCandidates() {
  return [
    ...baseGearSeeds.map((gear) => ({ gear, type: 'base' })),
    ...extraGearSeeds.map((gear) => ({ gear, type: 'extra' })),
    ...chaosGearSeeds.map((gear) => ({ gear, type: 'chaos' })),
  ];
}

function findGearAtPoint(point, candidates) {
  for (let index = candidates.length - 1; index >= 0; index -= 1) {
    if (isGearHit(point, candidates[index])) return candidates[index];
  }
  return null;
}

function isGearHit(point, candidate) {
  const position = getGearPosition(candidate);
  return dist(point.x, point.y, position.x, position.y) <= max(0.08, candidate.gear.size * 1.2);
}

// Complex math, primarily implemented with AI assistance: computes constrained gear positions and drag targets.
function getGearPosition(candidate) {
  const gear = candidate.gear;
  return candidate.type === 'base'
    ? { x: gear.x, y: gear.y }
    : { x: cos(gear.angle) * gear.distance, y: sin(gear.angle) * gear.distance };
}

function moveDraggedGear() {
  if (!draggingGear) return;
  const point = getNormalizedBackPointer();
  if (draggingGear.type === 'base') moveBaseGear(point, draggingGear.gear);
  else moveOrbitGear(point, draggingGear.gear);
}

function getNormalizedBackPointer() {
  const center = getClockLayout().back;
  return { x: (mouseX - center.x) / clockRadius, y: (mouseY - center.y) / clockRadius };
}

function moveBaseGear(point, gear) {
  const length = Math.hypot(point.x, point.y);
  const distance = min(maxGearCenterDistance(gear.size), length);
  const scale = length > 0 ? distance / length : 0;
  gear.x = point.x * scale;
  gear.y = point.y * scale;
}

function moveOrbitGear(point, gear) {
  gear.angle = Math.atan2(point.y, point.x);
  gear.distance = min(maxGearCenterDistance(gear.size), max(0.12, Math.hypot(point.x, point.y)));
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
  const markerSize = r * 0.28;
  const angle = -HALF_PI + hourIndex * TWO_PI / CLOCK_HOURS;
  const position = productPosition(cx, cy, r, angle, GOODS_RADIUS_FACTOR);
  drawSelectionMarker(position.x, position.y, markerSize, SELECTION_MARKER_COLOUR);
}

function drawSelectionMarker(cx, cy, size, hexColour) {
  push();
  noStroke(); fill(hexColour);
  drawSelectionMarkerShape(cx, cy, size);
  pop();
}

function drawSelectionMarkerShape(cx, cy, size) {
  const spikes = 18;
  const outerRadius = size * 0.5;
  const innerRadius = size * 0.32;
  beginShape();
  for (let i = 0; i < spikes * 2; i += 1) drawSelectionSpike(cx, cy, i, spikes, outerRadius, innerRadius);
  endShape(CLOSE);
}

function drawSelectionSpike(cx, cy, index, spikes, outerRadius, innerRadius) {
  const angle = -HALF_PI + index * TWO_PI / (spikes * 2);
  const radius = index % 2 === 0 ? outerRadius : innerRadius;
  vertex(cx + cos(angle) * radius, cy + sin(angle) * radius);
}

function drawHands(cx, cy, r, hourRotation, minuteRotation, secondRotation) {
  const assets = getClockHandAssets();
  drawClockHandSet(assets, cx, cy, r, hourRotation, minuteRotation, secondRotation);
  drawClockPivot(assets.pivot, cx, cy, r);
}

function getClockHandAssets() {
  return chaosMode
    ? { hour: chaosHourHandElement, minute: chaosMinuteHandElement,
      second: chaosSecondHandElement, pivot: chaosHandPivotElement }
    : { hour: hourHandElement, minute: minuteHandElement,
      second: secondHandElement, pivot: handPivotElement };
}

function drawClockHandSet(assets, cx, cy, r, hour, minute, second) {
  drawSvgHand(assets.hour, cx, cy, 2.00027, 85.0417, 52.5709, 2.00026, r * HOUR_HAND_LENGTH_FACTOR, hour, -HALF_PI);
  drawSvgHand(assets.minute, cx, cy, 53.9396, 133.763, 1.50038, 1.50042, r * MINUTE_HAND_LENGTH_FACTOR, minute, 0);
  drawSvgHand(assets.second, cx, cy, 44.9, 122.36514, 140.258, 1.00007, r * SECOND_HAND_LENGTH_FACTOR, second, -HALF_PI);
}

function drawClockPivot(pivot, cx, cy, r) {
  if (!pivot?.complete || !pivot.naturalWidth) return;
  const size = r * (15 / 373);
  drawingContext.drawImage(pivot, cx - size / 2, cy - size / 2, size, size);
}

function drawSvgHand(element, cx, cy, pivotX, pivotY, tipX, tipY, tipLength, rotation, baseAngle) {
  if (!element?.complete || !element.naturalWidth) return;
  const dx = tipX - pivotX;
  const dy = tipY - pivotY;
  const scale = tipLength / Math.hypot(dx, dy);
  drawingContext.save();
  drawingContext.translate(cx, cy);
  drawingContext.rotate(rotation + baseAngle - Math.atan2(dy, dx));
  drawingContext.drawImage(element, -pivotX * scale, -pivotY * scale,
    element.naturalWidth * scale, element.naturalHeight * scale);
  drawingContext.restore();
}

// Asset geometry used to fit goods inside the clock face
// Complex image analysis, primarily implemented with AI assistance: finds visible SVG/image extents from alpha-channel pixels.
function getImageBounds(img) {
  if (!img?.width || !img?.height) return null;
  img.loadPixels();
  const bounds = findOpaquePixelBounds(img);
  return bounds ? padImageBounds(bounds, img) : fullImageBounds(img);
}

function findOpaquePixelBounds(img) {
  const bounds = { minX: img.width, minY: img.height, maxX: -1, maxY: -1 };
  for (let y = 0; y < img.height; y += 1) scanImageRow(img, y, bounds);
  return bounds.maxX < 0 ? null : bounds;
}

function scanImageRow(img, y, bounds) {
  for (let x = 0; x < img.width; x += 1) {
    if (img.pixels[(y * img.width + x) * 4 + 3] <= 12) continue;
    bounds.minX = min(bounds.minX, x);
    bounds.minY = min(bounds.minY, y);
    bounds.maxX = max(bounds.maxX, x);
    bounds.maxY = max(bounds.maxY, y);
  }
}

function padImageBounds(bounds, img) {
  const x = max(0, bounds.minX - 3);
  const y = max(0, bounds.minY - 3);
  const right = min(img.width - 1, bounds.maxX + 3);
  const bottom = min(img.height - 1, bounds.maxY + 3);
  return { x, y, w: right - x + 1, h: bottom - y + 1 };
}

function fullImageBounds(img) {
  return { x: 0, y: 0, w: img.width, h: img.height };
}
