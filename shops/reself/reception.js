const canvas = document.getElementById('reception-canvas');
const ctx = canvas.getContext('2d');
const marqueeCanvas = document.getElementById('marquee-canvas');
const marqueeCtx = marqueeCanvas.getContext('2d');
const burstChatOverlay = document.getElementById('burst-chat-overlay');
const burstChatMessage = document.getElementById('burst-chat-message');
const burstChatYes = document.getElementById('burst-chat-yes');
const burstChatNo = document.getElementById('burst-chat-no');
const boxchatConfetti = document.getElementById('boxchat-confetti');
const receptionIntro = document.getElementById('reception-intro');
const receptionIntroParagraph = receptionIntro.querySelector('p');
const receptionIntroText = receptionIntroParagraph.textContent.trim();
const hostBarkingAudio = new Audio('sounds/host-barking.wav');
hostBarkingAudio.preload = 'auto';
hostBarkingAudio.loop = true;
hostBarkingAudio.volume = 1;
const receptionBackgroundAudio = new Audio('sounds/sparkle-sound.wav');
receptionBackgroundAudio.preload = 'auto';
receptionBackgroundAudio.loop = false;
receptionBackgroundAudio.volume = 0.2;
const popUpAudio = new Audio('sounds/skip-sound.wav');
popUpAudio.preload = 'auto';
const coinDroppingAudio = new Audio('sounds/coin-dropping.wav');
coinDroppingAudio.preload = 'auto';
const boxchatButtonAudio = new Audio('sounds/pop-up-sound2.wav');
boxchatButtonAudio.preload = 'auto';
let loadedSceneImages = null;
let hoveredHolder = -1;
let draggingHolder = -1;
let dragPoint = null;
const pickedIdentityObjects = [];
let transitionStarted = false;
let isLeavingReception = false;
let receptionToys = [];
let receptionArtboardPool = [];
let factoryBeltOffset = 0;
let factoryBeltLastTime = 0;
let bagShakeStartedAt = 0;
let bagBurstStartedAt = 0;
let bagConfetti = [];
let bagPriceShownAt = 0;
let bagPriceAmount = null;
let yesHoverConfettiPlayed = false;
let receptionistEntranceStartedAt = 0;
let messengerBagEntranceStartedAt = 0;
let receptionistIntroActive = true;
let receptionistIntroVisible = false;
let receptionistIsTalking = false;
let receptionistTalkStartedAt = 0;
let deferredHandPointer = null;
let receptionistIntroTimer = null;
let receptionistIntroTypingTimer = null;
const FACTORY_BELT_SPEED = 90;
const FACTORY_X = 1196;
const FACTORY_Y = 55;
const FACTORY_WIDTH = 724;
// Match the repeating belt pitch to the regular spacing between adjacent holders.
const SHELF_GROUP_WIDTH = 1130;
const holderPrices = Array.from({ length: 10 }, () => Math.floor(Math.random() * 271) + 80);
const receptionistWrist = { x: 1540, y: 560 };
const handTarget = { ...receptionistWrist };
const BAG_CONFETTI_COLORS = ['#f000a8', '#7600ed', '#ABE60F', '#ffdc00', '#ffffff'];
const BURST_CHAT_TEXT = 'You have reached the maximum about the things you bought. Now we will be able to generate your DNA based on what you get. Do you want to try?';

function startReceptionBackgroundSound() {
  receptionBackgroundAudio.play().catch(() => {
    // Retry after the visitor's first interaction if the browser blocks autoplay.
    window.addEventListener('pointerdown', () => receptionBackgroundAudio.play().catch(() => {}), { once: true });
  });
}

window.addEventListener('load', () => window.setTimeout(startReceptionBackgroundSound, 700), { once: true });

