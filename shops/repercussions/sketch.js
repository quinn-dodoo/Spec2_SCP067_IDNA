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
const CHECKOUT_REFERENCE_VOLUME = 0.12;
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
  const canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent('canvas-holder');
  pixelDensity(Math.min(window.devicePixelRatio || 1, 2));

  hourHandElement = new Image();
  minuteHandElement = new Image();
  secondHandElement = new Image();
  handPivotElement = new Image();
  chaosHourHandElement = new Image();
  chaosMinuteHandElement = new Image();
  chaosSecondHandElement = new Image();
  chaosHandPivotElement = new Image();
  hourHandElement.src = 'hands/artwork-hour.svg';
  minuteHandElement.src = 'hands/artwork-minute.svg';
  secondHandElement.src = 'hands/artwork-second.svg?rev=2';
  handPivotElement.src = 'hands/artwork-pivot.svg';
  chaosHourHandElement.src = 'hands/artwork-hour-chaos.svg';
  chaosMinuteHandElement.src = 'hands/artwork-minute-chaos.svg';
  chaosSecondHandElement.src = 'hands/artwork-second-chaos.svg?rev=2';
  chaosHandPivotElement.src = 'hands/artwork-pivot-chaos.svg';
  canvas.elt.style.cursor = 'default';
  canvas.elt.addEventListener('pointerdown', (event) => {
    const bounds = canvas.elt.getBoundingClientRect();
    const onMinuteHand = handAtPointer(event.clientX - bounds.left, event.clientY - bounds.top) === 'minute';
    artworkMinutePointerStart = onMinuteHand
      ? { pointerId: event.pointerId, x: event.clientX, y: event.clientY }
      : null;
  });
  canvas.elt.addEventListener('pointermove', (event) => {
    const bounds = canvas.elt.getBoundingClientRect();
    updateCanvasCursor(event.clientX - bounds.left, event.clientY - bounds.top);
    if (!artworkMinutePointerStart || artworkMinutePointerStart.pointerId !== event.pointerId) return;
    if (Math.hypot(event.clientX - artworkMinutePointerStart.x, event.clientY - artworkMinutePointerStart.y) < 8) return;
    if (!chaosMode && !artworkBlueChatAdvanced) {
      artworkBlueChatAdvanced = true;
    }
    artworkMinutePointerStart = null;
  });
  const clearArtworkMinutePointer = () => { artworkMinutePointerStart = null; };
  canvas.elt.addEventListener('pointerup', clearArtworkMinutePointer);
  canvas.elt.addEventListener('pointercancel', clearArtworkMinutePointer);
  canvas.elt.addEventListener('pointerleave', () => {
    if (!draggingHand && !draggingGear) canvas.elt.style.cursor = 'default';
  });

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
    playInterfaceSound('open');
  });
  const receptionEntry = document.querySelector('[data-recep-enter]');
  receptionEntry?.addEventListener('click', startReceptionDialogue);
  receptionEntry?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); startReceptionDialogue(); }
  });
  setupInterfaceSounds();
  setupClockTickingSound();
  setupReceptionistVoice();
  setupHamburgerPopup();
  document.querySelector('[data-recep-info]')?.addEventListener('click', openInfoPanel);
  document.querySelector('#recep-screen')?.append(document.querySelector('#info-panel'));

  document.querySelector('[data-back]')?.addEventListener('click', showReception);
  document.querySelector('[data-cart]')?.addEventListener('click', openCartDrawer);
  document.querySelector('[data-info]')?.addEventListener('click', openInfoPanel);
  document.querySelector('[data-info-close]')?.addEventListener('click', closeInfoPanel);
  document.querySelector('[data-cart-close]')?.addEventListener('click', closeCartDrawer);
  document.querySelector('[data-cart-checkout]')?.addEventListener('click', handleCartCheckout);
  document.querySelector('[data-cart-drop]')?.addEventListener('click', dropAllCartItems);
  document.querySelector('[data-consumption-alert-close]')?.addEventListener('click', closeConsumptionAlert);
  document.querySelector('[data-consumption-alert-ok]')?.addEventListener('click', handleConsumptionAlertOk);
  document.querySelector('#cart-items')?.addEventListener('click', handleCartItemAction);
  setupCartDragging();
  setupInfoDragging();
  setupConsumptionAlertDragging();
  setViewMode(viewMode);
  updateStopButton();
  updateCartCount();
  updateCartDrawer();
  startReceptionEntrance();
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

