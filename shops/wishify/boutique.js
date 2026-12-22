// WISHIFY by Tran Thanh Tam. Written with AI assistance (Claude) for code, mathematics and physics;
// all AI output was reviewed and edited by Tran Thanh Tam.
"use strict";

// Each vial sits in a different spot of its 1080px export; frame it with the same 132 × 184 window.
const wishes = [
  { id: "beauty", name: "Beauty", art: "POTION1.png", center: 540, top: 430,
    pitch: "That rare photo you like on the very first take.",
    cost: "Funny how a mirror can turn into a shopping list, isn’t it?",
    tease: "A little light, just here on your cheek…",
    sample: "There’s that glow. How does it feel to put the mirror down?",
    question: "Did you see something you liked, or start looking for flaws?",
    reactions: ["I liked what I saw", "I looked for flaws"],
    keep: "Hold on to that first look. You get to decide what you love about it.",
    alternative: "Mirrors can be loud. Would you like a quiet minute with PEACE?",
    next: "peace", line: "What do you notice when you give yourself a kinder look?" },
  { id: "love", name: "Love", art: "potion2.png", center: 555, top: 434,
    pitch: "That little leap when their name lights up your screen.",
    cost: "I can bottle the butterflies. Listening takes a little longer.",
    tease: "Oh, there go the butterflies…",
    sample: "Feel that flutter? Give it a moment to settle.",
    question: "Did it feel like being close, or waiting for a reply?",
    reactions: ["I felt close", "Still waiting"],
    keep: "Keep that warmth. You deserve it even on the days your phone stays quiet.",
    alternative: "Waiting can be tiring. How about a seat with friends in BELONG?",
    next: "belong", line: "What makes you feel loved when the screen goes dark?" },
  { id: "body", name: "Body", art: "potion3.png", center: 500, top: 451,
    pitch: "The freedom to dance without checking who’s looking.",
    cost: "The ads keep changing the steps. You get to pick the music.",
    tease: "Go on, give those shoulders a little room…",
    sample: "How does it feel to move just for yourself?",
    question: "Was it easier to move, or did you still feel watched?",
    reactions: ["I felt free", "I felt watched"],
    keep: "That little bit of freedom belongs to you. Take it off the dance floor, too.",
    alternative: "We can leave the dance floor. Would a quiet moment with PEACE help?",
    next: "peace", line: "How would you move if nobody were watching?" },
  { id: "happy", name: "Happy", art: "potion4.png", center: 459, top: 545,
    pitch: "The giggles you get when you’re meant to be serious.",
    cost: "The fizz fades quickly. That’s usually when I’m told to offer a refill.",
    tease: "Here comes the fizz…",
    sample: "There it is. Even a tiny laugh counts.",
    question: "Did that lift your mood, or was it a bit too much sparkle?",
    reactions: ["It lifted me", "Too much fizz"],
    keep: "A good moment still counts, even when it’s short. No refill required.",
    alternative: "You don’t have to smile for me. Would you like to try PEACE?",
    next: "peace", line: "What made you smile before anyone asked you to?" },
  { id: "belong", name: "Belong", art: "potion5.png", center: 520, top: 557,
    pitch: "Someone waves you over. They’ve saved you a seat.",
    cost: "I’d read the fine print before laughing at every joke at the table.",
    tease: "Pull up a chair. There’s room for you…",
    sample: "You’re at the table. Can you say what you really think?",
    question: "Could you be yourself there, or were you trying to fit in?",
    reactions: ["I could be myself", "I tried to fit in"],
    keep: "I’m glad there was room for you. You can disagree and still belong.",
    alternative: "A whole table can be a lot. Shall we try a moment for two with LOVE?",
    next: "love", line: "What parts of yourself would you bring to the table?" },
  { id: "fame", name: "Fame", art: "potion6.png", center: 540, top: 512,
    pitch: "The room goes quiet. Everyone wants to hear you.",
    cost: "Applause is our bestseller. Remembering your story is harder to package.",
    tease: "The spotlight’s yours…",
    sample: "There’s the applause. Whose voice can you hear in the crowd?",
    question: "Did you feel heard, or just watched?",
    reactions: ["I felt heard", "Just watched"],
    keep: "I’d love to hear what you had to say, even after the applause stops.",
    alternative: "Let’s step out of the spotlight. How about one familiar face with LOVE?",
    next: "love", line: "Who would you want to hear you after the crowd leaves?" },
  { id: "peace", name: "Peace", art: "potion7.png", center: 555, top: 543,
    pitch: "A minute when nobody needs anything from you.",
    cost: "Between us, you’re allowed to take that minute for free.",
    tease: "Take your time. The shop can wait…",
    sample: "A little quiet. You can stay here for a breath.",
    question: "Was the quiet comforting, or would you like some company?",
    reactions: ["It felt peaceful", "I’d like company"],
    keep: "I’ll keep the counter quiet. You can take as much time as you need.",
    alternative: "Quiet isn’t always what we need. Would you like company with BELONG?",
    next: "belong", line: "What could you set down for a moment?" }
];

