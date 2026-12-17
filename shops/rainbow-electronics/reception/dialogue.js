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
      '“Made of What I Buy.” A shopping show starring your hand.',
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
  spoken.append(visible,rest);
  let timer;

  // Reserve the entire line from the first character so the choices stay put.
  function typeLine(text) {
    cancelAnimationFrame(timer);
    transcript.textContent = text;
    let next = performance.now();
    let n = 0;
    function reveal(time) {
      if (motion.matches || document.hidden) n = text.length;
      while (n < text.length && time >= next) {
        next += /[.?!]/.test(text[n++]) ? 140 : 22;
      }
      visible.data = text.slice(0,n);
      rest.textContent = text.slice(n);
      if (n < text.length) timer = requestAnimationFrame(reveal);
    }
    reveal(next);
  }

  function say([text,...options], focus = false) {
    typeLine(text);
    replies.forEach((button, i) => {
      button.hidden = !options[i];
      if (!options[i]) return;
      const [answer, next] = options[i];
      button.textContent = answer;
      button.onclick = () => next === 'watch' ? tv.click() : say(lines[next],true);
    });
    if (focus) replies[0].focus({preventScroll:true});
  }

  function welcomeBack(count) {
    let remark = 'Empty-handed? You might be my first customer to walk away.';
    if (count === 1) remark = 'One purchase. Look at your fingertip. Still yours?';
    if (count > 1) remark = count + ' pieces on your arm. How much of it still feels like yours?';
    say([remark, ['Watch again','watch'], ['Talk again','welcome']]);
  }

  document.getElementById('replay').addEventListener('click', () => {
    document.getElementById('menu').hidePopover();
    say(lines.welcome,true);
  });
  say(lines.welcome);
  return welcomeBack;
}
