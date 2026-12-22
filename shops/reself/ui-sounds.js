// Shared short sounds for buttons, links, and canvas clicks across the pages.
const uiClickAudio = new Audio('sounds/ui-click.wav');
uiClickAudio.preload = 'auto';
uiClickAudio.volume = 0.45;

const uiHoverAudio = new Audio('sounds/ui-hover.wav');
uiHoverAudio.preload = 'auto';
uiHoverAudio.volume = 0.32;

// Respect the menu's saved sound setting and clone audio to allow overlapping effects.
function playUiSound(audio) {
  if (localStorage.getItem('reselfSoundEnabled') === 'false') return;
  const instance = audio.cloneNode();
  instance.volume = audio.volume;
  instance.play().catch(() => {});
}

// Expose hover sound to canvas code, where DOM pointer events do not identify each tile.
window.playUiHoverSound = () => playUiSound(uiHoverAudio);

// Play one hover sound when the pointer enters a new interactive control.
document.addEventListener('pointerover', (event) => {
  const control = event.target.closest?.('button, a[href], [role="button"]');
  if (!control || (event.relatedTarget && control.contains(event.relatedTarget))) return;
  playUiSound(uiHoverAudio);
});

// Play a click sound for controls and canvases, except the custom Yes/No choice buttons.
document.addEventListener('pointerdown', (event) => {
  const control = event.target.closest?.('button, a[href], [role="button"], canvas');
  if (!control || control.matches('.burst-chat-choice')) return;
  playUiSound(uiClickAudio);
});