function wrapChatText(text, maxWidth, font) {
  const measureCanvas = document.createElement('canvas');
  const measureContext = measureCanvas.getContext('2d');
  measureContext.font = font;
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && measureContext.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function typeChatLines(element, text, interval, holdBetweenLines = 240) {
  const style = getComputedStyle(element);
  const maxWidth = Math.max(1, element.clientWidth);
  const lines = wrapChatText(text, maxWidth, style.font);
  let lineIndex = 0;
  let characterIndex = 0;
  const typeNextCharacter = () => {
    const line = lines[lineIndex];
    element.textContent = line.slice(0, ++characterIndex);
    if (characterIndex < line.length) {
      receptionistIntroTypingTimer = window.setTimeout(typeNextCharacter, interval);
    } else if (++lineIndex < lines.length) {
      receptionistIntroTypingTimer = window.setTimeout(() => {
        element.textContent = '';
        characterIndex = 0;
        typeNextCharacter();
      }, holdBetweenLines);
    }
  };
  typeNextCharacter();
}

function showReceptionistIntro() {
  window.clearTimeout(receptionistIntroTimer);
  window.clearTimeout(receptionistIntroTypingTimer);
  receptionistIntroActive = true;
  receptionistIntroVisible = true;
  receptionistIsTalking = true;
  receptionistTalkStartedAt = performance.now();
  receptionIntro.hidden = false;
  receptionIntroParagraph.textContent = '';
  typeChatLines(receptionIntroParagraph, receptionIntroText, 15);
  hostBarkingAudio.pause();
  hostBarkingAudio.currentTime = 0;
  hostBarkingAudio.play().catch((error) => console.warn('Unable to play host barking audio:', error));
  receptionistIntroTimer = window.setTimeout(() => {
    hostBarkingAudio.pause();
    hostBarkingAudio.currentTime = 0;
    window.clearTimeout(receptionistIntroTypingTimer);
    receptionIntro.hidden = true;
    receptionistIntroVisible = false;
    receptionistIntroActive = false;
    receptionistIsTalking = false;
    if (deferredHandPointer) trackReceptionistHand(deferredHandPointer);
  }, 4500);
}

const RECEPTION_ARTBOARD_FILES = [1, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20]
  .map((id) => `Artboard${id}.png`);

function getVisibleHolderTargets() {
  const holderXs = [78, 304, 530, 756, 982];
  const shelfYs = [274, 558];
  const startX = FACTORY_X - 1473 - factoryBeltOffset;
  const targets = [];
  for (let row = 0; row < 2; row++) {
    for (let copy = 0; copy < 3; copy++) {
      const groupX = startX + copy * SHELF_GROUP_WIDTH;
      for (let col = 0; col < holderXs.length; col++) {
        const centerX = groupX + holderXs[col] + 109;
        const centerY = shelfYs[row] - 112;
        if (centerX >= 0 && centerX <= FACTORY_X + 273) {
          targets.push({ index: row * 5 + col, centerX, centerY });
        }
      }
    }
  }
  return targets;
}

const receptionImageFiles = [
  'bg-reception.png',
  'table.png',
  'shelf-reception.png',
  'receptionist.png',
  'manbags.png',
  'Holder.png',
  'price-tag.png',
  'Artboard10.png',
  'Artboard17.png',
  'Artboard18.png',
  'Artboard19.png',
  'handbook_1.png',
  'boxchat2.png',
  'tayver2.png',
  'factory.png',
  'factory-overlay.png',
  'shelf-receptionist.png',
  'factory-door.png',
  ...RECEPTION_ARTBOARD_FILES,
];

// Warm the identity page's image cache while the visitor is still choosing items.
[
  ...[1, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20].map((id) => `assets/test-2/Artboard${id}.png`),
  'assets/test-2/bg2-mainpage_1.png',
].forEach((src) => {
  const image = new Image();
  image.src = src;
});

function loadReceptionImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load assets/test-2/${file}`));
    img.src = `assets/test-2/${file}`;
  });
}

function makeReceptionToy(previousFile = null, popIn = false) {
  const alternatives = receptionArtboardPool.filter((item) => item.file !== previousFile);
  const pool = alternatives.length ? alternatives : receptionArtboardPool;
  const selected = pool[Math.floor(Math.random() * pool.length)];
  return {
    img: selected.img,
    file: selected.file,
    crop: [0, 0, selected.img.naturalWidth, selected.img.naturalHeight],
    popStartedAt: popIn ? performance.now() : 0,
  };
}

function drawSaturatedImage(...args) {
  ctx.save();
  ctx.filter = 'saturate(120%)';
  ctx.drawImage(...args);
  ctx.restore();
}

function drawPrice(priceTag, x, y, amount) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.18);
  drawSaturatedImage(priceTag, -48, -43, 96, 86);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#f000a8';
  ctx.font = '27px commonsans-regular, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${amount}K`, 0, 9);
  ctx.restore();
}