const $ = selector => document.querySelector(selector);
const scene = $(".boutique");
const speech = $("#speech-text");
const purchase = $("#purchase");
const experience = $("#experience");
// Only street coordinates travel back; the link always stays on this IDNA site.
const street = new URL("../../landing/index.html", document.baseURI);
const params = new URLSearchParams(location.search);
const streetX = Number(params.get("streetX"));
const streetCamera = Number(params.get("streetCamera"));
if (params.get("streetX")?.trim() && Number.isFinite(streetX)) {
  street.hash = new URLSearchParams({
    x: String(Math.max(65, Math.min(5986, streetX))),
    camera: String(Number.isFinite(streetCamera) ? Math.max(0, Math.min(4131, streetCamera)) : 0)
  }).toString();
}
for (const link of scene.querySelectorAll(".street-link")) link.href = street.href;

const search = $("#search-field");
const searchToggle = $("#search-toggle");
const panels = [...document.querySelectorAll(".top-controls button[aria-expanded]")];
const sampleTime = 1200;
const minimumHold = 210; // Ignore accidental taps. Releasing a brief hold still selects the sample.
scene.style.setProperty("--sample-time", sampleTime + "ms");
let hover = null;
let pressed = null;
let selected = null;
let locked = false;
const replies = $("#replies");
const showFullText = $("#show-full-text");
const keyOf = wish => wish.id;
const titleOf = wish => wish.name.toUpperCase();
let conversation;
let suggested = null;
let previousSample = null;

function print(text, tag = "strong", style = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = style;
  return el;
}

// Each message keeps its own text and cursor, so a preview can interrupt a question safely.
let activeMessage;
let typingFrame;

function messageFor(lines, pace) {
  const nodes = [];
  const letters = [];
  let at = 0;
  for (const line of lines) {
    if (nodes.length) at += 95;
    const row = document.createElement("span");
    row.append(line);
    nodes.push(row);
    at = queueLetters(row, letters, at, pace);
  }
  return { nodes, letters, index: 0, elapsed: 0 };
}

// Empty each text node of a row and queue its letters with typing times.
function queueLetters(row, letters, at, pace) {
  const text = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  while (text.nextNode()) {
    const node = text.currentNode;
    for (const char of node.data) {
      letters.push({ node, row, char, at });
      at += pace + (/[!?…\.]/.test(char) ? 85 : char === "," ? 45 : 0);
    }
    node.data = "";
  }
  return at;
}

function typeNext(now, instant = false) {
  const message = activeMessage;
  message.elapsed = now - message.started;
  writeDueLetters(message, instant);
  if (message.index < message.letters.length) {
    typingFrame = requestAnimationFrame(typeNext);
    return;
  }
  typingFrame = 0;
  finishMessage(message, instant);
}

// Append every letter whose time has come, moving the cursor between rows.
function writeDueLetters(message, instant) {
  while (message.index < message.letters.length) {
    const { node, row, char, at } = message.letters[message.index];
    if (!instant && !motionPreference.matches && at > message.elapsed) break;
    if (row !== message.cursor) {
      message.cursor?.removeAttribute("data-writing");
      row.setAttribute("data-writing", "");
      message.cursor = row;
    }
    node.appendData(char);
    message.index++;
  }
}

// The message is complete: stop the voice and show any replies.
function finishMessage(message, instant) {
  wishEffects.voice(false);
  const moveFocus = document.activeElement === showFullText;
  showFullText.hidden = true;
  message.cursor?.removeAttribute("data-writing");
  speech.setAttribute("aria-busy", "false");
  if (message !== conversation) return;
  replies.classList.toggle("instant", instant);
  replies.hidden = false;
  if (moveFocus) replies.firstElementChild?.focus({ preventScroll: true });
}

