'use strict';

(() => {
  const lobby = document.getElementById('reception');
  const tv = document.getElementById('television');
  const signal = installSignal(tv, reducedMotion);
  const infoPanel = document.getElementById('project-info');
  const syncReception = startPortrait(signal, infoPanel);

  // The toolbar only makes an entrance on the first visit.
  const finishArrival = () => document.body.classList.remove('arriving', 'returning');
  const dialogue = lobby.querySelector('.dialogue');
  dialogue.addEventListener('animationend', finishArrival);
  reducedMotion.addEventListener('change', finishArrival);

  function arrive(returning) {
    document.body.classList.remove('preparing');
    if (reducedMotion.matches) return;
    document.body.classList.add('arriving');
    document.body.classList.toggle('returning', returning);
  }

  arrive(false);
  const welcomeBack = shopDialogue(tv, reducedMotion);

  const logo = document.querySelector('.sign');
  const exit = document.querySelector('.exit');
  const info = document.querySelector('.toolbar-info');

  // IDNA sends the player's street and camera positions when entering a shop.
  const params = new URLSearchParams(location.search);
  const street = new URL(logo.href);
  const x = Number(params.get('streetX'));
  const camera = Number(params.get('streetCamera'));
  if (params.has('streetX') && Number.isFinite(x)) {
    street.hash = new URLSearchParams({
      x: clamp(x, 65, 5986),
      camera: clamp(Number.isFinite(camera) ? camera : 0, 0, 4131)
    }).toString();
  }
  logo.href = street.href;

  function dismissTrays() {
    for (const tray of document.querySelectorAll('.tray:popover-open')) tray.hidePopover();
  }

  function syncControls() {
    const scene = document.body.dataset.scene;
    const trayOpen = document.querySelector('.tray:popover-open');
    lobby.inert = scene !== 'reception';
    stage.inert = scene !== 'artwork' || infoPanel.open || !!trayOpen;
    exit.setAttribute('aria-label', scene === 'reception' ? 'Back to the street' : 'Back to reception');
    stage.dispatchEvent(new Event('scenechange'));
    syncReception();
  }

  for (const tray of document.querySelectorAll('.tray')) {
    tray.addEventListener('toggle', syncControls);
  }

  document.getElementById('choose-products').addEventListener('click', () => productFiles.click());
  info.addEventListener('click', () => {
    dismissTrays();
    infoPanel.showModal();
    infoPanel.querySelector('.project-content').scrollTop = 0;
    info.setAttribute('aria-expanded', 'true');
    syncControls();
  });
  infoPanel.addEventListener('click', event => {
    if (event.target === infoPanel) infoPanel.close();
  });
  infoPanel.addEventListener('close', () => {
    info.setAttribute('aria-expanded', 'false');
    info.focus({ preventScroll: true });
    syncControls();
  });

  // A small contact sheet mirrors the current arm. Replaced slots reuse their thumbnails.
  const sheet = document.getElementById('contact-sheet');
  const total = document.getElementById('item-count');
  const note = document.getElementById('purchase-note');
  const thumbnails = new Map();
  stage.addEventListener('attachment', ({ detail: { slot, product } }) => {
    const tile = thumbnails.get(slot) || document.createElement('canvas');
    tile.width = tile.height = 115;
    tile.setAttribute('aria-label', product.name);
    const { width, height } = product.image;
    const side = Math.min(width, height);
    tile.getContext('2d').drawImage(product.image, (width-side)/2, (height-side)/2, side, side, 0, 0, 115, 115);
    thumbnails.set(slot, tile);
    sheet.prepend(tile);
    total.textContent = thumbnails.size;
    note.textContent = thumbnails.size + (thumbnails.size === 1 ? ' fragment on the arm.' : ' fragments on the arm.');
  });

  for (const button of document.querySelectorAll('.watch')) {
    button.addEventListener('click', () => {
      dismissTrays();
      tv.click();
    });
  }

  let zoom = [];
  function setScene(scene) {
    document.body.dataset.scene = scene;
    syncControls();
  }

  function finish(scene) {
    setScene(scene);
    for (const effect of zoom) effect.cancel();
    zoom = [];
    if (scene === 'reception') {
      arrive(true);
      welcomeBack(thumbnails.size);
    }
    const target = scene === 'artwork' ? stage : tv;
    if (!infoPanel.open && !document.querySelector('.tray:popover-open')) target.focus({ preventScroll: true });
  }

  function zoomThroughGlass() {
    const glass = tv.getBoundingClientRect();
    const frame = lobby.getBoundingClientRect();
    const dx = glass.left + glass.width / 2 - frame.left - frame.width / 2;
    const dy = glass.top + glass.height / 2 - frame.top - frame.height / 2;
    const scale = Math.min(glass.width / frame.width, glass.height / frame.height);
    const timing = { duration: 950, easing: 'cubic-bezier(.62,0,.25,1)', fill: 'both' };
    // Both layers track the same point, so the live canvas expands out of the tube.
    const small = 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')';
    const large = 'translate(' + -dx / scale + 'px,' + -dy / scale + 'px) scale(' + 1 / scale + ')';
    zoom = [
      lobby.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: large }], timing),
      stage.animate([
        { transform: small, opacity: 0, borderRadius: '16%' },
        { opacity: 1, offset: .44 },
        { transform: 'translate(0,0) scale(1)', opacity: 1, borderRadius: '0%' }
      ], timing)
    ];
    zoom[1].onfinish = () => {
      if (document.body.dataset.scene === 'zoom') finish('artwork');
    };
  }

  function enter() {
    if (document.body.dataset.scene !== 'reception') return;
    finishArrival();
    dismissTrays();
    if (infoPanel.open) infoPanel.close();
    if (reducedMotion.matches || !stage.animate) return finish('artwork');
    setScene('zoom');
    zoomThroughGlass();
  }

  // Back and Escape return to the desk. Re-entering resumes the same artwork.
  if (location.hash === '#artwork') history.replaceState(null, '', location.href.split('#')[0]);
  tv.addEventListener('click', () => {
    if (document.body.dataset.scene !== 'reception') return;
    // Embedded previews may restrict history changes. Escape still works there.
    try { history.pushState({ artwork: true }, '', '#artwork'); }
    catch (error) { if (error.name !== 'SecurityError') throw error; }
    enter();
  });
  window.addEventListener('popstate', () => {
    if (history.state?.artwork) enter();
    else if (document.body.dataset.scene !== 'reception') finish('reception');
  });
  function backToReception() {
    dismissTrays();
    if (history.state?.artwork) history.back();
    else finish('reception');
  }
  document.querySelectorAll('.to-reception').forEach(button => {
    button.addEventListener('click', backToReception);
  });
  exit.addEventListener('click', () => {
    if (document.body.dataset.scene === 'reception') logo.click();
    else backToReception();
  });
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.repeat || event.defaultPrevented) return;
    if (infoPanel.open || document.querySelector('.tray:popover-open')) return;
    if (document.body.dataset.scene !== 'reception') backToReception();
  });
})();
