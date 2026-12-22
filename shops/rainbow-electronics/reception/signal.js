'use strict';

// Two signals compete for the glass. A drifting bank of vertical colour
// bars breaks into short interlaced runs wherever the horizontal sync slips.
function installSignal(button, motion) {
  const canvas = button.querySelector('#signal');
  const ctx = canvas.getContext('2d', {alpha: false});
  const {width, height} = canvas;
  const frame = ctx.createImageData(width, height);
  const pixels = new Uint32Array(frame.data.buffer);
  const seed = Math.floor(Math.random() * 0x100000000);
  const white = 0xffffffff;
  // Pack the same cobalt used by the artwork for both standby and dropped rows.
  const pixel = hex => parseInt('ff' + hex.slice(5) + hex.slice(3, 5) + hex.slice(1, 3), 16);
  const standby = pixel('#002bff');
  const rgb = ['#f209ed','#00ffff','#3014fa','#fd34ff','#00e6ff','#5700ff','#ff00ff','#02fbff','#002bff'];
  const colours = rgb.map(pixel);

  // Give the trio of phosphors slightly different widths and occasional
  // missing columns. The lowest third keeps the long, clean stripes.
  const bars = new Uint32Array(width * 2);
  const breaks = new Float32Array(width);
  let channel = 0, cursor = 0;
  while (cursor < bars.length) {
    const gap = bars[cursor-1] !== white && grainAt(cursor + 50, seed) < .43;
    const end = cursor + 2 + Math.floor(3 * grainAt(cursor, seed));
    bars.fill(gap ? white : colours[channel++ % colours.length], cursor, end);
    cursor = end;
  }

  function wave(time) {
    for (let x = 0; x < width; x++) {
      const u = x/width;
      const bend = .42 + .26*Math.tanh(4.8*(u-.40) + .52*Math.sin(time*.0013));
      const ripple = .029*Math.cos(11*u-time*.002) + .012*Math.sin(28*u+time*.003);
      breaks[x] = height*(bend + ripple + .036*(grainAt(x >> 2,seed)-.5));
    }
  }

  function drawRow(y, time, step, drift) {
    const row = Math.floor((y + time*.036)/2);
    const key = hashCell(row, seed);
    const phase = key % 97 + (step % 23) * 2;
    const run = 5 + key % 11;
    const sync = hashCell((y >> 2) + step, seed);
    const shift = sync % 93 === 0 ? 23 + sync % 80 : 0;
    const loss = 10 * ((key % 17) / 17 - .5);
    const sweep = (row & 1) ? white : colours[(key >>> 8) % colours.length];
    const span = 48 + (key % 13) * 4;
    const start = y*width;
    for (let x=0; x<width; x++) {
      const column = bars[x + drift + shift];
      const level = breaks[x] - y + loss;
      let colour = column;
      if (level > 0) {
        // Keep columns in register below the sync errors. Long runs at
        // the left break into a finer weave as the signal folds downward.
        const cell = Math.floor((x+phase)/run);
        const weave = (cell+row) & 3;
        if (weave < 2) colour = sweep;
        if (weave === 2) colour = bars[x+drift+(key % 7)-3];
        if (level > 12 && (x+phase)%span > x*.146 + y*.13) colour = sweep;
      }
      pixels[start+x] = colour;
    }
  }

  // Each burst fades through broken bands to a solid standby screen.
  // While tuned, every row stays live.
  const cycle = 3060 + seed % 570;
  function strength(time) {
    const t = (time + 160) % cycle;
    return Math.min(1, (t - 300)/240, (1750 - t)/315);
  }

  let previous = -1;
  let resting = false;
  function paint(time, force = false) {
    const step = Math.floor(time/66);
    if (step === previous && !force) return;
    previous = step;
    const tuned = button.classList.contains('tuned');
    const power = tuned || motion.matches ? 1 : strength(time);
    if (power <= 0) {
      if (!resting) {
        pixels.fill(standby);
        ctx.putImageData(frame, 0, 0);
      }
      resting = true;
      button.classList.remove('receiving');
      return;
    }
    resting = false;
    button.classList.toggle('receiving', power === 1);
    wave(time);
    const drift = 95 + Math.round(9*Math.sin(time*.0018)) + (step % 7 === 0 ? 3 : 0);
    for (let y=0; y<height; y++) {
      if (power < 1 && grainAt(y >> 4,seed + (step >> 2)) > power) {
        pixels.fill(standby, y * width, (y + 1) * width);
      } else drawRow(y,time,step,drift);
    }
    ctx.putImageData(frame,0,0);
  }

  let over = false;
  function tune() {
    button.classList.toggle('tuned', over || button.matches(':focus-visible'));
    paint(motion.matches ? 0 : performance.now(), true);
  }
  button.addEventListener('pointerenter', () => { over = true; tune(); });
  button.addEventListener('pointerleave', () => { over = false; tune(); });
  button.addEventListener('focus', tune);
  button.addEventListener('blur', tune);
  motion.addEventListener('change', tune);
  tune();
  return paint;
}