function drawMessengerBag(handbag) {
  const targetX = 1065;
  const y = 386, width = 468, height = 399;
  const entranceProgress = messengerBagEntranceStartedAt
    ? Math.max(0, Math.min(1, (performance.now() - messengerBagEntranceStartedAt) / 1200))
    : 1;
  const entranceEase = 0.5 - Math.cos(Math.PI * entranceProgress) * 0.5;
  const x = canvas.width + 8 + (targetX - canvas.width - 8) * entranceEase;
  const pivotX = x + width / 2;
  const pivotY = y + height / 2;
  const burstElapsed = performance.now() - bagBurstStartedAt;
  const shakeElapsed = bagBurstStartedAt ? burstElapsed : performance.now() - bagShakeStartedAt;
  const shake = bagBurstStartedAt && burstElapsed < 900
    ? Math.sin(shakeElapsed / 13) * Math.exp(-shakeElapsed / 360) * 0.52
    : bagShakeStartedAt && shakeElapsed < 650
      ? Math.sin(shakeElapsed / 42) * (1 - shakeElapsed / 650) * 0.12
      : 0;

  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(shake);
  drawSaturatedImage(handbag, -width / 2, -height / 2, width, height);

  const eyes = [{ x: -61, y: 40 }, { x: 79, y: 40 }];
  const pointerX = handTarget.x - pivotX;
  const pointerY = handTarget.y - pivotY;
  for (const eye of eyes) {
    const dx = pointerX - eye.x;
    const dy = pointerY - eye.y;
    const angle = Math.atan2(dy, dx) - shake;
    const distance = Math.min(6, Math.hypot(dx, dy) * 0.025);
    const pupilX = eye.x + Math.cos(angle) * distance;
    const pupilY = eye.y + Math.sin(angle) * distance;
    ctx.beginPath();
    ctx.arc(pupilX, pupilY, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pupilX - 2, pupilY - 2, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }
  ctx.restore();
}

function drawBagConfetti() {
  if (!bagBurstStartedAt) return;
  const elapsed = (performance.now() - bagBurstStartedAt) / 1000;
  if (elapsed < 0 || elapsed > 2.6) return;
  for (const piece of bagConfetti) {
    const x = piece.x + piece.vx * elapsed;
    const y = piece.y + piece.vy * elapsed + 0.5 * piece.gravity * elapsed * elapsed;
    if (y > canvas.height + 30) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - elapsed / 2.6);
    ctx.translate(x, y);
    ctx.rotate(piece.rotation + piece.spin * elapsed);
    ctx.fillStyle = piece.color;
    ctx.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
    ctx.restore();
  }
}

function burstBagConfetti() {
  bagBurstStartedAt = performance.now();
  const originX = 1299;
  const originY = 585;
  bagConfetti = Array.from({ length: 4000 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 320 + Math.random() * 1250;
    return {
      x: originX + (Math.random() - 0.5) * 110,
      y: originY + (Math.random() - 0.5) * 70,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 220,
      gravity: 90 + Math.random() * 220,
      width: 6 + Math.random() * 13,
      height: 8 + Math.random() * 18,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 12,
      color: BAG_CONFETTI_COLORS[Math.floor(Math.random() * BAG_CONFETTI_COLORS.length)],
    };
  });
}

function typeBurstChatMessage() {
  burstChatMessage.textContent = '';
  burstChatMessage.classList.add('is-typing');
  burstChatOverlay.classList.add('is-speaking');
  hostBarkingAudio.currentTime = 0;
  hostBarkingAudio.play().catch((error) => console.warn('Unable to play host barking audio:', error));
  const wrapWidth = burstChatMessage.clientWidth;
  const font = getComputedStyle(burstChatMessage).font;
  const lines = wrapChatText(BURST_CHAT_TEXT, wrapWidth, font);
  let lineIndex = 0;
  let characterIndex = 0;
  const typeNextCharacter = () => {
    const line = lines[lineIndex];
    burstChatMessage.textContent = line.slice(0, ++characterIndex);
    if (characterIndex < line.length) {
      window.setTimeout(typeNextCharacter, 26);
      return;
    }
    if (++lineIndex < lines.length) {
      window.setTimeout(() => {
        burstChatMessage.textContent = '';
        characterIndex = 0;
        typeNextCharacter();
      }, 240);
      return;
    }
    burstChatMessage.classList.remove('is-typing');
    burstChatOverlay.classList.remove('is-speaking');
    hostBarkingAudio.pause();
    hostBarkingAudio.currentTime = 0;
  };
  typeNextCharacter();
}