// Covers the bubble only while typing, so this click never counts as a reply.
function finishTyping() {
  if (!typingFrame) return;
  cancelAnimationFrame(typingFrame);
  typeNext(performance.now(), true);
}
showFullText.addEventListener("click", finishTyping);

function showMessage(message) {
  if (activeMessage === message) return;
  cancelAnimationFrame(typingFrame);
  activeMessage = message;
  replies.hidden = true;
  showFullText.hidden = motionPreference.matches || message.index === message.letters.length;
  speech.setAttribute("aria-busy", "true");
  speech.parentElement.toggleAttribute("data-detail", message.nodes.length > 1);
  speech.parentElement.toggleAttribute("data-question", message === conversation);
  speech.replaceChildren(...message.nodes);
  const now = performance.now();
  message.started = now - message.elapsed;
  wishEffects.voice(!pressed && message.index < message.letters.length);
  typeNext(now);
}
// Typing pauses in a hidden tab, so the voice does too.
document.addEventListener("visibilitychange", () => {
  wishEffects.voice(!document.hidden && !!typingFrame && !pressed);
});

function say(...lines) {
  // Keep short-lived hints readable before the hold or purchase ends.
  showMessage(messageFor(lines, pressed || locked ? 10 : 13));
}

function resumeConversation() {
  showMessage(conversation);
}

function ask(lines, options, recommendation = null) {
  suggested?.button.classList.remove("is-suggested");
  suggested = recommendation;
  suggested?.button.classList.add("is-suggested");
  conversation = messageFor(lines, 23);
  replies.hidden = true;
  replies.replaceChildren(...options.map(([label, respond]) => replyButton(label, respond)));
  resumeConversation();
}

function replyButton(label, respond) {
  const answer = print(label, "button", "pill pill-violet");
  answer.type = "button";
  answer.addEventListener("click", event => {
    if (replies.hidden || pressed || locked || scene.inert) return;
    respond();
    // Keep keyboard focus in the conversation.
    if (event.detail === 0 && !answer.isConnected) {
      if (replies.hidden) showFullText.focus({ preventScroll: true });
      else replies.firstElementChild?.focus({ preventScroll: true });
    }
  });
  return answer;
}

const paths = {
  close: {
    question: "Who would you like beside you right now?",
    detail: "I’ve got a table full of friends and a little corner just for two.",
    options: [["One special person", "love"], ["A group of friends", "belong"]]
  },
  confident: {
    question: "Picture yourself walking into a room. What feels different?",
    detail: "Is it the way you see yourself, how you move, or who notices you?",
    options: [["I like my reflection", "beauty"], ["I move freely", "body"], ["I get noticed", "fame"]]
  },
  lighter: {
    question: "Would you like a good laugh or a moment to catch your breath?",
    detail: "I keep the fizzy one up top and the quiet one on the shelf below.",
    options: [["Make me laugh", "happy"], ["A little quiet", "peace"]]
  }
};

function greet(welcome = false) {
  ask([welcome ? "Welcome to WISHIFY, darling. What are you wishing for today?" :
    "Let’s find a wish together. What would feel good right now?",
    selected ? "I’ll keep " + titleOf(selected) + " for you until you try another bottle." :
    "Hold any bottle to try it, or tell me what you’re looking for."], [
    ["Connection", () => narrow(paths.close)],
    ["Confidence", () => narrow(paths.confident)],
    ["A lighter day", () => narrow(paths.lighter)],
    ["How do I play?", explain]
  ]);
}

function narrow(path) {
  ask([path.question, path.detail], [
    ...path.options.map(([label, id]) => [label, () => recommend(id)]),
    ["Something else", greet]
  ]);
}

function recommend(id) {
  const wish = wishes.find(item => item.id === id);
  if (wish.button.disabled) {
    search.value = "";
    filterWishes();
  }
  const row = wishes.indexOf(wish) < 4 ? "top" : "bottom";
  ask(["I’d try " + titleOf(wish) + ". " + wish.pitch,
    "I’ve lit it up on the " + row + " shelf. Hold the bottle to try it."], [
    ["What’s the catch?", () => ask([wish.cost, "Try " + titleOf(wish) + " for as long as you like. You can always change your mind."],
      [["Show me again", () => recommend(id)], ["Another feeling", greet]], wish)],
    ["Another feeling", greet], ["How do I play?", explain]
  ], wish);
}

