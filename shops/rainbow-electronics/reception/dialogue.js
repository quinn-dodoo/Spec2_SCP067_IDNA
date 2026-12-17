'use strict';

// Each response is a line spoken by the visitor and a destination.
// The set can be switched on at any point in the conversation.
function shopDialogue(tv, motion) {
  const lines = {
    welcome: [
      'Welcome to Rainbow Electronics. Just looking? So are we.',
      ['Who’s “we”?', 'eyes'], ['What’s on TV?', 'show']
    ],
    eyes: [
      'These eyes? My last customers. Every one of them was “just looking.”',
      ['What did they see?', 'show']
    ],
    show: [
      '“Rainbow Electronics.” A shopping show starring your hand.',
      ['How much?', 'price'], ['My hand?', 'cart']
    ],
    price: [
      'An arm. Don’t worry, we take it in instalments.',
      ['How does that work?', 'cart']
    ],
    cart: [
      'Tap the cart. Watch your hand turn into the things you buy.',
      ['Turn on the TV', 'watch']
    ]
  };

  const spoken = document.getElementById('spoken-line');
  const transcript = document.getElementById('transcript');
  const replies = [...document.querySelectorAll('#replies button')];
  const visible = document.createTextNode('');
  const rest = document.createElement('span');
  spoken.append(visible, rest);
  let timer;

  const whiskers = document.getElementById('whiskers');

  // Movement follows the dialogue clock. Changes to the eye collage never drive it.
  function pronounce(progress) {
    const beat = (1 - Math.cos(progress * Math.PI / 4)) / 2;
    whiskers.style.transform = progress
      ? `translateY(${-1.55 * beat}%) scale(${1 + beat * .055}, ${1 - beat * .095})`
      : '';
  }

  function completeLine() {
    cancelAnimationFrame(timer);
    visible.data = transcript.textContent;
    rest.textContent = '';
    spoken.classList.remove('writing');
    pronounce(0);
  }

  // The hidden tail reserves the line's width, keeping the reply buttons still.
  function typeLine(text, delay) {
    cancelAnimationFrame(timer);
    transcript.textContent = text;
    visible.data = '';
    rest.textContent = text;
    spoken.classList.add('writing');
    pronounce(0);
    let next = performance.now() + delay;
    let n = 0;
    function reveal(time) {
      if (motion.matches || document.hidden) return completeLine();
      while (n < text.length && time >= next) {
        next += /[.?!]/.test(text[n++]) ? 160 : 28;
      }
      if (n === text.length) return completeLine();
      visible.data = text.slice(0, n);
      rest.textContent = text.slice(n);
      pronounce(/[.?!,]/.test(text[n - 1]) ? 0 : n);
      timer = requestAnimationFrame(reveal);
    }
    reveal(performance.now());
  }
  spoken.addEventListener('click', completeLine);
  stage.addEventListener('scenechange', () => {
    if (document.body.dataset.scene !== 'reception') completeLine();
  });

  function say([text, ...options], focus = false, delay = 0) {
    typeLine(text, delay);
    replies.forEach((button, i) => {
      button.hidden = !options[i];
      if (!options[i]) return;
      const [answer, next] = options[i];
      button.textContent = answer;
      button.onclick = () => next === 'watch' ? tv.click() : say(lines[next], true);
    });
    if (focus) replies[0].focus({ preventScroll: true });
  }

  function welcomeBack(count) {
    let remark = 'Empty-handed? You might be my first customer to walk away.';
    if (count === 1) remark = 'One purchase. Look at your fingertip. Still yours?';
    if (count > 1) remark = count + ' pieces on your arm. How much of it still feels like yours?';
    say([remark, ['Watch again', 'watch'], ['Talk again', 'welcome']], false, 260);
  }

  document.getElementById('replay').addEventListener('click', () => {
    document.getElementById('menu').hidePopover();
    say(lines.welcome, true);
  });
  say(lines.welcome, false, motion.matches ? 0 : 1180);
  return welcomeBack;
}