function setupInterfaceSounds() {
  interfaceSounds = {
    hover: { audio: new Audio('assets/ui-hover.wav'), volume: 0.065 },
    open: { audio: new Audio('assets/ui-open.wav'), volume: 0.076 },
    close: { audio: new Audio('assets/ui-close.wav'), volume: 0.087 },
  };
  Object.values(interfaceSounds).forEach(({ audio, volume }) => {
    audio.preload = 'auto';
    audio.volume = volume;
  });
  checkoutConfirmationAudio = new Audio('assets/checkout-confirmation.wav');
  checkoutConfirmationAudio.preload = 'auto';
  checkoutConfirmationAudio.volume = CHECKOUT_REFERENCE_VOLUME;
  cartRemovalAudio = new Audio('assets/trash-sound.wav');
  cartRemovalAudio.preload = 'auto';
  cartRemovalAudio.volume = CART_REMOVAL_VOLUME;

  let hoveredUiSoundIdentity = null;
  document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    if (!shopAudioEnabled) {
      hoveredUiSoundIdentity = null;
      return;
    }
    const button = event.target.closest?.('[data-ui-hover-sound]');
    if (!button) {
      hoveredUiSoundIdentity = null;
      return;
    }
    const cartAction = button.closest('#cart-drawer [data-cart-action]');
    const identity = cartAction
      ? `cart-action:${cartAction.closest('[data-asset]')?.dataset.asset}:${cartAction.dataset.cartAction}`
      : button;
    if (identity === hoveredUiSoundIdentity) return;
    hoveredUiSoundIdentity = identity;
    const cartOrAlertControl = Boolean(button.closest('#cart-drawer, #consumption-alert'));
    playInterfaceSound('hover', cartOrAlertControl);
  });
}

function playCheckoutConfirmationSound() {
  if (!shopAudioEnabled || !checkoutConfirmationAudio) return;
  checkoutConfirmationAudio.currentTime = 0;
  checkoutConfirmationAudio.play().catch(() => {});
}

function playCartRemovalSound() {
  if (!shopAudioEnabled || !cartRemovalAudio) return;
  cartRemovalAudio.currentTime = 0;
  cartRemovalAudio.play().catch(() => {});
}

function setupClockTickingSound() {
  clockTickingAudio = new Audio('assets/clock-tick.wav');
  clockTickingAudio.preload = 'auto';
  clockTickingAudio.loop = false;
  clockTickingAudio.volume = CLOCK_TICK_SPLIT_VOLUME;

  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) return;
  gearWindupAudioContext = new AudioContextConstructor();
  gearWindupAudioGain = gearWindupAudioContext.createGain();
  gearWindupAudioGain.gain.value = GEAR_WINDUP_SPLIT_VOLUME;
  gearWindupAudioGain.connect(gearWindupAudioContext.destination);
  fetch('assets/gear-wind-up-seamless.wav')
    .then((response) => {
      if (!response.ok) throw new Error('Could not load gear wind-up audio');
      return response.arrayBuffer();
    })
    .then((buffer) => gearWindupAudioContext.decodeAudioData(buffer))
    .then((buffer) => {
      gearWindupAudioBuffer = buffer;
      startGearWindupAudio();
    })
    .catch((error) => console.error(error));
}

function syncClockTickingSound() {
  if (!clockTickingAudio) return;
  const artworkIsVisible = !document.querySelector('#artwork-screen')?.hidden;
  clockTickingAudio.volume = viewMode === 'front'
    ? CLOCK_TICK_FRONT_VOLUME
    : CLOCK_TICK_SPLIT_VOLUME;
  if (!artworkIsVisible || !shopAudioEnabled || isCartDrawerOpen()) {
    if (clockTickTimer !== null) {
      clearInterval(clockTickTimer);
      clockTickTimer = null;
    }
    clockTickIntervalMs = 0;
    clockTickingAudio.pause();
    stopGearWindupAudio();
    return;
  }

  const clockCanTick = viewMode !== 'back';
  if (!clockCanTick) {
    if (clockTickTimer !== null) {
      clearInterval(clockTickTimer);
      clockTickTimer = null;
    }
    clockTickIntervalMs = 0;
    clockTickingAudio.pause();
  } else if (clockTickTimer === null) {
    clockTickLastAt = performance.now();
    clockTickIntervalMs = 1000 / getCurrentClockTickRate();
    clockTickNextAt = clockTickLastAt + clockTickIntervalMs;
    clockTickTimer = window.setInterval(() => {
      const now = performance.now();
      if (now < clockTickNextAt) return;
      clockTickingAudio.currentTime = 0;
      clockTickingAudio.play().catch(() => {});
      clockTickLastAt = now;
      clockTickIntervalMs = 1000 / getCurrentClockTickRate();
      clockTickNextAt = clockTickLastAt + clockTickIntervalMs;
    }, 16);
  } else {
    const now = performance.now();
    const progress = Math.min(0.98, Math.max(0, (now - clockTickLastAt) / clockTickIntervalMs));
    clockTickIntervalMs = 1000 / getCurrentClockTickRate();
    clockTickNextAt = now + clockTickIntervalMs * (1 - progress);
    clockTickLastAt = clockTickNextAt - clockTickIntervalMs;
  }

  const gearBaseRate = (chaosMode ? GEAR_WINDUP_CHAOS_RATE : 1) * draggedGearAudioRateFactor;
  const gearBaseVolume = (viewMode === 'back'
    ? GEAR_WINDUP_BACK_VOLUME
    : GEAR_WINDUP_SPLIT_VOLUME) * (chaosMode ? GEAR_WINDUP_CHAOS_VOLUME_SCALE : 1);
  if (gearWindupAudioGain) gearWindupAudioGain.gain.setTargetAtTime(
    gearBaseVolume,
    gearWindupAudioContext.currentTime,
    0.03,
  );
  if (gearWindupAudioSource) gearWindupAudioSource.playbackRate.setTargetAtTime(
    gearBaseRate,
    gearWindupAudioContext.currentTime,
    0.03,
  );
  if (viewMode === 'front') {
    stopGearWindupAudio();
    return;
  }
  gearWindupStartRequested = true;
  startGearWindupAudio();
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
  if (
    !gearWindupStartRequested
    || !gearWindupAudioContext
    || gearWindupAudioSource
    || gearWindupStarting
  ) return;
  gearWindupStarting = true;
  const resumeAudio = gearWindupAudioContext.state === 'suspended'
    ? gearWindupAudioContext.resume()
    : Promise.resolve();
  resumeAudio.then(() => {
    gearWindupStarting = false;
    if (!gearWindupStartRequested || !gearWindupAudioBuffer || gearWindupAudioSource) return;
    const source = gearWindupAudioContext.createBufferSource();
    source.buffer = gearWindupAudioBuffer;
    source.loop = true;
    source.loopStart = 0;
    source.loopEnd = gearWindupAudioBuffer.duration;
    source.playbackRate.value = (chaosMode ? GEAR_WINDUP_CHAOS_RATE : 1) * draggedGearAudioRateFactor;
    source.connect(gearWindupAudioGain);
    source.start();
    gearWindupAudioSource = source;
  }).catch(() => {
    gearWindupStarting = false;
  });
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
  sound.audio.play().catch(() => {});
}