function burstBoxchatConfetti() {
  boxchatConfetti.replaceChildren();
  const colors = ['#f000a8', '#7600ed', '#ABE60F', '#ffdc00', '#ffffff'];
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 90; i++) {
    const piece = document.createElement('span');
    piece.className = 'boxchat-confetti-piece';
    piece.style.setProperty('--x', `${8 + Math.random() * 84}%`);
    piece.style.setProperty('--y', `${18 + Math.random() * 68}%`);
    piece.style.setProperty('--size', `${4 + Math.random() * 8}px`);
    piece.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
    piece.style.setProperty('--dy', `${-50 - Math.random() * 230}px`);
    piece.style.setProperty('--spin', `${(Math.random() - 0.5) * 900}deg`);
    piece.style.setProperty('--duration', `${700 + Math.random() * 1000}ms`);
    piece.style.setProperty('--color', colors[Math.floor(Math.random() * colors.length)]);
    fragment.append(piece);
  }
  boxchatConfetti.append(fragment);
  window.setTimeout(() => boxchatConfetti.replaceChildren(), 1900);
}

function drawScene(images) {
  const [wall, table, shelf, receptionist, handbag, holder, priceTag, helloKitty, seal, bear, redDoll, handbook, introChat, hand, factory, factoryOverlay, shelfReceptionist, factoryDoor] = images;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawSaturatedImage(wall, 0, 0, 1920, 1080);
  drawSaturatedImage(factory, FACTORY_X, FACTORY_Y, FACTORY_WIDTH, 639);
  drawSaturatedImage(factoryDoor, FACTORY_X, FACTORY_Y, 273, 638);
  // Put the doorway trim below the conveyor so the shelves visibly pass over the door.
  drawSaturatedImage(factoryOverlay, FACTORY_X, FACTORY_Y, 273, 639);

  const shelfY = [274, 558];
  const holderXs = [78, 304, 530, 756, 982];
  const toys = receptionToys;
  ctx.save();
  // Let the conveyor pass over the doorway, but keep the factory to its right clear.
  ctx.beginPath();
  ctx.rect(0, 0, FACTORY_X + 273, canvas.height);
  ctx.clip();
  for (let row = 0; row < 2; row++) {
    const y = shelfY[row];
    // Repeating segments feed from behind the overlay as the belt moves left.
    const startX = FACTORY_X - 1473 - factoryBeltOffset;
    // Draw every belt background first so later segments cannot cover earlier holders.
    for (let copy = 0; copy < 3; copy++) {
      const groupX = startX + copy * SHELF_GROUP_WIDTH;
      drawSaturatedImage(shelfReceptionist, groupX, y, 1473, 88);
    }
    for (let copy = 0; copy < 3; copy++) {
    const groupX = startX + copy * SHELF_GROUP_WIDTH;
    for (let col = 0; col < 5; col++) {
      const holderIndex = row * 5 + col;
      const x = groupX + holderXs[col];
      ctx.save();
      if (holderIndex === hoveredHolder) {
        const centerX = x + 109;
        const centerY = y - 60.5;
        ctx.translate(centerX, centerY);
        ctx.scale(1.12, 1.12);
        ctx.translate(-centerX, -centerY);
      }
      drawSaturatedImage(holder, x, y - 180, 218, 239);
      const toy = toys[holderIndex];
      if (toy && draggingHolder !== holderIndex) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x + 109, y - 112, 42, 0, Math.PI * 2);
        ctx.clip();
        const [sx, sy, sw, sh] = toy.crop;
        const hoverScale = holderIndex === hoveredHolder ? 1.25 : 1;
        let popScale = 1;
        if (toy.popStartedAt) {
          const popProgress = Math.min(1, (performance.now() - toy.popStartedAt) / 340);
          popScale = 0.2 + 0.8 * (1 - Math.pow(1 - popProgress, 3));
          if (popProgress >= 1) toy.popStartedAt = 0;
        }
        const fit = Math.min(76 / sw, 92 / sh) * hoverScale * popScale;
        const drawW = sw * fit;
        const drawH = sh * fit;
        drawSaturatedImage(toy.img, sx, sy, sw, sh,
          x + 109 - drawW / 2, y - 112 - drawH / 2, drawW, drawH);
        ctx.restore();
      }
      drawPrice(priceTag, x + 171, y + 6, holderPrices[holderIndex]);
      ctx.restore();
    }
    }
  }
  ctx.restore();

  // The cashier sits behind the counter; the handbag rests on top of it.
  drawFollowingHand(images[13]);
  drawTiltedReceptionist(receptionist);
  drawSaturatedImage(table, 0, 694, 1920, 388);
  drawMessengerBag(handbag);
  drawBagConfetti();

  ctx.strokeStyle = '#f000a8';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 1916, 1076);

  drawSaturatedImage(handbook, 106, 870, 313, 123);
  if (receptionistIntroVisible) drawSaturatedImage(introChat, 432, 840, 1450, 155);

  const priceElapsed = performance.now() - bagPriceShownAt;
  if (bagPriceAmount !== null && priceElapsed < 2400) {
    const progress = Math.min(1, priceElapsed / 180);
    const scale = 0.75 + progress * 0.25;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (2400 - priceElapsed) / 250);
    ctx.translate(1299, 425 - (1 - progress) * 24);
    ctx.scale(scale, scale);
    drawPrice(priceTag, 0, 0, bagPriceAmount);
    ctx.restore();
  }

  if (draggingHolder >= 0 && dragPoint) {
    const toy = toys[draggingHolder];
    if (toy) {
      const [sx, sy, sw, sh] = toy.crop;
      ctx.save();
      ctx.beginPath();
      ctx.arc(dragPoint.x, dragPoint.y, 115, 0, Math.PI * 2);
      ctx.clip();
      const fit = Math.min(190 / sw, 230 / sh);
      const drawW = sw * fit;
      const drawH = sh * fit;
      drawSaturatedImage(toy.img, sx, sy, sw, sh,
        dragPoint.x - drawW / 2, dragPoint.y - drawH / 2, drawW, drawH);
      ctx.restore();
    }
  }
}