function explain() {
  ask(["Try before you pray. Hold a bottle for a second, then let go.",
    "When you’re ready, click to claim your wish at the temple. It’s free."], [
    ["Help me choose", greet], ["Why the trail?", explainTrail],
    ["What happens next?", explainPrayer]
  ]);
}

function explainPrayer() {
  ask(["Inside the temple, hold the golden orb to claim your wish.",
    "Before entering, you can turn on the camera to pray with your hands instead."],
    [["Help me choose", greet], ["How to sample", explain]]);
}

function declineWish() {
  select(null);
  previousSample = null;
  ask(["I’ll put it back on the shelf for you. Thanks for trying it with me.",
    "Feel free to look around. You can leave with just the memory of it."],
    [["Help me choose", greet], ["Why the trail?", explainTrail]]);
}

function explainTrail() {
  ask(["As you explore, a little piece of each bottle starts following you.",
    "You came looking for them. Now they’re following you. Which would you keep?"], [
    ["Help me choose", greet], ["How to play", explain], ["Can I let go?", () => ask([
      "Of course. Open the menu and choose Reset selection to clear your trail.",
      "You can also leave the bottles right where they are. I won’t mind."],
      [["Start fresh", resetSelection], ["Keep looking", greet]])]
  ]);
}

function describe(wish) {
  const first = document.createElement("span");
  first.append(print(titleOf(wish)), "　" + wish.pitch);
  const hint = wish.button.matches(":focus-visible") ? "Hold Space or Enter to try it." : "Hold to try it. Let go whenever you like.";
  say(first, wish.cost, print(hint, "span", "prompt"));
}

function checkIn(wish) {
  const options = [[wish.reactions[0], () => keepWish(wish)], [wish.reactions[1], () => offerAlternative(wish)]];
  if (previousSample) {
    const last = previousSample;
    options.push(["I prefer " + last.name, () => { previousSample = wish; select(last); keepWish(last); }]);
  }
  options.push(["I’m not sure", () => ask(["Take your time. What part of that feeling would you want to keep?",
    "You can try another wish, or leave this one here. There’s no rush."],
    [["Keep " + wish.name, () => keepWish(wish)], ["Help me choose", greet], ["I’ll pass", declineWish]])]);
  ask([wish.question, "I’ve set " + titleOf(wish) + " aside. We can talk, or you can click to claim it."], options);
}

function offerAlternative(wish) {
  ask([wish.alternative, "I’ll keep " + titleOf(wish) + " selected until you try something else."],
    [["Show me", () => recommend(wish.next)], ["Help me choose", greet], ["I’ll pass", declineWish]]);
}

function keepWish(wish) {
  ask([wish.keep, "Ready for " + titleOf(wish) + "? Click to claim, or try another bottle."],
    [["What happens next?", explainPrayer], ["Try another", greet], ["I’ll pass", declineWish]]);
}

function artFor(wish) {
  const frame = document.createElement("span");
  frame.className = "potion-art";
  const art = new Image();
  art.src = "assets/" + wish.art;
  art.alt = "";
  art.draggable = false;
  art.style.translate = (66 - wish.center) / 10.8 + "% " + (2 - wish.top) / 10.8 + "%";
  frame.append(art, print("", "span", "nozzle"));
  return frame;
}

function react(wish, action) {
  if (!wish) {
    delete scene.dataset.react;
    if (!motionPreference.matches) aim(0, 0);
    return;
  }
  scene.dataset.react = action;
  if (motionPreference.matches) return;
  const rect = wish.button.getBoundingClientRect();
  const room = scene.getBoundingClientRect();
  const head = face.getBoundingClientRect();
  aim(clampDirection((rect.left + rect.width / 2 - head.left - head.width / 2) / (room.width * .68)),
    clampDirection((rect.top + rect.height / 2 - head.top - head.height * .74) / (room.height * .27)));
}

function preview(wish, event) {
  if (locked || pressed || wish.button.disabled || scene.inert || hover === wish) return;
  hover?.button.classList.remove("is-hot");
  hover = wish;
  wishSpray.collect(wish, event);
  wish.button.classList.add("is-hot");
  react(wish, "hover");
  describe(wish);
}

