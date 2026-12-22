'use strict';

(() => {
  const lobby = document.getElementById('reception');
  const tv = document.getElementById('television');
  const signal = installSignal(tv, reducedMotion);
  const infoPanel = document.getElementById('project-info');
  let frame;

  function tuneIn(time) {
    signal(time);
    frame = requestAnimationFrame(tuneIn);
  }

  // Keep the TV quiet behind the info panel or while the artwork is running.
  function syncReception() {
    cancelAnimationFrame(frame);
    if (document.hidden || infoPanel.open || document.body.dataset.scene !== 'reception') return;
    if (!reducedMotion.matches) frame = requestAnimationFrame(tuneIn);
  }
  reducedMotion.addEventListener('change', syncReception);
  document.addEventListener('visibilitychange', syncReception);
  syncReception();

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

  followShopVisitor();
  arrive(false);
  const welcomeBack = shopDialogue(tv, reducedMotion);

  const info = document.querySelector('.toolbar-info');


  function dismissTrays() {
    for (const tray of document.querySelectorAll('.tray:popover-open')) tray.hidePopover();
  }

  function syncControls() {
    const scene = document.body.dataset.scene;
    const trayOpen = document.querySelector('.tray:popover-open');
    lobby.inert = scene !== 'reception';
    stage.inert = scene !== 'artwork' || infoPanel.open || !!trayOpen;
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

  let fragments = 0;
  stage.addEventListener('attachment', ({ detail }) => { fragments = detail.count; });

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
      welcomeBack(fragments);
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
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.repeat || event.defaultPrevented) return;
    if (infoPanel.open || document.querySelector('.tray:popover-open')) return;
    if (document.body.dataset.scene !== 'reception') backToReception();
  });

  // Use the tilted face's coordinate system, independently of the blinking lids.
  function followShopVisitor() {
    const gaze = document.getElementById('gaze');
    const shopkeeper = document.getElementById('receptionist');
    let target;
    let pending;

    function look() {
      pending = 0;
      if (!target || document.body.dataset.scene !== 'reception') return;
      const point = target.matrixTransform(gaze.getScreenCTM().inverse());
      const dx = point.x - 375;
      const dy = point.y - 262;
      // Both eyes aim together. Ease towards centre when the pointer is nearby.
      const distance = Math.hypot(dx, dy, 86);
      gaze.style.setProperty('--look-x', (15 * dx / distance).toFixed(2) + 'px');
      gaze.style.setProperty('--look-y', (-3 + 8 * dy / distance).toFixed(2) + 'px');
    }

    function refresh() {
      if (target && !pending) pending = requestAnimationFrame(look);
    }

    function reset() {
      target = null;
      gaze.style.removeProperty('--look-x');
      gaze.style.removeProperty('--look-y');
    }

    function aim(event) {
      if (document.body.dataset.scene !== 'reception') return;
      target = new DOMPoint(event.clientX, event.clientY);
      refresh();
    }

    window.addEventListener('pointermove', aim);
    window.addEventListener('pointerdown', aim);
    window.addEventListener('resize', refresh);
    shopkeeper.addEventListener('animationend', refresh);
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('pointercancel', reset);
    window.addEventListener('pointerup', event => {
      if (event.pointerType === 'touch') reset();
    });
    stage.addEventListener('scenechange', () => {
      if (document.body.dataset.scene !== 'reception') reset();
    });
  }
})();
