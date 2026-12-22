// WISHIFY by Tran Thanh Tam. Written with AI assistance (Claude) for code, mathematics and physics;
// all AI output was reviewed and edited by Tran Thanh Tam.
"use strict";

// Only completed rituals spend a wish; New player clears the shared kiosk session.
const prayer = (() => {
  const room = document.querySelector("#experience");
  const stage = room.querySelector(".dream-stage");
  const camera = room.querySelector("#camera");
  const hint = room.querySelector("#prayer-hint");
  const cue = room.querySelector(".prayer-cue");
  const result = room.querySelector(".outcome");
  const entry = document.querySelector("#entry");
  const enable = entry.querySelector("#allow-camera");
  const note = entry.querySelector("#entry-note");
  const privacy = note.textContent;
  let proceed, dismiss;
  const describe=entry.querySelector("#entry-intro");
  const normalIntro=describe.textContent;
  let preview=false;
  function prepare(name, accept, cancel, test=false) {
    preview=test;
    entry.querySelector("#entry-title").firstChild.nodeValue=test?"Test ":"Claim ";
    describe.textContent=test?"Wave your hands to tear the image. Click to burst. Lower both hands to finish.":normalIntro;
    entry.querySelector("#orb-only").textContent=test?"Test with mouse":"Use the orb instead";
    state = "setup";
    proceed = accept;
    dismiss = cancel;
    entry.querySelector("#entry-title span").textContent = test?"OVERLOAD":name.toUpperCase();
    note.textContent = privacy;
    enable.disabled = false;
    enable.textContent = "Use camera";
    entry.showModal();
  }
  function leaveSetup(entering) {
    if (state !== "setup") return;
    const after = entering ? proceed : dismiss;
    proceed = dismiss = null;
    state = entering ? "opening" : null;
    entry.close();
    after();
  }
  function cancelSetup() {
    stopCamera();
    leaveSetup(false);
  }
  entry.addEventListener("cancel", e => { e.preventDefault(); cancelSetup(); });
  entry.querySelector("#close-entry").addEventListener("click", cancelSetup);
  entry.querySelector("#orb-only").addEventListener("click", () => {
    stopCamera();
    leaveSetup(true);
  });
  enable.addEventListener("click", () => {
    enable.disabled = true;
    enable.textContent = "Connecting…";
    startCamera();
  });
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  let wish, state, granted = null, input = null, pressFrame, cueTimer, hideTimer;
  let generation = 0, handModel = null, stream = null;
  let frame = 0, lastFrame = 0, previousTime = -1, joinedAt = 0;
  const title = () => wish.toUpperCase();
  function tell(message) {
    if (state === "setup") {
      note.textContent = message || privacy;
      return;
    }
    hint.hidden = !message;
    if (hint.textContent !== message) hint.textContent = message;
  }
  function stopCues() {
    clearInterval(cueTimer);
    clearTimeout(hideTimer);
    cue.hidden = true;
  }
  function promptHands() {
    if (state !== "idle" || input || joinedAt || document.hidden) return;
    cue.querySelector("strong").textContent = "Bring your palms together to claim " + title() + ".";
    cue.querySelector("span").textContent = handModel ? "Fingertips up. Hold still for a moment." :
      "Choose Use camera, or press and hold the golden orb.";
    cue.hidden = false;
    hideTimer = setTimeout(() => cue.hidden = true, 3800);
  }
  function cancelPress() {
    if (input === null) return;
    cancelAnimationFrame(pressFrame);
    input = null;
    ritual.load(0);
  }
  function hold(trigger) {
    if (state !== "idle" || input !== null) return;
    input = trigger;
    cue.hidden = true;
    const started = performance.now();
    function charge(now) {
      const ratio = (now - started) / 950;
      ritual.load(Math.min(1, ratio));
      if (ratio >= 1) cast();
      else pressFrame = requestAnimationFrame(charge);
    }
    pressFrame = requestAnimationFrame(charge);
  }
  stage.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0 || state !== "idle") return;
    stage.setPointerCapture(e.pointerId);
    hold(e.pointerId);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    stage.addEventListener(type, e => {
      if (input !== e.pointerId) return;
      cancelPress();
      if (type === "pointerup") tell("Hold the golden orb until the ring closes.");
    });
  }
  stage.addEventListener("contextmenu", e => e.preventDefault());
  stage.addEventListener("keydown", e => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (!e.repeat) hold(e.key);
  });
  stage.addEventListener("keyup", e => { if (input === e.key) cancelPress(); });
  stage.addEventListener("blur", () => { if (typeof input === "string") cancelPress(); });
  room.addEventListener("pointermove", event => {
    if (!["idle","casting","granted","production"].includes(state)) return;
    if (event.target.closest(".production-cue, .prayer-controls, .bill-stage, .reflection-timer, .outcome-actions, .street-link")) return;
    const box = room.getBoundingClientRect();
    ritual.point((event.clientX-box.x)/box.width, (event.clientY-box.y)/box.height);
  });

  function distance(a, b) {
    return Math.hypot((a.x - b.x) * (video.videoWidth / video.videoHeight || 1.33), a.y - b.y);
  }
  function joined(a, b) {
    // Compare hand separation to hand size; fingertips must point up.
    const scale = (distance(a[0], a[12]) + distance(b[0], b[12])) / 2;
    const upright = hand => hand[0].y - hand[12].y > scale * .48 && hand[8].y < hand[5].y && hand[16].y < hand[13].y;
    return scale > .075 && upright(a) && upright(b)
      && distance(a[12], b[12]) < scale * .58 && distance(a[0], b[0]) < scale * .91
      && distance(a[9], b[9]) < scale * .66;
  }


  function track(hands, time) {
    if (!["idle","casting","granted","production"].includes(state)) return;
    const points = hands.map(hand => ({x:(1-hand[9].x)*1404, y:hand[9].y*790}));
    ritual.hands(points);
    if(state==="granted")return trackRefill(hands,time);
    if(state==="production"){play.track(hands,time);return;}
    if (state !== "idle" || input !== null) return;
    if (hands.length === 2 && joined(hands[0], hands[1])) return holdPrayer(time);
    joinedAt = 0;
    ritual.load(0);
    wishSpray.trail(wish, points, time);
    tell(hands.length === 2 ? "Palms together, fingertips pointing up." :
      hands.length ? "One hand found. Bring your other hand into view." : "Show both hands in front of the camera.");
  }

  // Rearm only after the hands part and join again.
  function trackRefill(hands, time) {
    if(hands.length!==2||!joined(hands[0],hands[1])){
      if(!separated)separated=time;
      if(time-separated>320)refillReady=true;
      palmStart=0;
    }else if(refillReady){
      if(!palmStart)palmStart=time;
      if(time-palmStart>520){palmStart=0;refillReady=false;double.click();}
    }else separated=0;
  }
  // Joined palms charge the ring for 420 ms, then the wish is cast.
  function holdPrayer(time) {
    if (!joinedAt) joinedAt = time;
    const amount = (time-joinedAt)/420;
    ritual.load(Math.min(amount,1));
    if (amount >= 1) cast();
    else tell("Hold that pose…");
  }

  function loop(time) {
    if (!stream || !wish || !handModel) return;
    try {
      if (video.readyState >= 2 && time - lastFrame > 60 && previousTime !== video.currentTime) {
        lastFrame = time;
        previousTime = video.currentTime;
        ritual.motion(video);
        track(handModel.detectForVideo(video, time).landmarks, time);
      }
      if (stream) frame = requestAnimationFrame(loop);
    } catch {
      stopCamera("Tracking paused. Hold the gold orb to pray or try the camera again.");
    }
  }

  function stopCamera(message = "") {
    if(state==="granted")result.querySelector(".takeaway").textContent="Your first refill is on the house.";
    generation++;
    cancelAnimationFrame(frame);
    ritual.clearTracking();
    if (input === null) ritual.load(0);
    releaseCamera();
    if(state==="production"){play.disconnect();updateGuide();message="";}
    joinedAt = lastFrame = 0;
    previousTime = -1;
    camera.setAttribute("aria-pressed", "false");
    camera.textContent = "Use camera";
    if (state === "setup") { enable.disabled = false; enable.textContent = "Try camera again"; }
    tell(message);
  }
  function releaseCamera() {
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
    handModel?.close();
    handModel = null;
  }

  camera.addEventListener("click", () => {
    if (camera.getAttribute("aria-pressed") === "true") return stopCamera();
    if (state !== "idle") return;
    startCamera();
  });

  // Each attempt gets a generation number; a newer attempt or a stop makes older ones give up.
  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) return stopCamera("Camera unavailable here. You can still use the golden orb.");
    const request = ++generation;
    camera.setAttribute("aria-pressed", "true"); camera.textContent = "Cancel";
    tell("Allow camera access for hand tracking. Video stays on your device.");
    try {
      if (!(await openStream(request))) return;
      const model = await loadHandModel(request);
      if (!model) return;
      handModel = model;
      camera.textContent = "Stop camera";
      if (state === "setup") leaveSetup(true);
      else frame = requestAnimationFrame(loop);
    } catch (error) { cameraFailed(request, error); }
  }
  async function openStream(request) {
    const media = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }, audio: false
    });
    if (request !== generation) { media.getTracks().forEach(track => track.stop()); return false; }
    stream = media;
    stream.getVideoTracks()[0].addEventListener("ended", () => { if (request === generation) stopCamera(); });
    video.srcObject = stream;
    await video.play();
    if (request !== generation) return false;
    tell("Getting ready to read your hands…");
    return true;
  }
  // MediaPipe hand tracking runs locally from assets/vision.
  async function loadHandModel(request) {
    const { HandLandmarker, FilesetResolver } = await import("./assets/vision/vision_bundle.mjs");
    const files = await FilesetResolver.forVisionTasks(new URL("assets/vision", document.baseURI).href);
    if (request !== generation) return null;
    const model = await HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: "assets/vision/hand_landmarker.task", delegate: "CPU" },
      runningMode: "VIDEO", numHands: 2, minHandDetectionConfidence: .46,
      minHandPresenceConfidence: .45, minTrackingConfidence: .48
    });
    if (request !== generation) { model.close(); return null; }
    return model;
  }
  function cameraFailed(request, error) {
    if (request !== generation) return;
    const reason = error.name === "NotAllowedError" ? "Camera access is off." : "Camera or hand tracking unavailable.";
    stopCamera(reason + (state === "setup" ? " Try again or use the orb instead." : " Hold the gold orb to pray."));
  }


  function cast() {
    if (state !== "idle") return;
    state = "casting";
    room.dataset.phase = state;
    cancelPress();
    stopCues();
    // Keep the camera only while needed; stop it on pause, exit or reflection.
    if (!handModel) stopCamera();
    tell("");
    stage.disabled = true;
    room.focus({ preventScroll: true });
    ritual.grant(!!granted, revealResult);
  }

  // A free refill is a real choice. It never asks for another camera session.
  const double = result.querySelector("#double");
  let tookRefill = false;
  double.addEventListener("click", () => {
    if (state !== "granted") return;
    clearTimeout(offerTimer);
    state = "casting";
    room.dataset.phase = state;
    result.hidden = true;
    room.focus({ preventScroll: true });
    wishEffects.sound(wish,"purchase");
    tookRefill = true;
    ritual.grant(true, revealResult, true);
  });

  const stop=room.querySelector("#break-loop");
  const cueBar=room.querySelector(".production-cue");
  const tally=room.querySelector("#production-tally");
  const directions=room.querySelector("#factory-hint");
  const reflection=createReflection(room);
  let blessings=0, startOverload=0, repeatTimer, adverts, guideTimer;
  let palmStart=0, separated=0, refillReady=false;
  const play=createOverload(room,reason=>{
    if(state!=="production"||room.dataset.phase!=="overload")return;
    room.dataset.finish=reason;
    stop.click();
  });

  function updateGuide() {
    if(state!=="production")return;
    const ready=room.dataset.phase==="overload";
    stop.hidden=!ready||!!handModel;
    if(preview&&ready&&handModel)return;
    if(!ready)directions.textContent=blessings<3?"Normal production":blessings<5?"Mass production":"Excessive production";
    else if(handModel)directions.textContent="Wave to distort the image. Lower both hands to finish.";
    else directions.textContent="Drag to distort. Click to burst. Pause to see your receipt.";
  }

  // One refill starts the run; only an explicit exit shows the receipt.
  function produce() {
    if(state!=="production")return;
    if(!document.hidden) {
      blessings++;
      ritual.order(blessings);
      tally.textContent=title()+" · "+String(blessings).padStart(2,"0")+" blessings";
      if(blessings<7) {
        updateGuide();
        wishEffects.sound(wish,blessings<6?"multiply":"advert");
      }
    }
    repeatTimer=setTimeout(produce,blessings<7?930:2750);
  }
  function stopFactory(){
    clearTimeout(repeatTimer);clearInterval(adverts);clearTimeout(guideTimer);
    stop.hidden=cueBar.hidden=true;
    play.end();
  }
  room.addEventListener("factory-ready",()=>{
    state="production";room.dataset.phase=state;
    blessings=preview?6:1;startOverload=0;
    cueBar.hidden=false;cueBar.classList.remove("explore");
    room.focus({preventScroll:true});
    produce();
  });
  room.addEventListener("overload-ready",()=>{
    startOverload=performance.now();
    delete room.dataset.finish;
    play.begin(preview,!!handModel);
    directions.textContent="System overload";
    guideTimer=setTimeout(()=>{
      cueBar.classList.add("explore");
      updateGuide();
    },1750);
    adverts=setInterval(()=>{
      if(!document.hidden&&!matchMedia("(prefers-reduced-motion: reduce)").matches)wishEffects.sound(wish,"advert");
    },920);
  });

  function showBill(record) {
    const duration=Math.max(0,Math.floor((performance.now()-startOverload)/1000));
    state="receipt";room.dataset.phase=state;
    stopFactory();wishEffects.silence();wishEffects.cue("end");stopCamera();
    reflection.show({wish,blessings,upgrades:blessings*2,duration,tookRefill,...record,...desire.snapshot()});
    if(preview) {
      const why=room.dataset.finish==="lowered"?"Both hands lowered":room.dataset.finish==="idle"?"Countdown finished":"View receipt pressed";
      room.querySelector(".chapter").textContent="TEST  /  "+why+"  /  "+duration+"s";
      room.querySelector(".story").textContent="Test run with simulated orders. "+why+" after "+duration+" seconds.";
    }
  }

  let offerTimer;
  const invitations={
    beauty:["Look at you glow.","A little less luminous? I can fix that."],
    love:["Feel those butterflies?","There they go. Want that first flutter back?"],
    body:["Every move feels like yours.","Lost the rhythm? I saved you another dance."],
    happy:["There’s that lovely rush.","The fizz never lasts. Shall I top you up?"],
    belong:["They saved you a seat.","They’re leaving already. Want a place at the next table?"],
    fame:["Hear that applause? It’s all for you.","Getting quiet, isn’t it? One more encore?"],
    peace:["Just breathe. The world can wait.","Hear it creeping back? I’ve got more quiet."]
  };
  function revealResult(record) {
    if(granted)return showBill(record);
    granted=wish;blessings=1;
    refillReady=false;palmStart=separated=0;
    state="granted";room.dataset.phase=state;
    wishEffects.sound(wish, "purchase");
    result.querySelector(".verdict").textContent = "Congratulations! Your wish came true.";
    const titleNode = result.querySelector("h1");
    titleNode.textContent = title();
    offerRefill();
    result.querySelector(".takeaway").textContent = handModel ?
      "Open your hands, then join them once more. The factory does the rest." : "One free refill starts the whole factory.";
    result.hidden = false;
    titleNode.focus({ preventScroll:true });
  }
  // The rush of the granted wish fades after 2.65 s into the shopkeeper's offer.
  function offerRefill() {
    const meaning=result.querySelector(".meaning");
    const [rush,offer]=invitations[wish];
    const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
    meaning.textContent=still?offer:rush;
    result.classList.toggle("faded",still);
    if(!still)offerTimer=setTimeout(()=>{
      if(state!=="granted")return;
      result.classList.add("faded");
      meaning.textContent=offer;
    },2650);
  }
  function pause() {
    if (!state || state === "lesson") return;
    cancelPress();
    stopCamera();wishEffects.silence();
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  window.addEventListener("pagehide", pause);
  window.addEventListener("blur", cancelPress);
  function enter(id) {
    wish = id;
    palmStart=separated=0;
    tookRefill = false;
    room.querySelector(".temple-bar span").textContent = title();
    state = "arriving";
    room.dataset.phase = state;
    room.querySelector(".prayer-controls").hidden = false;
    stage.disabled = true;
    result.hidden = true;
    tell("");
    wishSpray.place(room);
    ritual.enter(id);
  }
  function arrived() {
    wishEffects.cue("begin");
    state = "idle";
    room.dataset.phase = state;
    stage.disabled = false;
    room.focus({preventScroll:true});
    if (handModel && stream) frame = requestAnimationFrame(loop);
    if(preview){
      granted=wish;tookRefill=true;
      state="casting";room.dataset.phase=state;stage.disabled=true;
      ritual.grant(true,revealResult,true);
    }else cueTimer = setInterval(promptHands, 10000);
  }
  function exit() {
    clearTimeout(offerTimer);
    const outcome = state==="receipt"?"lesson":state;
    if(preview){granted=null;preview=false;}
    stopCues();cancelPress();stopCamera();stopFactory();
    if(state==="production")wishEffects.silence();
    ritual.exit();
    reflection.hide();
    result.hidden = true;
    state = null;
    delete room.dataset.phase;
    wish = null;
    wishSpray.place(document.querySelector(".boutique"));
    return outcome;
  }
  return {prepare, enter, arrived, exit, reset() {granted=null;blessings=0;}, canLeave() {
    return state === "idle" || state === "granted" || state === "lesson" || state==="production" || state==="receipt";
  }};
})();