function leave(wish) {
  if (pressed || locked || hover !== wish) return;
  hover = null;
  wish.button.classList.remove("is-hot");
  react(null);
  resumeConversation();
}

function select(wish) {
  selected?.button.classList.remove("is-sampled");
  selected?.button.setAttribute("aria-pressed", "false");
  selected = wish;
  wish?.button.classList.add("is-sampled");
  wish?.button.setAttribute("aria-pressed", "true");
  purchase.setAttribute("aria-disabled", String(!wish));
  purchase.textContent = wish ? "Click to claim" : "Purchase";
  purchase.setAttribute("aria-label", wish ? "Click to claim " + titleOf(wish) : "Purchase");
}

function completeSample() {
  if (!pressed || pressed.done) return;
  const { wish } = pressed;
  pressed.done = true;
  wishSpray.sample(wish.id);
  if (selected && selected !== wish) previousSample = selected;
  select(wish);
  wish.button.classList.add("is-full");
  wishEffects.sound(keyOf(wish), "sample");
  say(wish.sample, "Let go when you’re ready. I’ll save " + titleOf(wish) + " for you.");
}

function hold(wish, input) {
  if (pressed || locked || scene.inert || wish.button.disabled) return;
  showPanel(null);
  preview(wish);
  pressed = { wish, input, start: performance.now(), timer: setTimeout(completeSample, sampleTime) };
  wish.button.classList.add("is-holding");
  wishSpray.start(wish.id, () => wishSpray.position(wish.nozzle));
  react(wish, "hold");
  wishEffects.sound(keyOf(wish), "start");
  const typing = print("Keep holding", "span");
  typing.append(print("...", "span", "typing"));
  say(wish.tease, typing);
}

function release(input, cancelled = false) {
  if (!pressed || pressed.input !== input) return;
  wishSpray.stop();
  clearTimeout(pressed.timer);
  if (!cancelled && performance.now() - pressed.start >= minimumHold) completeSample();
  const { wish, done } = pressed;
  pressed = null;
  hover = null;
  wish.button.classList.remove("is-hot", "is-holding", "is-full");
  react(null);
  if (done) checkIn(wish);
  else if (cancelled) resumeConversation();
  else invite(wish);
}

// A short press only previews; suggest holding the bottle instead.
function invite(wish) {
  ask([titleOf(wish) + " caught your eye? " + wish.pitch,
    "Hold the bottle for a second to see it spray, then let go."],
    [["Tell me more", () => recommend(wish.id)], ["Help me choose", greet]], wish);
}

const perfumeButtons = wishes.map((wish, i) => {
  const button = bottleButton(wish, i);
  $(i < 4 ? ".perfume-grid-top" : ".perfume-grid-bottom").append(button);
  bindBottlePointer(button, wish);
  bindBottleKeys(button, wish);
  return button;
});

// Build one bottle: its label, meter, collage and spray nozzle.
function bottleButton(wish, i) {
  const button = document.createElement("button");
  button.className = "perfume";
  button.type = "button";
  button.setAttribute("aria-label", titleOf(wish) + ". " + wish.pitch + " Hold to sample.");
  button.setAttribute("aria-pressed", "false");
  button.style.setProperty("--arrival-index", i);
  wishEffects.paint(button, keyOf(wish));
  const vial = vialFor(wish);
  button.append(wishEffects.collage(keyOf(wish)), vial);
  wish.button = button;
  wish.nozzle = vial.querySelector(".nozzle");
  wishSpray.register(wish, vial.querySelector("img"));
  return button;
}

function vialFor(wish) {
  const vial = print("", "span", "vial");
  const label = print(titleOf(wish), "span", "perfume-label");
  label.append(print("", "span", "meter"));
  vial.append(artFor(wish), label);
  return vial;
}

function bindBottlePointer(button, wish) {
  button.addEventListener("pointerenter", event => {
    if (event.isPrimary && event.pointerType !== "touch") preview(wish, event);
  });
  button.addEventListener("pointerleave", () => leave(wish));
  button.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || pressed || locked) return;
    button.setPointerCapture(event.pointerId);
    hold(wish, event.pointerId);
    wishSpray.follow(event.clientX, event.clientY);
  });
  button.addEventListener("pointerup", event => release(event.pointerId));
  for (const type of ["pointercancel", "lostpointercapture"]) button.addEventListener(type, event => release(event.pointerId, true));
  button.addEventListener("contextmenu", event => event.preventDefault());
}