function animateMarquees(time = 0) {
  if (isLeavingReception) return;
  if (factoryBeltLastTime) {
    factoryBeltOffset = (factoryBeltOffset + (time - factoryBeltLastTime) * FACTORY_BELT_SPEED / 1000) % SHELF_GROUP_WIDTH;
    if (loadedSceneImages) drawScene(loadedSceneImages);
  }
  factoryBeltLastTime = time;
  const c = marqueeCtx;
  const bars = [
    { y: 1038, direction: 1 },
  ];
  const h = 28;
  const left = 0;
  const right = canvas.width;
  const text = 'IN HERE, WE CAN CHANGE YOUR IDENTITY BASED ON THE ITEMS YOU CHOOSE.   '.repeat(4);
  c.clearRect(0, 0, marqueeCanvas.width, marqueeCanvas.height);
  c.font = '18px brittisans, sans-serif';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  for (const bar of bars) {
    c.fillStyle = '#7600ed';
    c.fillRect(left, bar.y, right - left, h);
    c.save();
    c.beginPath();
    c.rect(left + 8, bar.y, right - left - 16, h);
    c.clip();
    c.fillStyle = '#fff';
    const unitWidth = c.measureText(text).width;
    const shift = ((time / 1000) * 72) % unitWidth;
    let x = bar.direction < 0 ? left + 8 - shift : left + 8 - unitWidth + shift;
    while (x < right) {
      c.fillText(text, x, bar.y + h / 2);
      x += unitWidth;
    }
    c.restore();
  }
  requestAnimationFrame(animateMarquees);
}

function drawFollowingHand(hand) {
  const entranceOffset = getReceptionistEntranceOffset();
  const dx = handTarget.x - receptionistWrist.x;
  const dy = handTarget.y - receptionistWrist.y;
  const length = Math.hypot(dx, dy);
  if (length < 18) return;

  ctx.save();
  ctx.translate(receptionistWrist.x, receptionistWrist.y + entranceOffset);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.scale(-1, 1);
  drawSaturatedImage(hand, -length, -90, length, 180);
  ctx.restore();
}

function getReceptionistEntranceOffset() {
  if (!receptionistEntranceStartedAt) return 0;
  const progress = Math.max(0, Math.min(1, (performance.now() - receptionistEntranceStartedAt) / 1100));
  return (1 - (1 - Math.pow(1 - progress, 3))) * 900;
}