function setupReceptionistVoice() {
  receptionistVoiceElement = document.querySelector('#receptionist-voice');
  if (!receptionistVoiceElement) return;
  receptionistVoiceElement.preload = 'auto';
  receptionistVoiceElement.loop = true;
  receptionistVoiceElement.volume = 0.15;

  const resumeVoiceFromGesture = () => {
    if (receptionistDialogueIsTyping && shopAudioEnabled && (receptionistVoiceNeedsGesture || receptionistVoiceElement.paused)) {
      setReceptionistSpeaking(true);
    }
  };
  document.addEventListener('pointerdown', resumeVoiceFromGesture, true);
  document.addEventListener('keydown', resumeVoiceFromGesture, true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) setReceptionistSpeaking(false);
    else if (receptionistDialogueIsTyping) setReceptionistSpeaking(true);
  });
}

// Call this while the receptionist's dialogue is being typed, then pass false
// when the line finishes. The voice bed is the same pitched shopkeeper voice
// used by Wishify and stays silent until a dialogue line is added.
function setReceptionistSpeaking(isSpeaking) {
  if (!receptionistVoiceElement) return;
  if (!isSpeaking || !shopAudioEnabled) {
    receptionistVoiceElement.pause();
    receptionistVoiceElement.currentTime = 0;
    receptionistVoiceNeedsGesture = false;
    return;
  }
  if (receptionistVoiceElement.paused) {
    receptionistVoiceElement.play().then(() => {
      receptionistVoiceNeedsGesture = false;
    }).catch(() => {
      receptionistVoiceNeedsGesture = true;
    });
  }
}
window.setReceptionistSpeaking = setReceptionistSpeaking;

function setupHamburgerPopup() {
  const popup = document.querySelector('#hamburger-popup');
  const card = popup?.querySelector('.hamburger-popup-card');
  const soundToggle = popup?.querySelector('[data-sound-toggle]');
  if (!popup || !card || !soundToggle) return;
  setupHamburgerDragging(popup, card);

  let soundEnabled = true;
  let soundHovered = false;
  const soundImage = soundToggle.querySelector('.sound-toggle-image');
  const updateSound = () => {
    shopAudioEnabled = soundEnabled;
    const action = soundEnabled ? 'off' : 'on';
    soundToggle.textContent = `Sound ${action}`;
    soundToggle.setAttribute('aria-label', `Sound ${action}`);
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    if (soundImage) soundImage.src = `assets/sound-${action}${soundHovered ? '-hover' : ''}.svg`;
    document.querySelectorAll('audio, video').forEach((media) => {
      media.muted = !soundEnabled;
    });
    if (typeof getAudioContext === 'function' && typeof masterVolume === 'function') {
      masterVolume(soundEnabled ? 1 : 0, 0.05);
    }
    syncClockTickingSound();
  };

  document.querySelectorAll('[data-menu], [data-recep-menu]').forEach((button) => {
    button.addEventListener('click', () => {
      if (popup.hidden) playInterfaceSound('open');
      card.style.position = 'relative';
      card.style.left = '';
      card.style.top = '';
      card.style.right = '';
      card.style.transform = '';
      popup.hidden = false;
    });
  });
  popup.querySelectorAll('[data-hamburger-close]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!popup.hidden) playInterfaceSound('close');
      popup.hidden = true;
    });
  });
  soundToggle.addEventListener('pointerenter', () => { soundHovered = true; updateSound(); });
  soundToggle.addEventListener('pointerleave', () => { soundHovered = false; updateSound(); });
  soundToggle.addEventListener('focus', () => { soundHovered = true; updateSound(); });
  soundToggle.addEventListener('blur', () => { soundHovered = false; updateSound(); });
  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    updateSound();
  });
  popup.querySelector('[data-landing-page]')?.addEventListener('click', () => {
    if (!popup.hidden) playInterfaceSound('close');
    popup.hidden = true;
    showReception();
  });
  updateSound();
}