// Space or Enter holds a bottle from the keyboard; focus previews it.
function bindBottleKeys(button, wish) {
  button.addEventListener("focus", () => { if (button.matches(":focus-visible")) preview(wish); });
  button.addEventListener("blur", () => {
    if (pressed?.wish === wish && typeof pressed.input === "string") release(pressed.input, true);
    leave(wish);
  });
  button.addEventListener("keydown", event => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) hold(wish, event.key);
  });
  button.addEventListener("keyup", event => release(event.key));
}

wishSpray.place(scene);

function cancelHold() {
  wishSpray.hideDesires();
  if (pressed) release(pressed.input, true);
  else if (hover) leave(hover);
}
window.addEventListener("blur", cancelHold);
document.addEventListener("visibilitychange", () => { if (document.hidden) cancelHold(); });

function showPanel(selectedButton) {
  panels.forEach(button => {
    const open = selectedButton === button;
    button.setAttribute("aria-expanded", String(open));
    document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
  });
}

for (const button of panels) {
  button.addEventListener("click", () => {
    if (!locked && !pressed) showPanel(button.getAttribute("aria-expanded") === "true" ? null : button);
  });
}

scene.addEventListener("click", event => {
  if (!event.target.closest(".top-controls, .popover")) showPanel(null);
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || scene.inert || scene.querySelector("dialog[open]")) return;
  if (!experience.hidden) return backToShop();
  if (locked) return;
  const activePanel = panels.find(button => button.getAttribute("aria-expanded") === "true");
  showPanel(null);
  activePanel?.focus();
  cancelHold();
});

function filterWishes() {
  const term = search.value.trim().toLowerCase();
  for (const wish of wishes) wish.button.disabled = !keyOf(wish).includes(term);
  if (wishes.every(wish => wish.button.disabled)) {
    say("I can’t find that one on my shelves.", "Try a few letters, like “lo” for Love, or clear the search to see all seven.");
  } else resumeConversation();
}

searchToggle.addEventListener("click", () => {
  search.hidden = !search.hidden;
  searchToggle.setAttribute("aria-expanded", String(!search.hidden));
  if (search.hidden) {
    search.value = "";
    filterWishes();
  } else search.focus();
});
search.addEventListener("input", filterWishes);
$("#sound").addEventListener("click", event => {
  const enabled = wishEffects.toggleSound();
  event.currentTarget.textContent = enabled ? "Sound on" : "Sound off";
  event.currentTarget.setAttribute("aria-pressed", String(enabled));
});
const info = $("#wish-info");
$("#about").addEventListener("click", () => {
  showPanel(null);
  info.showModal();
  info.querySelector(".info-scroll").scrollTop = 0;
});
$("#close-info").addEventListener("click", () => info.close());
info.addEventListener("click", event => {
  if (event.target !== info) return;
  const rect = info.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) info.close();
});
function resetSelection() {
  desire.reset();
  wishSpray.resetDesires();
  previousSample = null;
  select(null);
  search.value = "";
  filterWishes();
  showPanel(null);
  $("#menu-toggle").focus();
  greet(true);
}
$("#clear").addEventListener("click", resetSelection);
for (const id of ["#browse"]) {
  $(id).addEventListener("click", () => {
    const first = perfumeButtons.find(button => !button.disabled);
    if (!first) return search.focus();
    showPanel(null);
    first.focus();
    preview(wishes[perfumeButtons.indexOf(first)]);
  });
}

purchase.addEventListener("click", () => {
  if (locked || pressed) return;
  if (!selected) return askToChooseFirst();
  const wish = selected;
  locked = true;
  showPanel(null);
  prayer.prepare(wish.id, () => enterTemple(wish), () => {
    locked = false;
    purchase.focus({ preventScroll:true });
  });
});

function askToChooseFirst() {
  ask(["Let’s find a wish you like first. Hold a bottle for a second, then let go.",
    "The Purchase button will light up. It’s part of the game and costs nothing."],
    [["Help me choose", greet], ["How to play", explain]]);
}