function trackReceptionistHand(event) {
  if (receptionistIntroActive) {
    deferredHandPointer = { clientX: event.clientX, clientY: event.clientY };
    return;
  }
  const bounds = canvas.getBoundingClientRect();
  handTarget.x = Math.max(0, Math.min(canvas.width,
    (event.clientX - bounds.left) * canvas.width / bounds.width));
  handTarget.y = Math.max(0, Math.min(canvas.height,
    (event.clientY - bounds.top) * canvas.height / bounds.height));
  if (loadedSceneImages) drawScene(loadedSceneImages);
}

function drawReceptionistEyes(x, y, width, height, mouseX = handTarget.x, mouseY = handTarget.y) {
  const scaleX = width / 596;
  const scaleY = height / 972;
  const eyeCenters = [
    { x: 205, y: 218 },
    { x: 389, y: 218 },
  ];
  for (const eye of eyeCenters) {
    const centerX = x + eye.x * scaleX;
    const centerY = y + eye.y * scaleY;
    const dx = mouseX - centerX;
    const dy = mouseY - centerY;
    const angle = Math.atan2(dy, dx);
    const distance = Math.min(6, Math.hypot(dx, dy) * 0.025);
    const pupilX = centerX + Math.cos(angle) * distance;
    const pupilY = centerY + Math.sin(angle) * distance;

    ctx.beginPath();
    ctx.arc(pupilX, pupilY, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#17327e';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pupilX - 2.2, pupilY - 2.5, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }
}

function drawTiltedReceptionist(receptionist) {
  const x = 1290;
  const y = 48 + getReceptionistEntranceOffset();
  const width = 536;
  const height = 875;
  const pivotX = x + width / 2;
  const pivotY = 694;
  const talkElapsed = receptionistIsTalking ? performance.now() - receptionistTalkStartedAt : 0;
  const talkFade = receptionistIsTalking
    ? Math.max(0, Math.min(1, talkElapsed / 450, (4500 - talkElapsed) / 450))
    : 0;
  const talkTilt = Math.sin(talkElapsed / 360) * 0.028 * talkFade;
  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(talkTilt);
  drawSaturatedImage(receptionist, x - pivotX, y - pivotY, width, height);
  drawReceptionistEyes(x - pivotX, y - pivotY, width, height,
    handTarget.x - pivotX, handTarget.y - pivotY);
  ctx.restore();
}

function updateHoveredHolder(event) {
  if (receptionistIntroActive) return;
  const { x, y } = receptionPoint(event);
  const match = getVisibleHolderTargets().find(({ centerX, centerY }) =>
    Math.hypot(x - centerX, y - centerY) <= 52);
  const nextHovered = match ? match.index : -1;
  if (nextHovered !== hoveredHolder) {
    hoveredHolder = nextHovered;
    drawScene(loadedSceneImages);
  }
}

function receptionPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * canvas.width / bounds.width,
    y: (event.clientY - bounds.top) * canvas.height / bounds.height,
  };
}

function beginToyDrag(event) {
  const point = receptionPoint(event);
  if (point.x >= 106 && point.x <= 419 && point.y >= 870 && point.y <= 993) {
    showReceptionistIntro();
    event.preventDefault();
    return;
  }
  if (receptionistIntroActive) return;
  const target = getVisibleHolderTargets().find(({ index, centerX, centerY }) =>
    Math.hypot(point.x - centerX, point.y - centerY) <= 44);
  if (target) {
    draggingHolder = target.index;
    dragPoint = point;
    popUpAudio.currentTime = 0;
    popUpAudio.play().catch((error) => console.warn('Unable to play pop-up sound:', error));
    canvas.setPointerCapture(event.pointerId);
    drawScene(loadedSceneImages);
    event.preventDefault();
  }
}

function moveToyDrag(event) {
  if (draggingHolder < 0) return;
  dragPoint = receptionPoint(event);
  drawScene(loadedSceneImages);
}