function setupHamburgerDragging(popup, card) {
  const handle = popup.querySelector('.hamburger-popup-header');
  if (!handle) return;

  handle.addEventListener('pointerdown', (event) => {
    if (event.target.closest('.hamburger-popup-close')) return;
    const bounds = card.getBoundingClientRect();
    cartDragState = {
      pointerId: event.pointerId,
      offsetX: event.clientX - bounds.left,
      offsetY: event.clientY - bounds.top,
    };
    card.style.position = 'fixed';
    card.style.left = `${bounds.left}px`;
    card.style.top = `${bounds.top}px`;
    card.style.right = 'auto';
    card.style.transform = 'none';
    handle.setPointerCapture?.(event.pointerId);
  });

  handle.addEventListener('pointermove', (event) => {
    if (!cartDragState || cartDragState.pointerId !== event.pointerId) return;
    const maxLeft = Math.max(0, window.innerWidth - card.offsetWidth);
    const maxTop = Math.max(0, window.innerHeight - card.offsetHeight);
    card.style.left = `${constrain(event.clientX - cartDragState.offsetX, 0, maxLeft)}px`;
    card.style.top = `${constrain(event.clientY - cartDragState.offsetY, 0, maxTop)}px`;
  });

  const stopDragging = (event) => {
    if (cartDragState?.pointerId === event.pointerId) cartDragState = null;
  };
  handle.addEventListener('pointerup', stopDragging);
  handle.addEventListener('pointercancel', stopDragging);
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
    startReceptionDialogue();
  };
  receptionist.addEventListener('animationend', (event) => {
    if (event.animationName === 'receptionist-slide-in') finishEntrance();
  }, { once: true });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    receptionist.classList.add('is-arrived');
  }));
  setTimeout(finishEntrance, 4200);
}

const RECEPTION_WELCOME_MESSAGE = 'Welcome! I’ve seen you visit quite a few shops along the street and buy quite a bit. That must have cost a lot, huh?';
const RECEPTION_IMPACT_MESSAGE = 'Buying so much can affect more than how you define yourself and what’s in your wallet. It can affect a lot more. Want to find out how?';
let receptionistDialogueToken = 0;

function clearReceptionDialogue() {
  receptionistDialogueToken += 1;
  clearTimeout(receptionSequenceTimer);
  receptionSequenceTimer = null;
  receptionistDialogueIsTyping = false;
  clearTimeout(receptionChatTimer);
  receptionChatTimer = null;
  setReceptionistSpeaking(false);
  const dialogue = document.querySelector('#recep-dialogue');
  const text = document.querySelector('#recep-dialogue-text');
  const replies = document.querySelector('#recep-dialogue-replies');
  if (dialogue) dialogue.hidden = true;
  if (text) {
    text.removeAttribute('data-writing');
    text.setAttribute('aria-busy', 'false');
  }
  if (replies) replies.replaceChildren();
}

function typeReceptionDialogue(message, onComplete) {
  clearTimeout(receptionChatTimer);
  clearTimeout(receptionSequenceTimer);
  receptionSequenceTimer = null;
  const dialogue = document.querySelector('#recep-dialogue');
  const text = document.querySelector('#recep-dialogue-text');
  const replies = document.querySelector('#recep-dialogue-replies');
  if (!dialogue || !text || !replies) return;

  const token = ++receptionistDialogueToken;
  dialogue.hidden = false;
  replies.replaceChildren();
  text.textContent = '';
  text.dataset.writing = '';
  text.setAttribute('aria-busy', 'true');
  receptionistDialogueIsTyping = true;
  setReceptionistSpeaking(true);
  let index = 0;

  const typeNextCharacter = () => {
    if (token !== receptionistDialogueToken) return;
    if (index >= message.length) {
      text.removeAttribute('data-writing');
      text.setAttribute('aria-busy', 'false');
      receptionChatTimer = null;
      receptionistDialogueIsTyping = false;
      setReceptionistSpeaking(false);
      onComplete?.();
      return;
    }

    const character = message[index++];
    text.textContent += character;
    const punctuationPause = /[.!?…]/.test(character) ? 135 : /[,;]/.test(character) ? 75 : 0;
    receptionChatTimer = setTimeout(typeNextCharacter, 25 + punctuationPause);
  };

  typeNextCharacter();
}