function enterTemple(wish,preview=false) {
  wishSpray.hideDesires();
  showPanel(null);
  react(wish, "hold");
  wish.button.classList.add("is-locked");
  wishEffects.sound(keyOf(wish), "purchase");
  wishEffects.cue("transition");
  wishEffects.music(false);
  say("Come on in. Let’s see where " + titleOf(wish) + " takes you.");
  for (const el of scene.querySelectorAll(":scope > .brand, .top-controls, .perfume-grid, .purchase, .popover")) el.inert = true;
  if (!preview) recordPurchase(wish);
  $(".speech").inert = true;
  ritual.transition(() => openTemple(wish), prayer.arrived).catch(error => templeFailed(wish, error));
}

function recordPurchase(wish) {
  try { sessionStorage.setItem("selectedWish", wish.id); } catch { /* Private browsing can disable storage. */ }
  window.dispatchEvent(new CustomEvent("wishify:purchase", { detail: { wish: wish.id } }));
}

function openTemple(wish) {
  wishEffects.paint(experience, wish.id);
  experience.setAttribute("aria-label", titleOf(wish) + " wish ritual");
  experience.hidden = false;
  prayer.enter(wish.id);
}

// The temple art could not load: give the shop back to the visitor.
function templeFailed(wish, error) {
  console.error("Ritual artwork failed to load", error);
  prayer.exit();
  $("#claim-rain").hidden = true;
  experience.hidden = true;
  for (const el of scene.querySelectorAll("[inert]")) el.inert = false;
  wish.button.classList.remove("is-locked");
  locked = false;
  react(null);
  say("I couldn’t open the temple. Please reload to try again.");
}

function newPlayer() {
  prayer.reset();
  try { sessionStorage.removeItem("selectedWish"); } catch {}
  resetSelection();
}
$("#new-player").addEventListener("click", newPlayer);
function backToShop() {
  if (!prayer.canLeave()) return;
  const outcome = prayer.exit();
  wishEffects.music(true);
  if(outcome==="lesson"){wishSpray.resetDesires();desire.reset();}
  experience.hidden = true;
  const previous = selected;
  reopenShop(previous);
  welcomeBack(outcome, previous);
}

function reopenShop(previous) {
  previous.button.classList.remove("is-locked");
  for (const el of scene.querySelectorAll("[inert]")) el.inert = false;
  locked = false;
  react(null);
  select(null);
  search.value = "";
  filterWishes();
  $("#menu-toggle").focus({ preventScroll: true });
  previousSample = null;
}

// What the shopkeeper says depends on how the ritual ended.
function welcomeBack(outcome, previous) {
  if (outcome === "granted") {
    ask(["Want more???", "You got " + titleOf(previous) + ". I could open another bottle for you…"], [
      ["One more wish", greet], ["I have enough", enough], ["New player", newPlayer]
    ]);
  } else if (outcome === "lesson") {
    ask(["Did you notice how quickly I offered you more?",
      "A wish can tell you what you need. You get to decide whether to buy anything."],
      [["I have enough", enough], ["New player", newPlayer]]);
  } else {
    ask(["Back so soon? I kept your place.", "You can try " + titleOf(previous) + " again or choose a different wish."],
      [["Show me " + previous.name, () => recommend(previous.id)], ["Help me choose", greet]]);
  }
}
function enough() {
  ask(["Then we’re done here, darling. You can leave the rest on the shelf.",
    "Your worth was never in a bottle."], [["New player", newPlayer]]);
}
$("#return").addEventListener("click", backToShop);
$("#continue").addEventListener("click", backToShop);

const mascot = document.querySelector(".mascot");
const face = document.querySelector(".mascot-head");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");

// Two identical runs meet at the loop boundary. Read the message only once.
const ribbon = $(".manifesto");
const track = ribbon.firstElementChild;
const repeat = track.firstElementChild.cloneNode(true);
repeat.setAttribute("aria-hidden", "true");
track.append(repeat);

const rightRibbon = ribbon.cloneNode(true);
rightRibbon.classList.add("manifesto-right");
rightRibbon.setAttribute("aria-hidden", "true");
ribbon.after(rightRibbon);

let targetX = 0;
let targetY = 0;
let gazeX = 0;
let gazeY = 0;
let frame = 0;

function clampDirection(value) {
  return Math.max(-1, Math.min(1, value));
}

