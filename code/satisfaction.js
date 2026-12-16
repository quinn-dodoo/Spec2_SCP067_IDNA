/* Every successful add peaks the meter; its continuous pink fill rises smoothly
   and follows the decay on the shared live session clock. */
window.createSerotoninSatisfaction = function () {
  const bar = document.getElementById('serotonin-level');
  const fill = document.getElementById('serotonin-fill');
  const baseline = 18, decay = 11;
  let value = baseline, adds = 0, elapsed = 0, rising = false, riseSerial = 0;
  function render(force = false) {
    if (!rising || force) fill.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
    bar.setAttribute('aria-valuenow', String(Math.round(value)));
    bar.setAttribute('aria-valuetext', `${Math.round(value)} out of 100. Fictional shopping excitement.`);
  }
  return {
    add() {
      const serial = ++riseSerial; adds++; value = 100; rising = true;
      fill.style.transitionDuration = '180ms'; render(true);
      // Let the short rise reach its peak, then smoothly join the already-decaying value.
      const finishRise = () => requestAnimationFrame(() => {
        if (serial !== riseSerial) return;
        rising = false; fill.style.transitionDuration = '110ms'; render();
      });
      const transition = fill.getAnimations().find(a => a.transitionProperty === 'clip-path');
      if (transition) transition.finished.then(finishRise).catch(finishRise);
      else finishRise();
    },
    tick(ms) { elapsed += ms; if (adds) value = Math.max(baseline, value - decay * ms / 1000); render(); },
    reset() { riseSerial++; rising = false; value = baseline; adds = 0; elapsed = 0; render(true); },
    get state() { return { value, adds, elapsed, decay }; }
  };
};