function addReceptionReply(label, action) {
  const replies = document.querySelector('#recep-dialogue-replies');
  if (!replies) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'recep-dialogue-reply hamburger-popup-pill';
  button.textContent = label;
  button.addEventListener('click', action);
  replies.append(button);
  // Avoid treating the button's first appearance under a stationary pointer
  // as a real hover. It can still play the hover sound after the pointer leaves
  // and returns.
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
  clockEpochMillis = millis();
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
  setViewMode('front');
  artworkBlueChatAdvanced = false;
  artworkMinutePointerStart = null;
  syncClockTickingSound();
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

function draw() {
  if (document.querySelector('#artwork-screen')?.hidden) return;

  drawStyleguideBackground();

  const layout = getClockLayout();
  clockRadius = layout.radius;
  const rotations = getHandRotations();
  checkHourSelection(rotations.hour);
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
  const backgroundImage = chaosMode ? chaosBackgroundImage : styleguideBackground;
  const backgroundTop = Math.min(width * 0.0375, height * 0.066667);
  if (backgroundImage) {
    image(backgroundImage, 0, backgroundTop, width, height - backgroundTop);
    return;
  }
  const gradient = drawingContext.createLinearGradient(0, backgroundTop, 0, height);
  gradient.addColorStop(0, '#ffdc00');
  gradient.addColorStop(0.42, '#fff3a8');
  gradient.addColorStop(1, '#ffffff');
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
              <button type="button" class="cart-quantity-control" data-ui-hover-sound data-cart-action="decrease" aria-label="Decrease quantity">−</button>
              <span>${quantity}</span>
              <button type="button" class="cart-quantity-control" data-ui-hover-sound data-cart-action="increase" aria-label="Increase quantity">+</button>
            </div>
          </div>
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
  if (action === 'increase') {
    const product = products.find((item) => item.asset === asset);
    if (product) {
      playCheckoutConfirmationSound();
      purchasedGoods.push(product);
    }
  } else if (action === 'decrease') {
    playCartRemovalSound();
    const index = purchasedGoods.findIndex((product) => product.asset === asset);
    if (index >= 0) purchasedGoods.splice(index, 1);
  }
  cartCount = purchasedGoods.length;
  updateCartCount();
  updateCartDrawer();
  checkChaosCartThreshold();
  const checkoutStatus = document.querySelector('#cart-checkout-status');
  if (checkoutStatus) checkoutStatus.hidden = true;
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
  if (!panel || !handle) return;

  handle.addEventListener('pointerdown', (event) => {
    if (event.target.closest('[data-info-close]')) return;
    const bounds = panel.getBoundingClientRect();
    cartDragState = {
      pointerId: event.pointerId,
      offsetX: event.clientX - bounds.left,
      offsetY: event.clientY - bounds.top,
    };
    panel.style.left = `${bounds.left}px`;
    panel.style.top = `${bounds.top}px`;
    panel.style.right = 'auto';
    panel.style.transform = 'none';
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
    drawer.style.left = `${bounds.left}px`;
    drawer.style.top = `${bounds.top}px`;
    drawer.style.right = 'auto';
    drawer.style.transform = 'none';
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
  syncClockTickingSound();

  document.querySelectorAll('#view-controls [data-view]').forEach((button) => {
    const isActive = button.dataset.view === viewMode;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

function resetProjectState({ playCartCloseSound = true } = {}) {
  clockEpochMillis = millis();
  randomizeClockFace();
  clockStars = [];
  nextStarSpawnAt = 0;
  randomizeBaseGears();
  flyingGoods = [];
  cartCount = 0;
  purchasedGoods = [];
  updateCartCount();
  updateCartDrawer();
  const checkoutStatus = document.querySelector('#cart-checkout-status');
  if (checkoutStatus) checkoutStatus.hidden = true;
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
  handDragLastPointerAngle = null;
  handDragAccumulated = 0;
  dragAudioLastEventAt = 0;
  draggedSecondAudioRateFactor = 1;
  draggedGearAudioRateFactor = 1;
  handDragStartRotations = { hour: 0, minute: 0, second: 0 };
  syncClockTickingSound();
  clockStopped = false;
  frozenRotations = { hour: 0, minute: 0 };
  secondRotationOffset = 0;
  chaosSecondOffset = 0;
  frozenSecondRotation = 0;
  frozenChaosProducts = [];
  closeCartDrawer(playCartCloseSound);
  hideConsumptionAlert();
  consumptionAlertShown = false;
  updateStopButton();

  ['hour', 'minute'].forEach((hand) => {
    manualRotations[hand] = null;
    rotationOffsets[hand] = 0;
  });
  manualRotations.second = null;
}

function toggleClockStopped() {
  if (!clockStopped) {
    frozenRotations = getHandRotations();
    frozenSecondRotation = getSecondRotation();
    frozenChaosProducts = products.map((_, index) => getChaosProduct(index));
    clockStopped = true;
  } else {
    const elapsedSeconds = getClockElapsedSeconds();
    ['hour', 'minute'].forEach((hand) => {
      const automaticBase = chaosMode
        ? getChaosAutomaticRotation(hand, elapsedSeconds)
        : getAutomaticRotation(hand, elapsedSeconds);
      rotationOffsets[hand] += frozenRotations[hand] - automaticBase;
    });
    if (chaosMode) {
      chaosSecondOffset = frozenSecondRotation
        - SECOND_TURNS_PER_MINUTE * getChaosAutomaticRotation('minute', elapsedSeconds);
    } else {
      secondRotationOffset = frozenSecondRotation - elapsedSeconds * TWO_PI / SECOND_PERIOD_SECONDS;
    }
    clockStopped = false;
  }
  updateStopButton();
}

function showConsumptionAlert(
  alertMessage = CONSUMPTION_ALERT_MESSAGE,
  { force = false, okAction = 'close', playOpenSound = true } = {},
) {
  if (consumptionAlertShown && !force) return;
  const alert = document.querySelector('#consumption-alert');
  const message = document.querySelector('#consumption-alert-message');
  if (!alert || !message) return;

  const wasHidden = alert.hidden;
  consumptionAlertShown = true;
  alert.style.left = '50%';
  alert.style.top = '50%';
  alert.style.right = 'auto';
  alert.style.transform = 'translate(-50%, -50%)';
  alert.dataset.okAction = okAction;
  alert.hidden = false;
  if (wasHidden && playOpenSound) playInterfaceSound('open');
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
  const alert = document.querySelector('#consumption-alert');
  const handle = alert?.querySelector('[data-consumption-alert-drag-handle]');
  if (!alert || !handle) return;

  handle.addEventListener('pointerdown', (event) => {
    if (event.target.closest('[data-consumption-alert-close]')) return;
    const bounds = alert.getBoundingClientRect();
    consumptionAlertDragState = {
      pointerId: event.pointerId,
      offsetX: event.clientX - bounds.left,
      offsetY: event.clientY - bounds.top,
    };
    alert.style.left = `${bounds.left}px`;
    alert.style.top = `${bounds.top}px`;
    alert.style.right = 'auto';
    alert.style.transform = 'none';
    handle.setPointerCapture?.(event.pointerId);
  });

  handle.addEventListener('pointermove', (event) => {
    if (!consumptionAlertDragState || consumptionAlertDragState.pointerId !== event.pointerId) return;
    const maxLeft = Math.max(0, window.innerWidth - alert.offsetWidth);
    const maxTop = Math.max(0, window.innerHeight - alert.offsetHeight);
    alert.style.left = `${constrain(event.clientX - consumptionAlertDragState.offsetX, 0, maxLeft)}px`;
    alert.style.top = `${constrain(event.clientY - consumptionAlertDragState.offsetY, 0, maxTop)}px`;
    alert.style.right = 'auto';
  });

  const stopDragging = (event) => {
    if (consumptionAlertDragState?.pointerId === event.pointerId) consumptionAlertDragState = null;
  };
  handle.addEventListener('pointerup', stopDragging);
  handle.addEventListener('pointercancel', stopDragging);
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

  for (let i = 0; i < CLOCK_HOURS; i++) {
    const angle = -Math.PI / 2 + i * TWO_PI / CLOCK_HOURS;
    const numericSlot = isNumericSlot(i);
    const position = productPosition(cx, cy, r, angle, numericSlot ? 0.82 : GOODS_RADIUS_FACTOR);
    const wobble = getChaosWobble(i);
    if (numericSlot) {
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

  drawHands(cx, cy, r, rotations.hour, rotations.minute, getSecondRotation());
}

function drawClockStars(cx, cy, r) {
  const now = millis();
  const activeStarImages = chaosMode ? chaosStarImages : starImages;
  clockStars = clockStars.filter((star) => now - star.bornAt < star.lifetime);
  const maxStars = chaosMode ? 16 : 9;
  if (now >= nextStarSpawnAt && clockStars.length < maxStars) {
    const star = createClockStar(now);
    if (star) clockStars.push(star);
    nextStarSpawnAt = now + (chaosMode ? random(160, 300) : random(550, 950));
  }

  push();
  imageMode(CENTER);
  clockStars.forEach((star) => {
    const imageAsset = activeStarImages[star.imageIndex];
    if (!imageAsset?.width) return;
    image(imageAsset, cx + star.x * r, cy + star.y * r, star.size * r, star.size * r);
  });
  pop();
}

function createClockStar(now) {
  const size = random(0.065, 0.14);
  const maxRadius = min(0.8, PINK_RING_RADIUS_FACTOR - size / 2 - 0.025);
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const angle = random(TWO_PI);
    const distance = random(0.2, maxRadius);
    const x = cos(angle) * distance;
    const y = sin(angle) * distance;
    const nearHourSlot = Array.from({ length: CLOCK_HOURS }, (_, index) => index).some((index) => {
      const slotAngle = -HALF_PI + index * TWO_PI / CLOCK_HOURS;
      const slotRadius = isNumericSlot(index) ? 0.82 : GOODS_RADIUS_FACTOR;
      return Math.hypot(x - cos(slotAngle) * slotRadius, y - sin(slotAngle) * slotRadius) < 0.15 + size / 2;
    });
    const nearStar = clockStars.some((star) =>
      Math.hypot(x - star.x, y - star.y) < (size + star.size) / 2 + 0.035);
    if (nearHourSlot || nearStar) continue;
    const imageIndex = [0, 1, 1, 2, 2, 2][floor(random(6))];
    return {
      x, y, size, imageIndex, bornAt: now,
      lifetime: chaosMode ? random(2300, 4000) : random(4000, 6500),
    };
  }
  return null;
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

function maxGearCenterDistance(size, margin = 0) {
  return PINK_RING_RADIUS_FACTOR - size * 1.075 - margin;
}

function randomizeBaseGears() {
  const positions = [
    [-0.58, -0.50], [-0.16, -0.58], [0.33, -0.47],
    [-0.52, -0.08], [-0.04, -0.16], [0.55, 0.02],
    [-0.48, 0.42], [0.04, 0.50], [0.49, 0.42],
  ];

  baseGearSeeds = positions.map(([x, y], index) => {
    const size = random(0.18, 0.22);
    const distance = Math.hypot(x, y);
    const scale = Math.min(1, maxGearCenterDistance(size, GEAR_REST_MARGIN_FACTOR) / distance);
    return {
      x: x * scale,
      y: y * scale,
      size,
      direction: index % 2 === 0 ? 1 : -1,
      assetIndex: floor(random(gearAssets.length)),
    };
  });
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

function drawClockFaceSvg(cx, cy, r) {
  const faceImage = chaosMode ? chaosClockFaceImage : clockFaceImage;
  if (!faceImage) return;
  const diameter = r * 2.02;
  push();
  imageMode(CENTER);
  image(faceImage, cx, cy, diameter, diameter * (745 / 746));
  pop();
}

function productPosition(cx, cy, r, angle, radiusFactor = 0.82) {
  const goodsRadius = r * radiusFactor;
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

  const elapsedSeconds = getClockElapsedSeconds();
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

function angularDistance(first, second) {
  let difference = (first - second + Math.PI) % TWO_PI;
  if (difference < 0) difference += TWO_PI;
  return Math.abs(difference - Math.PI);
}

function handAtPointer(pointerX = mouseX, pointerY = mouseY) {
  if (viewMode === 'back' || clockStopped) return null;

  const center = getClockCenter();
  const dx = pointerX - center.x;
  const dy = pointerY - center.y;
  const distance = Math.hypot(dx, dy);
  const pointerAngle = Math.atan2(dy, dx);
  const rotations = getHandRotations();
  const candidates = [
    {
      name: 'hour',
      angle: rotations.hour - HALF_PI,
      length: clockRadius * HOUR_HAND_LENGTH_FACTOR,
    },
    {
      name: 'minute',
      angle: rotations.minute,
      length: clockRadius * MINUTE_HAND_LENGTH_FACTOR,
    },
    {
      name: 'second',
      angle: getSecondRotation() - HALF_PI,
      length: clockRadius * SECOND_HAND_LENGTH_FACTOR,
    },
  ];

  return candidates
    .map((hand) => {
      const difference = angularDistance(pointerAngle, hand.angle);
      return {
        ...hand,
        along: distance * cos(difference),
        across: distance * sin(difference),
      };
    })
    .filter((hand) => (
      distance > clockRadius * 0.1
      && hand.along >= 0
      && hand.along <= hand.length + clockRadius * 0.04
      && hand.across <= max(7, clockRadius * 0.045)
    ))
    .sort((first, second) => first.across - second.across || first.length - second.length)[0]?.name || null;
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

  const center = getClockCenter();
  const pointerAngle = Math.atan2(mouseY - center.y, mouseX - center.x);
  const now = performance.now();
  if (handDragLastPointerAngle !== null) {
    let delta = pointerAngle - handDragLastPointerAngle;
    if (delta > Math.PI) delta -= TWO_PI;
    if (delta < -Math.PI) delta += TWO_PI;
    handDragAccumulated += delta;

    const elapsedSeconds = Math.max(0.008, Math.min(0.1, (now - dragAudioLastEventAt) / 1000));
    const selectedHandRatio = HAND_DRAG_RATIOS[draggingHand];
    const secondHandSpeed = Math.abs(delta) * HAND_DRAG_RATIOS.second / selectedHandRatio / elapsedSeconds;
    const gearDriveSpeed = Math.abs(delta) * 3.35 / selectedHandRatio / elapsedSeconds;
    const secondTarget = getDragAudioRateFactor(secondHandSpeed);
    const gearTarget = getDragAudioRateFactor(gearDriveSpeed);
    draggedSecondAudioRateFactor += (secondTarget - draggedSecondAudioRateFactor) * 0.48;
    draggedGearAudioRateFactor += (gearTarget - draggedGearAudioRateFactor) * 0.48;
    syncClockTickingSound();
  }
  handDragLastPointerAngle = pointerAngle;
  dragAudioLastEventAt = now;

  ['hour', 'minute', 'second'].forEach((hand) => {
    manualRotations[hand] = handDragStartRotations[hand]
      + handDragAccumulated * HAND_DRAG_RATIOS[hand] / HAND_DRAG_RATIOS[draggingHand];
  });
}

function resumeAutomaticHandsFromCurrentPosition() {
  if (manualRotations.hour === null && manualRotations.minute === null && manualRotations.second === null) return;
  if (clockStopped) {
    frozenRotations = {
      hour: manualRotations.hour ?? frozenRotations.hour,
      minute: manualRotations.minute ?? frozenRotations.minute,
    };
    frozenSecondRotation = manualRotations.second ?? frozenSecondRotation;
  } else {
    const elapsedSeconds = getClockElapsedSeconds();
    ['hour', 'minute'].forEach((hand) => {
      if (manualRotations[hand] === null) return;
      const automaticBase = chaosMode
        ? getChaosAutomaticRotation(hand, elapsedSeconds)
        : getAutomaticRotation(hand, elapsedSeconds);
      rotationOffsets[hand] += manualRotations[hand] - automaticBase;
    });
    if (manualRotations.second !== null) {
      if (chaosMode) {
        chaosSecondOffset = manualRotations.second
          - SECOND_TURNS_PER_MINUTE * getChaosAutomaticRotation('minute', elapsedSeconds);
      } else {
        secondRotationOffset = manualRotations.second - elapsedSeconds * TWO_PI / SECOND_PERIOD_SECONDS;
      }
    }
  }
  ['hour', 'minute', 'second'].forEach((hand) => {
    manualRotations[hand] = null;
  });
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

function triggerGoodSelectionAtIndex(selectedIndex) {
  const selectedProduct = clockGoods[selectedIndex];
  if (!selectedProduct) return;
  // A clock-hand selection plays the checkout sound unless the cart is open.
  const artworkIsVisible = !document.querySelector('#artwork-screen')?.hidden;
  if (artworkIsVisible && !isCartDrawerOpen()) playCheckoutConfirmationSound();

  const center = getClockCenter();
  const selectedAngle = -HALF_PI + selectedIndex * TWO_PI / CLOCK_HOURS;
  const selectedPosition = productPosition(center.x, center.y, clockRadius, selectedAngle, GOODS_RADIUS_FACTOR);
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
  if (BASE_GEAR_COUNT + extraGearSeeds.length + chaosGearSeeds.length < MAX_GEAR_COUNT) {
    extraGearSeeds.push(createExtraGearSeed(cartCount - 1));
  }
  checkChaosCartThreshold();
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
  rotationOffsets.hour = 0;
}

function enterChaosMode() {
  const currentRotations = getHandRotations();
  const currentSecondRotation = getSecondRotation();
  chaosMode = true;
  syncClockTickingSound();
  nextStarSpawnAt = 0;

  speedMultiplier = CHAOS_SPEED_MULTIPLIER;
  const elapsedSeconds = getClockElapsedSeconds();
  ['hour', 'minute'].forEach((hand) => {
    rotationOffsets[hand] += currentRotations[hand] - getChaosAutomaticRotation(hand, elapsedSeconds);
  });
  chaosSecondOffset = currentSecondRotation
    - SECOND_TURNS_PER_MINUTE * getChaosAutomaticRotation('minute', elapsedSeconds);
  chaosWobbleSeeds = Array.from({ length: CLOCK_HOURS }, () => ({
    amplitude: random(0.045, 0.14),
    frequency: random(0.75, 1.65),
    phase: random(TWO_PI),
    holdFrames: floor(random(3, 8)),
    canRotate: random() > 0.45,
    rotationAmount: random(0.06, 0.18),
  }));
  manualRotations.hour = null;
  manualRotations.minute = null;
  manualRotations.second = null;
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
  if (!draggingHand) {
    draggingGear = viewMode !== 'front' ? gearAtPointer() : null;
    if (!draggingGear) return true;
    const canvas = document.querySelector('canvas');
    if (canvas) canvas.style.cursor = 'grabbing';
    moveDraggedGear();
    return false;
  }

  const rotations = getHandRotations();
  handDragStartRotations = {
    hour: rotations.hour,
    minute: rotations.minute,
    second: getSecondRotation(),
  };
  const center = getClockCenter();
  handDragLastPointerAngle = Math.atan2(mouseY - center.y, mouseX - center.x);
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
  draggingHand = null;
  draggingGear = null;
  handDragLastPointerAngle = null;
  handDragAccumulated = 0;
  handDragStartRotations = { hour: 0, minute: 0, second: 0 };
  draggedSecondAudioRateFactor = 1;
  draggedGearAudioRateFactor = 1;
  syncClockTickingSound();
  updateCanvasCursor(mouseX, mouseY);
  return false;
}

function gearAtPointer(pointerX = mouseX, pointerY = mouseY) {
  const center = getClockLayout().back;
  const normalizedX = (pointerX - center.x) / clockRadius;
  const normalizedY = (pointerY - center.y) / clockRadius;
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
  const gear = draggingGear.gear;
  const maxDistance = maxGearCenterDistance(gear.size);
  const distance = min(maxDistance, max(0.12, Math.hypot(normalizedX, normalizedY)));
  const angle = Math.atan2(normalizedY, normalizedX);

  if (draggingGear.type === 'base') {
    const baseDistance = min(maxDistance, Math.hypot(normalizedX, normalizedY));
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
  const markerSize = r * 0.28;
  const angle = -HALF_PI + hourIndex * TWO_PI / CLOCK_HOURS;
  const position = productPosition(cx, cy, r, angle, GOODS_RADIUS_FACTOR);
  drawSelectionMarker(position.x, position.y, markerSize, SELECTION_MARKER_COLOUR);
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

function drawHands(cx, cy, r, hourRotation, minuteRotation, secondRotation) {
  const hourAsset = chaosMode ? chaosHourHandElement : hourHandElement;
  const minuteAsset = chaosMode ? chaosMinuteHandElement : minuteHandElement;
  const secondAsset = chaosMode ? chaosSecondHandElement : secondHandElement;
  const pivotAsset = chaosMode ? chaosHandPivotElement : handPivotElement;
  drawSvgHand(hourAsset, cx, cy, 2.00027, 85.0417, 52.5709, 2.00026,
    r * HOUR_HAND_LENGTH_FACTOR, hourRotation, -HALF_PI);
  drawSvgHand(minuteAsset, cx, cy, 53.9396, 133.763, 1.50038, 1.50042,
    r * MINUTE_HAND_LENGTH_FACTOR, minuteRotation, 0);
  drawSvgHand(secondAsset, cx, cy, 44.9, 122.36514, 140.258, 1.00007,
    r * SECOND_HAND_LENGTH_FACTOR, secondRotation, -HALF_PI);

  const pivotSize = r * (15 / 373);
  if (pivotAsset?.complete && pivotAsset.naturalWidth) {
    drawingContext.drawImage(pivotAsset, cx - pivotSize / 2, cy - pivotSize / 2, pivotSize, pivotSize);
  }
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