function renderGaze() {
  const scale = scene.clientWidth / 974;
  for (const [part, travelX, travelY, turn] of [["head", 9, 5, 3.4], ["body", 3.2, 2, 1.2]]) {
    mascot.style.setProperty(`--${part}-x`, `${gazeX * travelX * scale}px`);
    mascot.style.setProperty(`--${part}-y`, `${gazeY * travelY * scale}px`);
    mascot.style.setProperty(`--${part}-turn`, `${gazeX * turn}deg`);
  }
  // Clamp diagonal as well as straight movement (SVG units).
  const reach = Math.max(1, Math.hypot(gazeX, gazeY));
  mascot.style.setProperty("--iris-x", (5.8 * gazeX / reach) + "px");
  mascot.style.setProperty("--iris-y", (2.35 * gazeY / reach) + "px");
}

function animateGaze() {
  gazeX += (targetX - gazeX) * .14;
  gazeY += (targetY - gazeY) * .14;
  if (Math.abs(targetX - gazeX) + Math.abs(targetY - gazeY) > .003) {
    frame = requestAnimationFrame(animateGaze);
  } else {
    gazeX = targetX;
    gazeY = targetY;
    frame = 0;
  }
  renderGaze();
}

function aim(x, y) {
  targetX = x;
  targetY = y;
  if (!frame) frame = requestAnimationFrame(animateGaze);
}

scene.addEventListener("pointermove", (event) => {
  if (event.isPrimary && !locked && !scene.inert) wishSpray.follow(event.clientX, event.clientY);
  if (hover || pressed || locked || event.pointerType === "touch" || motionPreference.matches) return;
  const room = scene.getBoundingClientRect();
  const head = face.getBoundingClientRect();
  const x = (event.clientX - head.left - head.width / 2) / (room.width * .47);
  const y = (event.clientY - head.top - head.height * .65) / (room.height * .55);
  aim(clampDirection(x), clampDirection(y));
}, { passive: true });

scene.addEventListener("pointerleave", event => {
  if (event.pointerType !== "touch") wishSpray.hideDesires();
  if (!pressed && !locked && !motionPreference.matches) aim(0, 0);
});

motionPreference.addEventListener("change", ({ matches }) => {
  if (!matches) return;
  finishTyping();
  cancelAnimationFrame(frame);
  targetX = targetY = gazeX = gazeY = frame = 0;
  renderGaze();
});

function prepareEntrance() {
  const entrance = document.getElementById("shop-entrance");
  if (getComputedStyle(entrance).display === "none") {
    delete document.documentElement.dataset.intro;
    greet(true);
    return;
  }
  const intro = { entrance, listening: new AbortController() };
  scene.inert = true;
  listenForSkip(intro);
  const begin = () => startIntro(intro);
  if (document.readyState === "complete") begin();
  else window.addEventListener("load", begin, { once: true, signal: intro.listening.signal });
}

// A click, Esc or a switch to reduced motion skips the opening.
function listenForSkip(intro) {
  const finish = () => finishIntro(intro);
  const { signal } = intro.listening;
  intro.entrance.addEventListener("click", finish, { signal });
  document.addEventListener("keydown", event => { if (event.key === "Escape") finish(); }, { signal });
  motionPreference.addEventListener("change", ({ matches }) => { if (matches) finish(); }, { signal });
}

// Clouds part and the bottles pop in; the intro ends with the last bottle.
function startIntro(intro) {
  document.documentElement.dataset.intro = "playing";
  wishEffects.intro();
  const finalBottle = perfumeButtons.at(-1);
  const animation = finalBottle.getAnimations().find(({ animationName }) => animationName === "perfume-pop");
  if (animation) animation.finished.then(() => finishIntro(intro), () => finishIntro(intro));
  else finishIntro(intro);
}

function finishIntro(intro) {
  if (intro.listening.signal.aborted) return;
  const returnFocus = intro.entrance.contains(document.activeElement);
  intro.listening.abort();
  delete document.documentElement.dataset.intro;
  scene.inert = false;
  greet(true);
  if (returnFocus) document.getElementById("menu-toggle").focus({ preventScroll: true });
}

if(location.hash==="#test-overload"||new URLSearchParams(location.search).get("test")==="overload"){
  // A direct rehearsal link. No stored selection or purchase event.
  delete document.documentElement.dataset.intro;
  greet(true);
  const sample=wishes.find(w=>w.id==="love");
  select(sample);locked=true;
  prayer.prepare(sample.id,()=>enterTemple(sample,true),()=>{
    locked=false;select(null);$("#menu-toggle").focus({preventScroll:true});
  },true);
} else prepareEntrance();
