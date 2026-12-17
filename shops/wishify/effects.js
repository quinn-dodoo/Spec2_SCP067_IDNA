"use strict";

// Each row of the SVG holds four hand-drawn motifs for one wish. The first two
// objects preview the wish. The rest unfold around it as the player holds.
const wishEffects = (() => {
  const themes = {
    beauty: { behavior: "orbit", pieces: [0, 1, 2, 3, 0, 2, 1, 3], colors: ["#ff78ce", "#b5f2ff", "#c10088"], note: 349.23 },
    love:   { behavior: "attraction", pieces: [4, 6, 5, 7, 1, 4, 5, 6], colors: ["#ff288c", "#ffbeb7", "#aa0057"], note: 293.66 },
    body:   { behavior: "stretch", pieces: [8, 9, 10, 11, 9, 8, 11, 10], colors: ["#bfff00", "#ff79bd", "#2b007c"], note: 246.94 },
    happy:  { behavior: "bounce", pieces: [12, 13, 14, 15, 13, 12, 15, 14], colors: ["#fff000", "#ff608c", "#ff4b08"], note: 392 },
    belong: { behavior: "cluster", pieces: [16, 17, 18, 19, 17, 16, 18, 19], colors: ["#aef714", "#79f8ff", "#1b22c1"], note: 329.63 },
    fame:   { behavior: "burst", pieces: [20, 21, 22, 23, 21, 20, 22, 23], colors: ["#ffe81a", "#fff4d2", "#840ba6"], note: 440 },
    peace:  { behavior: "flow", pieces: [24, 25, 26, 27, 25, 24, 27, 26], colors: ["#b7f8ff", "#ffd8fa", "#504ebf"], note: 261.63 }
  };

  // Offset from the bottle centre, size and rotation in the 1404px composition.
  const slots = [
    [-5.6, -3.6, 4.8, -18], [5.6, -2.8, 4.5, 17], [2.9, -7.4, 5.45, 8],
    [-8.3, 1.7, 5.8, -17], [7.6, 2.2, 5.4, 18], [-3.1, -8.7, 4.6, -12],
    [-4.8, 5.1, 3.9, 10], [9, -6, 3.4, 24]
  ];

  function paint(element, name) {
    element.dataset.wish = name;
    const { colors } = themes[name];
    ["--glow", "--shine", "--deep"].forEach((key, i) => element.style.setProperty(key, colors[i]));
  }

  function scatter(container, x, y, size, turn, i, kind) {
    const element = document.createElement("span");
    element.className = "scatter " + kind;
    element.style.cssText = "--dx:" + x + "cqw;--dy:" + y + "cqw;--size:" + size +
      "cqw;--turn:" + turn + "deg;--lag:" + (i % 8) * 49 + "ms;--offset:-" + i * .41 + "s";
    element.append(document.createElement("i"));
    container.append(element);
    return element;
  }

  function setMotif(element, piece) {
    element.className = "motif tile-" + piece;
    element.style.backgroundPosition = (piece % 4) * 100 / 3 + "% " + Math.floor(piece / 4) * 100 / 6 + "%";
  }

  function collage(name, large = false) {
    const layer = document.createElement("span");
    layer.className = "collage";
    layer.setAttribute("aria-hidden", "true");
    const { pieces } = themes[name];
    pieces.forEach((piece, i) => {
      const [x, y, size, turn] = slots[i];
      const item = scatter(layer, large ? x * 2.7 : x, large ? y * 1.53 : y,
        large ? size * 2.12 : size, turn, i, i < 2 ? "emblem tease" : "emblem");
      setMotif(item.firstChild, piece);
    });
    // The glints sit outside the printed name.
    for (let i = 0; i < 23; i++) {
      const angle = 2 * Math.PI * (i + Math.random() * .55) / 23;
      const radius = 6 + Math.random() * 6.2;
      const x = Math.cos(angle) * radius * (large ? 3.5 : 1);
      const y = (Math.sin(angle) * radius * .76 - 1.8) * (large ? 1.75 : 1);
      const size = (.42 + Math.random() * 1.35) * (large ? 1.82 : 1);
      const type = i % 3 === 0 ? "glint" : "fleck";
      scatter(layer, x, y, size, Math.round(angle * 180 / Math.PI), i,
        "dust " + type + (i % 6 === 0 ? " tease" : ""));
    }
    return layer;
  }

  let audio;
  let noise;
  let enabled = true;

  function tone(frequency, start, length, volume, type = "sine", end = frequency) {
    const source = audio.createOscillator();
    const envelope = audio.createGain();
    source.type = type;
    source.frequency.setValueAtTime(frequency, start);
    source.frequency.exponentialRampToValueAtTime(end, start + length);
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + .02);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + length);
    source.connect(envelope).connect(audio.destination);
    source.start(start);
    source.stop(start + length + .02);
  }

  function spray(start) {
    if (!noise) {
      noise = audio.createBuffer(1, Math.floor(audio.sampleRate * .45), audio.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const hiss = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const envelope = audio.createGain();
    hiss.buffer = noise;
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(5900, start);
    filter.frequency.exponentialRampToValueAtTime(1750, start + .42);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(.095, start + .032);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + .44);
    hiss.connect(filter).connect(envelope).connect(audio.destination);
    hiss.start(start);
  }

  function sound(name, event) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!enabled || !Context) return;
    try {
      audio ??= new Context();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const start = audio.currentTime;
      const root = themes[name].note;
      if(event==="advert") {
        [1,1.5,2,1.88,2.5].forEach((r,i)=>tone(root*r,start+i*.094,.34,.031,"triangle",root*r*1.012));
        [1,.75,1.25].forEach((r,i)=>tone(root*r*.5,start+i*.17,.43,.037,"sine"));
      } else if (event === "multiply") {
        [1,1.49,2.07].forEach((r,i)=>tone(root*r,start+i*.055,.27,.041,"triangle",root*r*1.21));
        tone(root*.48,start,.34,.06,"sine",40);
      } else if (event === "notify") {
        const f = root * (1.7 + Math.random() * 1.65);
        tone(f, start, .115, .049, "triangle", f*.76);
        tone(f*1.44, start+.036, .13, .028, "sine");
      } else if (event === "cut") {
        tone(436, start, .7, .036, "sawtooth", 37);
        spray(start);
      } else if (event === "overload") {
        [1, .74, .51, .26].forEach((ratio, i) => tone(root * ratio, start + i * .29, 1.16, .026, "sawtooth", 52 + i * 6));
        spray(start + .24);
      } else if (event === "cast") {
        [1, 1.5, 2, 2.5, 3, 4, 6, 8].forEach((ratio, i) => tone(root * ratio * .5, start + i * .32, 2, .044, "sine", root * ratio * .505));
      } else if (event === "purchase") {
        [1, 1.5, 2, 3.01].forEach((ratio, i) => tone(660 * ratio, start + i * .052, 1.5, .102 / (i + 1)));
      } else if (event === "start") {
        tone(root * .6, start, .155, .11, "sine", root * 2.4);
        spray(start);
        [2, 3, 4, 5, 6].forEach((ratio, i) => tone(root * ratio, start + .07 + .105 * i, .59, .024));
      } else {
        [1, 1.25, 1.5, 2, 3].forEach((ratio, i) => tone(root * ratio, start + .076 * i, 1.48, .048, "sine", root * ratio * 1.012));
      }
    } catch {
      // Sampling is still playable if audio output is unavailable.
    }
  }

  function silence(){
    if(!audio)return;
    audio.close().catch(()=>{});
    audio=null;noise=null;
  }
  return { silence, theme: name => themes[name], paint, collage, setMotif, sound, toggleSound() { return enabled = !enabled; } };
})();