function finishToyDrag(event) {
  if (draggingHolder < 0) return;
  const point = receptionPoint(event);
  // The messenger bag is drawn over this area of the counter.
  if (point.x >= 1065 && point.x <= 1533 && point.y >= 386 && point.y <= 785) {
    coinDroppingAudio.currentTime = 0;
    coinDroppingAudio.play().catch((error) => console.warn('Unable to play coin dropping sound:', error));
    const { file, crop } = receptionToys[draggingHolder];
    const picked = { file, crop };
    if (picked) pickedIdentityObjects.push(picked);
    receptionToys[draggingHolder] = makeReceptionToy(file, true);
    bagShakeStartedAt = performance.now();
    bagPriceAmount = holderPrices[draggingHolder];
    bagPriceShownAt = bagShakeStartedAt;
  }
  draggingHolder = -1;
  dragPoint = null;
  if (pickedIdentityObjects.length >= 5 && !transitionStarted) {
    transitionStarted = true;
    burstBagConfetti();
    burstChatOverlay.hidden = false;
    burstChatOverlay.setAttribute('aria-hidden', 'false');
    typeBurstChatMessage();
    requestAnimationFrame(() => burstChatOverlay.classList.add('is-visible'));
  }
  drawScene(loadedSceneImages);
}

burstChatYes.addEventListener('click', () => {
  boxchatButtonAudio.currentTime = 0;
  boxchatButtonAudio.play().catch((error) => console.warn('Unable to play button sound:', error));
  hostBarkingAudio.pause();
  hostBarkingAudio.currentTime = 0;
  if (!yesHoverConfettiPlayed) {
    burstBagConfetti();
    burstBoxchatConfetti();
  }
  burstChatOverlay.classList.remove('is-speaking');
  burstChatOverlay.classList.add('is-confirming');
  setTimeout(() => {
    isLeavingReception = true;
    bagConfetti = [];
    bagBurstStartedAt = 0;
    boxchatConfetti.replaceChildren();
    burstChatOverlay.hidden = true;
    document.body.classList.add('reception-collapsing');
    setTimeout(() => { window.location.href = 'mainpage.html?fromReception=1'; }, 500);
  }, 900);
});

burstChatNo.addEventListener('click', () => {
  boxchatButtonAudio.currentTime = 0;
  boxchatButtonAudio.play().catch((error) => console.warn('Unable to play button sound:', error));
  hostBarkingAudio.pause();
  hostBarkingAudio.currentTime = 0;
  burstChatOverlay.classList.remove('is-speaking');
  burstChatOverlay.classList.add('is-no');
  setTimeout(() => { window.location.href = 'index.html'; }, 560);
});

burstChatYes.addEventListener('pointerenter', () => {
  burstBagConfetti();
  burstBoxchatConfetti();
  yesHoverConfettiPlayed = true;
});

burstChatYes.addEventListener('pointerleave', () => {
  yesHoverConfettiPlayed = false;
});

burstChatNo.addEventListener('pointerenter', () => {
  burstChatOverlay.classList.remove('is-speaking');
  burstChatOverlay.classList.add('is-no');
});

burstChatNo.addEventListener('pointerleave', () => {
  burstChatOverlay.classList.remove('is-no');
  if (burstChatMessage.classList.contains('is-typing')) burstChatOverlay.classList.add('is-speaking');
});

Promise.all(receptionImageFiles.map(loadReceptionImage))
  .then((images) => Promise.all([
    document.fonts.load('18px brittisans'),
    document.fonts.load('27px commonsans-regular'),
  ]).then(() => {
    loadedSceneImages = images;
    receptionistEntranceStartedAt = performance.now() + 700;
    messengerBagEntranceStartedAt = receptionistEntranceStartedAt;
    window.setTimeout(showReceptionistIntro, 3000);
    const artboardStart = receptionImageFiles.length - RECEPTION_ARTBOARD_FILES.length;
    receptionArtboardPool = RECEPTION_ARTBOARD_FILES.map((file, index) => ({ file, img: images[artboardStart + index] }));
    receptionToys = Array.from({ length: 10 }, () => makeReceptionToy());
    canvas.addEventListener('pointermove', updateHoveredHolder);
    canvas.addEventListener('pointerdown', beginToyDrag);
    canvas.addEventListener('pointermove', moveToyDrag);
    canvas.addEventListener('pointerup', finishToyDrag);
    canvas.addEventListener('pointercancel', finishToyDrag);
    window.addEventListener('pointermove', trackReceptionistHand);
    canvas.addEventListener('pointerleave', () => {
      if (hoveredHolder !== -1) {
        hoveredHolder = -1;
        drawScene(loadedSceneImages);
      }
    });
    drawScene(loadedSceneImages);
    requestAnimationFrame(animateMarquees);
  }))
  .catch((error) => {
    console.error(error);
    document.body.dataset.loadError = 'true';
  });
