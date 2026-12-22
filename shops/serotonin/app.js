(() => {
 'use strict';
 // Confirmed orders feed the receipt; cart additions drive excitement and glitches.
 const cfg=SEROTONIN_CONFIG,$=id=>document.getElementById(id),fmt=new Intl.NumberFormat('vi-VN').format,money=n=>`${fmt(n)} VND`;
 const motionMedia=matchMedia('(prefers-reduced-motion: reduce)'),timers=new Set(),sounds=new Set();
 const model={view:'reception',phase:'idle',playing:false,seed:getSerotoninSeed(),adds:0,signalPressure:0,purchasedCount:0,purchaseHistory:[],orders:[],breakdownPending:false,featured:'fish',elapsed:0,mouthOpen:false,hostSpeaking:false,speechSerial:0,endingStage:null,endingElapsed:0,imprints:[],reduced:motionMedia.matches};
 let random=makeSerotoninRandom(model.seed),artwork=null,artworkPromise,ticker=null,lastTick=0,nextChat=0,nextDeal=12000,speechUntil=0,nextSpeech=0,nextMouth=0,speechStart=0,lastLine=-1,speechRandom=makeSerotoninRandom(model.seed^0x74ba91),sessionStarted=false,cart=new Map(),historyMessages=[],deals=['fish','shoes'];
 let soundEnabled=true,checkoutPhase='cart',receipt=null,addBannerTimer=null,voucher=null,cartReturnFocus=null,onReturn=null,returnPosition=null,dialogueComplete=false,receptionRun=0,toastTimer=null,typingIndex=0;
 const products=new Map(cfg.products.map(p=>[p.id,p])),getProduct=id=>products.get(id);
 const receiptArt=createSerotoninReceipt(model,()=>receiptBlip(2**([-3,0,2,4,5][Math.floor(Math.random()*5)]/12))),satisfaction=createSerotoninSatisfaction();
 let hostContext,hostBuffer,hostLoading,hostToken=0,hostMode=null,hostBlocked=false,dialogueTimer=null;
 let receptionWalking=false,ambienceLoading,ambiencePending=false,ambienceToken=0;
 let nextScreenLag=0,lagRandom=makeSerotoninRandom(model.seed^0x43bf91),screenLagBeats=0;
 let cartPromptDismissed=false;
 let bootReady=false;
 let musicToken=0,musicTrack=null;const musicBuffers={};
 let pressureTime=performance.now();
 let noiseLoading,noisePending=false,noiseToken=0,nextAudioGlitch=0,distortionUntil=0,distortionPitch=1.2;
 let endingTimer=null,endingLast=0,endingRun=0,reflectionStarted=0,transitionStarted=0;
 const reflectionLines=['Do you really want these things,','or the version of yourself they promised?','Leave it in your cart overnight. See if you still want it tomorrow.'];
 const reflectionIds=['reflection-first','reflection-second','ending-support'];
 function stopEndingSequence(){stopSound('typing');endingRun++;if(endingTimer)clearInterval(endingTimer);endingTimer=null;}

 let chatBeat=0,chatRandom=makeSerotoninRandom(model.seed^0x195b81);
 const catalogue=createSerotoninCatalogue({products:cfg.products,getSeed:()=>model.seed});
 // Track delayed effects so leaving or restarting cancels them.
 const schedule=(fn,delay)=>{const id=setTimeout(()=>{timers.delete(id);fn();},delay);timers.add(id);return id;};
 function clearScheduled(){for(const id of timers)clearTimeout(id);timers.clear();toastTimer=null;addBannerTimer=null;hideAddBanner();document.querySelectorAll('.cart-flight').forEach(e=>e.remove());$('toast').hidden=true;}
 function resize(){const scale=Math.min(innerWidth/1920,innerHeight/1080);$('composition').style.transform=`scale(${scale})`;positionCartPrompt();}
 function setMotion(value){model.reduced=value;if(value){clearScreenLag();if(model.view==='reception'&&document.querySelector('.scene-piece'))settleReception();}$('composition').classList.toggle('reduced-motion',value);$('motion-toggle').setAttribute('aria-pressed',String(value));$('motion-toggle').textContent=value?'Reduced motion':'Reduce motion';if(model.phase==='ending'&&model.endingStage==='receipt')receiptArt.resume();}
 // Stop active clips and cancel pending scene audio when leaving or muting.
 function stopSound(name){if(!name||name==='music'){musicToken++;musicTrack=null;}if(!name||name==='noise'){noiseToken++;noisePending=false;nextAudioGlitch=0;distortionUntil=0;}if(!name||name==='ambience'){ambienceToken++;ambiencePending=false;}if(!name||name==='host'){hostToken++;hostMode=null;}for(const a of sounds)if(!name||a._name===name)a._dispose();}
 function stopAudio(){stopSound();}
 function play(name,level=.5,{duration=0,rate=1,loop=false,offset=0}={}){
  if(!soundEnabled||document.hidden||!cfg.sounds[name])return;
  if(loop&&[...sounds].some(a=>a._name===name))return;
  if(name!=='add')stopSound(name);
  const a=new Audio(cfg.sounds[name]);let timer;
  a._name=name;a.volume=Math.min(.8,level)*.3;a.playbackRate=rate;a.preservesPitch=false;a.loop=loop;
  if(offset)a.addEventListener('loadedmetadata',()=>{a.currentTime=Math.min(offset,Math.max(0,a.duration-.5));},{once:true});
  a._dispose=()=>{clearTimeout(timer);a.pause();sounds.delete(a);a._source?.disconnect();};
  sounds.add(a);a.onended=a._dispose;a.onerror=()=>{a._dispose();announce('A sound file could not load.');};
  if(duration)a.onplaying=()=>{if(!timer)timer=setTimeout(a._dispose,duration);};
  a.play().catch(()=>{a._dispose();if(name==='host'){hostMode=null;hostBlocked=true;}});
 }
 // Blend the end into the start of decoded loops to avoid clicks and restart gaps.
 function blendLoop(buffer){
  const fade=Math.min(Math.round(buffer.sampleRate*.04),Math.floor(buffer.length/4)),length=buffer.length-fade;
  const loop=hostContext.createBuffer(buffer.numberOfChannels,length,buffer.sampleRate);
  for(let ch=0;ch<buffer.numberOfChannels;ch++){
   const input=buffer.getChannelData(ch),out=loop.getChannelData(ch);out.set(input.subarray(0,length));
   for(let i=0;i<fade;i++){const t=i/fade;out[i]=input[length+i]*(1-t)+input[i]*t;}
  }
  return loop;
 }
 // Each receipt item click plays the supplied blip at a slightly different pitch.
 function blipsAllowed(){return soundEnabled&&!document.hidden&&model.view==='ending'&&['transition','receipt'].includes(model.endingStage);}
 function receiptBlip(rate){
  if(blipsAllowed())play('blip',.35,{rate});
 }
 // Receipt ambience continues while the artwork is paused, until the scene is left.
 async function receiptAmbience(){
  if(!soundEnabled||document.hidden||ambiencePending||[...sounds].some(a=>a._name==='ambience'))return;
  if(location.protocol==='file:'){play('ambience',.6,{loop:true});return;}
  const token=ambienceToken;ambiencePending=true;
  try{
   hostContext ||= new (window.AudioContext||window.webkitAudioContext)();
   await hostContext.resume();
   ambienceLoading ||= fetch(cfg.sounds.ambience).then(r=>{if(!r.ok)throw new Error('Receipt sound');return r.arrayBuffer();}).then(b=>hostContext.decodeAudioData(b)).then(blendLoop);
   const buffer=await ambienceLoading;
   if(token!==ambienceToken||!soundEnabled||document.hidden)return;
   if(hostContext.state!=='running')return;
   const source=hostContext.createBufferSource(),gain=hostContext.createGain();
   source.buffer=buffer;source.loop=true;gain.gain.value=.18;source.connect(gain);gain.connect(hostContext.destination);
   const clip={_name:'ambience',_dispose:()=>{source.stop();source.disconnect();gain.disconnect();sounds.delete(clip);}};
   sounds.add(clip);source.start();
  }catch{if(token===ambienceToken)ambienceLoading=null;}
  finally{if(token===ambienceToken)ambiencePending=false;}
 }
 // Music follows the scene; one decoded loop continues across live/shop navigation.
 async function syncMusic(){
  const track=model.view==='reception'?'receptionMusic':model.playing&&model.phase==='active'?'liveMusic':null;
  if(!track||!soundEnabled||document.hidden){stopSound('music');return;}
  if(musicTrack===track)return;
  stopSound('music');musicTrack=track;const token=musicToken;
  try{
   hostContext ||= new (window.AudioContext||window.webkitAudioContext)();
   await hostContext.resume();
   musicBuffers[track] ||= decodeSceneSound(track);
   const buffer=await musicBuffers[track];
   if(token!==musicToken||!soundEnabled||document.hidden)return;
   if(hostContext.state!=='running'){musicTrack=null;return;}
   const source=hostContext.createBufferSource(),gain=hostContext.createGain();
   source.buffer=buffer;source.loop=true;gain.gain.value=track==='receptionMusic'?.13:.10;
   source.connect(gain);gain.connect(hostContext.destination);
   const clip={_name:'music',track,gain,_dispose:()=>{source.stop();source.disconnect();gain.disconnect();sounds.delete(clip);}};
   sounds.add(clip);source.start();
  }catch{if(token===musicToken){musicTrack=null;delete musicBuffers[track];}}
 }
 function syncSceneAudio(){
  if(!bootReady)return;
  syncMusic();syncNoise();
  if(model.view==='reception'&&receptionWalking)play('walking',.7,{loop:true});else stopSound('walking');
  if(model.view==='ending'&&['transition','receipt'].includes(model.endingStage)){receiptAmbience();}else{stopSound('ambience');stopSound('blip');}
 }
 // Decode once and blend the loop boundary so the livestream has no restart gap.
 async function hostAudio(mode){
  if(!soundEnabled||document.hidden||hostBlocked||hostMode===mode)return;
  stopSound('host');hostMode=mode;const token=hostToken;
  try{
   hostContext ||= new (window.AudioContext||window.webkitAudioContext)();
   hostContext.resume().catch(()=>{});
   hostLoading ||= decodeSceneSound('host');
   hostBuffer=await hostLoading;
   if(token!==hostToken||!soundEnabled||document.hidden)return;
   if(hostContext.state!=='running'){hostMode=null;hostBlocked=true;return;}
   const source=hostContext.createBufferSource(),gain=hostContext.createGain();
   source.buffer=hostBuffer;source.loop=true;source.playbackRate.value=mode==='live'?1.2:1;
   gain.gain.value=mode==='live'?.12:.21;
   const dry=hostContext.createGain(),wet=hostContext.createGain(),shape=hostContext.createWaveShaper(),filter=hostContext.createBiquadFilter();
   const curve=new Float32Array(4096);
   for(let i=0;i<curve.length;i++){const x=i*2/(curve.length-1)-1;curve[i]=Math.round(Math.tanh(x*4)*24)/24*.42;}
   shape.curve=curve;shape.oversample='2x';filter.type='lowpass';filter.frequency.value=1800;
   dry.gain.value=1;wet.gain.value=0;
   source.connect(dry);dry.connect(gain);source.connect(shape);shape.connect(filter);filter.connect(wet);wet.connect(gain);gain.connect(hostContext.destination);
   const clip={_name:'host',gain,source,dry,wet,_dispose:()=>{source.stop();for(const node of [source,dry,wet,shape,filter,gain])node.disconnect();sounds.delete(clip);}};
   sounds.add(clip);source.start();
  }catch{if(token===hostToken){hostMode=null;hostLoading=null;}}
 }
 function syncHostSound(){
  syncSceneAudio();
  if(model.view==='reception'&&typingIndex>0&&typingIndex<cfg.receptionLine.length)hostAudio('reception');
  else if(model.playing&&model.phase==='active')hostAudio('live');
  else stopSound('host');
 }
 // A small local bundle lets decoded audio work when index.html opens directly.
 let localAudio;
 async function decodeSceneSound(name){
  let url=cfg.sounds[name];
  if(location.protocol==='file:'&&!url.startsWith('blob:')){
   localAudio ||= new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src='assets/file-audio.js';
    script.onload=()=>resolve(window.SEROTONIN_FILE_AUDIO);script.onerror=()=>reject(new Error('Local audio bundle'));
    document.head.append(script);
   });
   url=(await localAudio)[name];
  }
  const response=await fetch(url);if(!response.ok)throw new Error('Scene audio');
  return blendLoop(await hostContext.decodeAudioData(await response.arrayBuffer()));
 }
 // Noise rises with purchases; short pitch bends and a crushed voice fade back to clean speech.
 function pressureTarget(){return model.adds<4?0:Math.min(.55,.08+(model.adds-4)*(.47/11));}
 function pressure(){return model.playing&&model.phase==='active'?model.signalPressure:0;}
 async function startNoise(){
  if(noisePending||[...sounds].some(a=>a._name==='noise'))return;
  const token=noiseToken;noisePending=true;
  try{
   hostContext ||= new (window.AudioContext||window.webkitAudioContext)();
   await hostContext.resume();
   noiseLoading ||= decodeSceneSound('noise');
   const buffer=await noiseLoading;
   if(token!==noiseToken||!soundEnabled||document.hidden||!pressure()||hostContext.state!=='running')return;
   const source=hostContext.createBufferSource(),gain=hostContext.createGain();
   source.buffer=buffer;source.loop=true;gain.gain.value=0;source.connect(gain);gain.connect(hostContext.destination);
   const clip={_name:'noise',gain,_dispose:()=>{source.stop();source.disconnect();gain.disconnect();sounds.delete(clip);}};
   sounds.add(clip);source.start();
  }catch{if(token===noiseToken)noiseLoading=null;}
  finally{if(token===noiseToken)noisePending=false;}
 }
 function syncNoise(){
  const amount=pressure(),now=performance.now();
  if(!amount||!soundEnabled||document.hidden){stopSound('noise');return;}
  startNoise();
  if(amount>.18&&now>=nextAudioGlitch){
   if(nextAudioGlitch){distortionUntil=now+300+Math.random()*450;distortionPitch=Math.random()<.5?.88+Math.random()*.16:1.35+Math.random()*.2;}
   nextAudioGlitch=now+3000+Math.random()*3500;
  }
  const warped=now<distortionUntil;
  for(const clip of sounds){
   if(clip._name==='noise')clip.gain.gain.setTargetAtTime(.38*amount**1.2,hostContext.currentTime,.45);
   if(clip._name==='host'&&hostMode==='live'&&clip.gain){
    const time=hostContext.currentTime,mix=warped?.7:0;
    clip.gain.gain.setTargetAtTime(.12*(1-.65*amount),time,.08);
    clip.dry.gain.setTargetAtTime(1-mix,time,.045);clip.wet.gain.setTargetAtTime(mix,time,.045);
    clip.source.playbackRate.setTargetAtTime(warped?distortionPitch:1.2,time,.07);
   }
  }
 }
 // Use Wishify's interface recordings and levels for shared controls.
 const uiLevels={hover:.065,click:.155,confirm:.094,open:.076,close:.087,on:.122,off:.119};
 let lastHover=0;
 function uiSound(name,always=false){
  if((!soundEnabled&&!always)||document.hidden)return;
  if(name==='hover'){if(performance.now()-lastHover<70)return;lastHover=performance.now();}
  stopSound('ui');
  const file={on:'sound-on',off:'sound-off',open:'panel-open',close:'panel-close'}[name]||name,a=new Audio('../wishify/sounds/ui/ui-'+file+'.wav');
  a._name='ui';a.volume=uiLevels[name];a._dispose=()=>{a.pause();sounds.delete(a);};
  sounds.add(a);a.onended=a._dispose;a.onerror=a._dispose;a.play().catch(a._dispose);
 }
 document.addEventListener('pointerover',e=>{const b=e.target.closest('button');if(e.pointerType==='mouse'&&b&&!b.disabled&&!b.contains(e.relatedTarget)&&navigator.userActivation.hasBeenActive)uiSound('hover');});
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled||b.dataset.add||['confirm-checkout','settings-sound','settings-motion'].includes(b.id)||b.classList.contains('panel-close'))return;
  if(b.id==='sound-toggle'){uiSound(soundEnabled?'on':'off',true);return;}
  const kind=b.dataset.panel||b.id==='cart-toggle'?'open':/close|dismiss/.test(b.id)?'close':/watch-live|view-receipt|receipt-save|checkout/.test(b.id)?'confirm':'click';
  uiSound(kind);
 });
 document.querySelectorAll('.club-panel').forEach(panel=>panel.addEventListener('close',()=>uiSound('close')));
 function announce(text){$('a11y-status').textContent=text;}
 function toast(text){if(toastTimer){clearTimeout(toastTimer);timers.delete(toastTimer);}$('toast').textContent=text;$('toast').hidden=false;toastTimer=schedule(()=>{$('toast').hidden=true;toastTimer=null;},2200);announce(text);}
 // Switch visible scenes without recreating the live canvas.
 function setRoute(view,mode='push'){model.view=view;document.body.dataset.view=view;for(const id of ['reception','experience','ending','departure'])$(id).hidden=id!==(view==='live'||view==='shop'?'experience':view);$('broadcast').hidden=!(view==='live'||view==='shop');if(mode==='push'&&location.hash!==`#${view}`)history.pushState({view},'',`#${view}`);else if(mode==='replace')history.replaceState({view},'',`#${view}`);refreshCartPrompt();}
 function pauseSession(){clearScreenLag();model.playing=false;model.mouthOpen=false;model.hostSpeaking=false;if(ticker)clearInterval(ticker);ticker=null;artwork?.stop();stopAudio();}
 // Reception is one cancellable entrance timeline. Both mouth poses share the walking body.
 function stopReceptionMotion(){
  receptionWalking=false;stopSound('walking');
  $('reception').getAnimations({subtree:true}).forEach(a=>a.cancel());
 }
 function revealReceptionCRT(){
  const crt=document.querySelector('.counter-crt');
  if(crt.classList.contains('on-stage'))return;
  crt.classList.add('on-stage');
  if(!model.reduced)crt.animate([{transform:'translateX(-650px)',opacity:0},{transform:'translateX(12px)',opacity:1,offset:.86},{transform:'translateX(0)',opacity:1}],{duration:850,easing:'cubic-bezier(.2,.7,.3,1)'});
 }
 function settleReception(){
  receptionRun++;stopReceptionMotion();$('reception').classList.add('intro-complete');
  document.querySelectorAll('#reception .scene-piece').forEach(e=>e.classList.add('on-stage'));
  $('reception-character').classList.add('arrived');$('dialogue').hidden=false;finishDialogue();
 }
 function reception(mode='push'){
  if(model.breakdownPending){failSignal();return;}
  if(model.phase==='failure'||model.phase==='ending'){showEnding(mode);return;}
  closeCart(false);pauseSession();clearScheduled();stopReceptionMotion();receptionRun++;setRoute('reception',mode);
  const scene=$('reception'),character=$('reception-character'),body=character.querySelector('.reception-body');
  scene.classList.remove('intro-complete');
  const pieces=[...scene.querySelectorAll('.shelves,.sold-sticker,.sale-sticker,.counter,.counter-crt')];
  pieces.forEach(e=>{e.classList.add('scene-piece');e.classList.remove('on-stage');});
  character.classList.remove('arrived','speaking');$('dialogue').hidden=true;$('reception-actions').hidden=true;$('dialogue-text').textContent='';$('skip-dialogue').hidden=false;typingIndex=0;
  const run=receptionRun,valid=()=>run===receptionRun&&model.view==='reception';
  const later=(fn,ms)=>schedule(()=>{if(valid())fn();},ms);
  const reveal=(selector,frames,duration)=>{const e=scene.querySelector(selector);e.classList.add('on-stage');if(!model.reduced)e.animate(frames,{duration,easing:'cubic-bezier(.2,.7,.3,1)'});};
  const init=async()=>{
   await Promise.all([...scene.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));
   if(!valid())return;
   if(model.reduced){settleReception();return;}
   later(()=>{play('swoosh',.7);reveal('.shelves',[{transform:'translateX(-1120px)'},{transform:'translateX(0)'}],750);},350);
   const rng=makeSerotoninRandom(model.seed^0x7ac912);
   const stickers=['.sold-one','.sale-one','.sold-two','.sale-two','.sale-three','.sold-three'];
   stickers.forEach((selector,i)=>{
    const e=scene.querySelector(selector),base=parseFloat(getComputedStyle(e).getPropertyValue('--sticker-angle'))||0,amplitude=6+rng()*3;
    const duration=1500+rng()*900;
    later(()=>{
     e.classList.add('on-stage');play('pop',.7);
     const slap=e.animate([{transform:`rotate(${base-15}deg) scale(1.8)`,opacity:0},{transform:`rotate(${base+3}deg) scale(.91)`,opacity:1,offset:.48},{transform:`rotate(${base-2}deg) scale(1.04)`,opacity:1,offset:.73},{transform:`rotate(${base}deg) scale(1)`,opacity:1}],{duration:230,easing:'steps(2,end)'});
     slap.onfinish=()=>{
      if(!valid())return;
      // Hold each tilted pose, then snap into the next one.
      const beats=[[0,0],[.12,0],[.17,1.12],[.23,.9],[.43,.9],[.48,-1.1],[.55,-.85],[.76,-.85],[.81,.5],[.87,.3],[.94,.3],[1,0]];
      e.animate(beats.map(([offset,n])=>({transform:`rotate(${base+n*amplitude}deg) translateY(${-Math.abs(n)*4}px)`,offset,easing:'steps(1,end)'})),{duration,iterations:Infinity});
     };
    },1000+i*180);
   });
   later(()=>reveal('.counter',[{transform:'translateY(355px)'},{transform:'translateY(0)'}],650),1700);
   later(()=>{
    character.classList.add('arrived');receptionWalking=true;syncSceneAudio();
    character.animate([{transform:'translateX(900px)'},{transform:'translateX(0)'}],{duration:2300,easing:'linear'});
    body.animate([{transform:'translateY(0) rotate(-.5deg)'},{transform:'translateY(-13px) rotate(.5deg)',offset:.45},{transform:'translateY(0) rotate(-.5deg)'}],{duration:330,iterations:7,easing:'ease-in-out'});
   },1950);
   later(()=>{receptionWalking=false;stopSound('walking');},4260);
   later(()=>{
    scene.classList.add('intro-complete');$('dialogue').hidden=false;
    $('dialogue').animate([{opacity:0,transform:'translateY(15px) scale(.97)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:280,easing:'ease-out'});
    if(dialogueComplete)finishDialogue();else typeDialogue(run);
   },4300);
  };init();syncSceneAudio();
 }
 function typeDialogue(run){
  if(run!==receptionRun||model.view!=='reception'||typingIndex>=cfg.receptionLine.length)return;
  const text=cfg.receptionLine;typingIndex++;const visible=text.slice(0,typingIndex);$('dialogue-text').textContent=visible;
  if(visible.toLowerCase().includes('livestream'))revealReceptionCRT();
  const char=text[typingIndex-1],pause=/[,.!?]/.test(char),speaking=!pause&&Math.floor(typingIndex/3)%2===0;
  syncHostSound();$('reception-character').classList.toggle('speaking',speaking);
  if(typingIndex>=text.length){finishDialogue();return;}dialogueTimer=schedule(()=>typeDialogue(run),pause?230:27);
 }
 function finishDialogue(){
  // Keep the entrance token intact so sticker sway survives the end of speech.
  stopSound('host');typingIndex=cfg.receptionLine.length;$('dialogue-text').textContent=cfg.receptionLine;$('reception-character').classList.remove('speaking');$('skip-dialogue').hidden=true;$('reception-actions').hidden=false;dialogueComplete=true;revealReceptionCRT();announce(cfg.receptionLine);
 }
 // One session clock drives host speech, simulated chat and featured deals.
 function ensureSession(){if(sessionStarted)return;sessionStarted=true;model.phase='active';model.elapsed=0;nextChat=450;nextDeal=cfg.livePacing.dealMin;addMessage('club host','Welcome to our Mega Live Sale! ✦');addMessage('peach.exe','Fishy clipsy is calling my name 💗');addMessage('mimi','I’m just here to look…');speak();renderDeals();}
 function startTicker(){if(ticker)return;lastTick=performance.now();ticker=setInterval(()=>{const now=performance.now();if(!model.playing||document.hidden){lastTick=now;return;}const dt=Math.min(400,now-lastTick);model.elapsed+=dt;satisfaction.tick(dt);updateScreenLag(now);lastTick=now;if(model.phase==='active'){
    if(model.elapsed>=nextSpeech)speak();model.hostSpeaking=model.elapsed<speechUntil;
    syncHostSound();
    if(!model.hostSpeaking)model.mouthOpen=false;
    else if(model.elapsed>=nextMouth){const phrasePause=(model.elapsed-speechStart)%1400>1190;model.mouthOpen=phrasePause?false:!model.mouthOpen;nextMouth=model.elapsed+(phrasePause?180:model.mouthOpen?110+speechRandom()*100:70+speechRandom()*70);}
   }else{model.mouthOpen=false;model.hostSpeaking=false;}
   if(model.elapsed>=nextChat&&model.phase==='active'){fictionalChat();nextChat=model.elapsed+chatDelay();}
   if(model.elapsed>=nextDeal&&model.phase==='active'){const available=cfg.products.filter(p=>!p.soldOut);const choices=available.filter(p=>p.id!==model.featured);model.featured=choices[Math.floor(random()*choices.length)].id;deals=[model.featured,available.find(p=>p.id!==model.featured).id];speak();renderDeals();nextDeal=model.elapsed+cfg.livePacing.dealMin+random()*(cfg.livePacing.dealMax-cfg.livePacing.dealMin);}
  },100);}
 async function shopping(view,mode='push',focusItem=null){
  if(model.breakdownPending)return;
  if(model.phase==='failure'||model.phase==='ending'){showEnding(mode);return;}
  receptionRun++;stopReceptionMotion();$('reception-character').classList.remove('speaking');closeCart(false);ensureSession();setRoute(view,mode);$('live-screen').hidden=view!=='live';$('shop-screen').hidden=view!=='shop';$('live-tab').classList.toggle('active',view==='live');$('shop-tab').classList.toggle('active',view==='shop');$('live-tab').setAttribute('aria-pressed',String(view==='live'));$('shop-tab').setAttribute('aria-pressed',String(view==='shop'));
  $(view==='live'?'live-stage-slot':'shop-stage-slot').append($('broadcast'));if(view==='shop')catalogue.refresh();model.playing=true;startTicker();if(!artworkPromise)artworkPromise=createSerotoninArtwork(model).then(a=>{artwork=a;return a;}).catch(e=>{toast('The live artwork could not load. Check the artwork files.');console.error(e);});
  await artworkPromise;if(model.playing&&!document.hidden)artwork?.start();if(focusItem)catalogue.focus(focusItem);
 }
 function speak(){
  const p=getProduct(model.featured),lines=[`${p.name} — your next little obsession!`,`${fmt(p.price)} VND for ${p.name}. Look at that deal!`,`A new look, a new you? ${p.name} is waiting.`,`Just one more little thing… how about ${p.name}?`,`The live price is ${fmt(p.price)} VND. Take a closer look!`,`${p.name}, a little treat for your next era.`,`You came to browse. Now ${p.name} has your attention!`,`A full cart, a fresh identity? Meet ${p.name}.`];
  let pick=Math.floor(speechRandom()*lines.length);if(pick===lastLine)pick=(pick+1)%lines.length;lastLine=pick;
  $('host-caption').textContent=`“${lines[pick]}”`;model.speechSerial++;speechStart=model.elapsed;speechUntil=model.elapsed+cfg.livePacing.speechMin+speechRandom()*(cfg.livePacing.speechMax-cfg.livePacing.speechMin);nextSpeech=speechUntil+cfg.livePacing.pauseMin+speechRandom()*(cfg.livePacing.pauseMax-cfg.livePacing.pauseMin);nextMouth=model.elapsed;model.hostSpeaking=true;
 }

 // Chat uses uneven pauses; user messages remain local to this visit.
 function chatDelay(){
  // Alternating lulls, ordinary replies and short clusters; each duration is sampled.
  const rhythm=cfg.livePacing.chatRhythm,phase=chatBeat++%7,range=phase===0?rhythm.lull:phase<4?rhythm.burst:rhythm.normal;
  return range[0]+chatRandom()*(range[1]-range[0]);
 }
 function addMessage(name,text,own=false){const width=text.length<17?44+chatRandom()*12:text.length<45?65+chatRandom()*16:93+chatRandom()*7;historyMessages.push({name,text,own,time:model.elapsed,width:Math.round(width)});if(historyMessages.length>100)historyMessages.shift();renderChat();}
 function renderChat(){const feed=$('chat-feed');feed.replaceChildren();const shown=historyMessages.slice(-6);for(const [i,m] of shown.entries()){const li=document.createElement('li');li.classList.toggle('own',m.own);li.classList.toggle('incoming',i===shown.length-1);li.style.setProperty('--bubble-width',m.width+'%');li.classList.toggle('long-message',m.text.length>65);const b=document.createElement('b');b.textContent=m.name;const span=document.createElement('span');span.textContent=m.text;li.append(b,span);feed.append(li);}if(feed.clientHeight){while(feed.children.length>1&&feed.firstElementChild.getBoundingClientRect().top<feed.getBoundingClientRect().top)feed.firstElementChild.remove();}feed.scrollTop=feed.scrollHeight;}
 function fictionalChat(){const p=getProduct(model.featured),name=cfg.usernames[Math.floor(random()*cfg.usernames.length)];
  const pool=[...cfg.comments,'omg 💗','wait…','NEED','✦ ✦ ✦','so cute!','I said I was only looking but now I am imagining a whole new outfit around {item}.','Does anyone else have three things just like this at home and still want another one?','{item} looks so good here. Will I still want it after the live ends?'];
  let lines=pool.map(line=>line.replaceAll('{item}',p.name)).filter(line=>!historyMessages.slice(-3).some(m=>m.text===line));let line=lines[Math.floor(random()*lines.length)];if(model.adds>=10&&random()<.4)line=['Did the stream freeze for anyone else?','The signal is getting weird…','Wait, I can barely see it now'][Math.floor(random()*3)];addMessage(name,line);$('viewer-count').textContent=fmt(2400+Math.floor(random()*260));}
 function sendChat(event){event.preventDefault();const input=$('chat-input'),value=input.value.trim();if(!value||model.phase!=='active')return;addMessage('You',value,true);input.value='';announce('Message sent.');}
 function renderDeals(){const parent=$('live-deals');parent.replaceChildren();for(const id of deals){const p=getProduct(id),card=document.createElement('article');card.className='deal-card';card.innerHTML=`<img class="deal-picture" src="assets/redesign/${p.image}.webp" alt="${p.name}"><div class="deal-info"><h2>${p.name}</h2><s>${fmt(p.oldPrice)}</s><strong>${fmt(p.price)}</strong></div><div class="deal-actions"><span class="sale-banner">SALE ${p.sale}%</span><button class="see-more" data-see="${p.id}">View item</button><button class="buy-now" data-add="${p.id}">Buy now</button></div>`;parent.append(card);}}
 function renderGrid(){catalogue.reset();}
 // Totals use one selected voucher and the current cart quantities.
 function cartCount(){return Array.from(cart.values()).reduce((a,b)=>a+b,0);}
 function subtotal(){return Array.from(cart).reduce((sum,[id,q])=>sum+getProduct(id).price*q,0);}
 function totals(){const sub=subtotal(),discount=voucher==='half'&&sub>=500000?Math.round(sub*.5):0;return{sub,discount,total:sub-discount};}
 function updateBadge(){$('cart-badge').textContent=cartCount();$('cart-toggle').setAttribute('aria-label',`Open cart, ${cartCount()} items`);refreshCartPrompt();}
 // A single checkout invitation per visit, triggered by the same cumulative adds as the glitch.
 function positionCartPrompt(){
  const prompt=$('cart-prompt');if(prompt.hidden)return;
  const frame=$('composition').getBoundingClientRect(),button=$('cart-toggle').getBoundingClientRect(),scale=frame.width/1920;
  const center=(button.left+button.width/2-frame.left)/scale,left=Math.max(24,Math.min(1920-464,center-360));
  prompt.style.left=left+'px';prompt.style.setProperty('--cart-tail', (center-left-12)+'px');
 }
 function refreshCartPrompt(){
  const show=!cartPromptDismissed&&model.adds>=cfg.screenLagAt&&cartCount()>0&&model.phase==='active'&&['live','shop'].includes(model.view)&&$('cart-drawer').hidden;
  $('cart-prompt').hidden=!show;$('cart-toggle').classList.toggle('cart-urgent',show);
  if(show){$('cart-toggle').setAttribute('aria-describedby','cart-prompt-message');positionCartPrompt();}
  else $('cart-toggle').removeAttribute('aria-describedby');
 }
 function dismissCartPrompt(){cartPromptDismissed=true;refreshCartPrompt();}
 function fly(source){if(model.reduced||!source)return;const r=$('composition').getBoundingClientRect(),from=source.getBoundingClientRect(),to=$('cart-toggle').getBoundingClientRect(),scale=r.width/1920;const el=document.createElement('span');el.className='cart-flight';el.textContent='+1';const x=(from.left+from.width/2-r.left)/scale,y=(from.top+from.height/2-r.top)/scale;el.style.left=x+'px';el.style.top=y+'px';$('composition').append(el);el.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(${(to.left+to.width/2-r.left)/scale-x}px,${(to.top+to.height/2-r.top)/scale-y}px) scale(.55)`,opacity:.4}],{duration:650,easing:'cubic-bezier(.15,.6,.3,1)'});schedule(()=>el.remove(),700);}
 // Successful adds drive immediate excitement and cumulative signal pressure.
 // Checkout alone records confirmed purchase history.
 function hideAddBanner(){
  $('add-banner').getAnimations({subtree:true}).forEach(a=>a.cancel());
  $('add-banner').hidden=true;$('add-stars').replaceChildren();
 }
 function showAddBanner(){
  if(addBannerTimer){clearTimeout(addBannerTimer);timers.delete(addBannerTimer);}
  hideAddBanner();$('add-banner').hidden=false;
  const word=$('add-word'),rng=makeSerotoninRandom(model.seed^Math.imul(model.adds,7919));
  if(!model.reduced){
   word.animate([{transform:'translate(-50%,-50%) scale(1.9) rotate(-15deg)',opacity:0},{transform:'translate(-50%,-50%) scale(.9) rotate(3deg)',opacity:1,offset:.14},{transform:'translate(-50%,-50%) scale(1.05) rotate(-5deg)',opacity:1,offset:.24},{transform:'translate(-50%,-50%) scale(1) rotate(-3deg)',opacity:1,offset:.36},{transform:'translate(-50%,-50%) scale(1) rotate(-3deg)',opacity:1,offset:.68},{transform:'translate(-50%,-50%) scale(.8) rotate(5deg)',opacity:0}],{duration:1050,easing:'ease-out',fill:'forwards'});
   for(let i=0;i<20;i++){
    const star=document.createElement('span'),angle=(i+rng()*.6)*Math.PI*2/20,distance=340+rng()*460,size=28+rng()*55;
    star.className='add-star';star.style.width=star.style.height=`${size}px`;star.style.background=['#ffce00','#aaec00','#ffffff','#ff00ba'][i%4];$('add-stars').append(star);
    const x=Math.cos(angle)*distance,y=Math.sin(angle)*distance*.66;
    star.animate([{transform:'translate(-50%,-50%) scale(.15) rotate(0deg)',opacity:0},{transform:`translate(calc(-50% + ${x*.25}px),calc(-50% + ${y*.25}px)) scale(1.2) rotate(45deg)`,opacity:1,offset:.18},{transform:`translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) scale(.3) rotate(${120+rng()*240}deg)`,opacity:0}],{duration:700+rng()*350,delay:30+rng()*80,easing:'cubic-bezier(.12,.65,.4,1)',fill:'both'});
   }
  }
  addBannerTimer=schedule(()=>{hideAddBanner();addBannerTimer=null;},1150);
 }
 function clearScreenLag(){
  $('composition').classList.remove('screen-lag');$('screen-lag-overlay').hidden=true;nextScreenLag=0;
 }
 function updateScreenLag(now=performance.now()){
  const dt=Math.max(0,Math.min(250,now-pressureTime));pressureTime=now;
  model.signalPressure+=(pressureTarget()-model.signalPressure)*(1-Math.exp(-dt/650));
  if(!pressure()||model.reduced){clearScreenLag();return;}
  const root=$('composition');root.classList.add('screen-lag');$('screen-lag-overlay').hidden=false;
  const strength=pressure();
  root.style.setProperty('--lag-opacity',String(.27*strength));
  if(now<nextScreenLag)return;
  const kick=lagRandom()<strength*.7;
  root.style.setProperty('--lag-rgb',`${kick?strength*4:0}px`);
  root.style.setProperty('--lag-blur',`${kick?strength*.8:0}px`);
  root.style.setProperty('--lag-x',`${kick?(lagRandom()-.5)*(strength*21):0}px`);
  root.style.setProperty('--lag-y',`${kick?(lagRandom()-.5)*6*strength:0}px`);
  root.style.setProperty('--lag-skew',`${kick?(lagRandom()-.5)*.7*strength:0}deg`);
  root.style.setProperty('--lag-shift',`${kick?(lagRandom()-.5)*35*strength:0}deg`);
  root.style.setProperty('--lag-slice',`${Math.floor(lagRandom()*95)}%`);
  nextScreenLag=now+100+lagRandom()*(450-strength*230);screenLagBeats++;
 }
 function addToCart(id,source){const p=getProduct(id);if(!p||p.soldOut||model.phase!=='active'||model.breakdownPending)return false;cart.set(id,(cart.get(id)||0)+1);model.adds++;satisfaction.add();updateScreenLag();syncNoise();showAddBanner();$('signal-meter').textContent=model.adds<5?'LIVE':model.adds<10?'SIGNAL UNSTABLE':'SIGNAL FADING';model.imprints.push(SerotoninPrint.stamp(p,model.adds,model.seed,model.elapsed));checkoutPhase='cart';updateBadge();play('add',.7);fly(source);announce(`${p.name} added. ${cartCount()} items in your cart.`);if(!$('cart-drawer').hidden)renderCart();return true;}
 // Freeze purchased lines and split the voucher discount without losing rounding đồng.
 function confirmPurchase(){
  if(checkoutPhase!=='review'||!cart.size||model.breakdownPending)return;
  const summary=totals(),count=cartCount(),orderId=`SC-${String(model.orders.length+1).padStart(3,'0')}`;
  let running=0,allocated=0;
  const lines=Array.from(cart,([id,quantity],i)=>{
   const p=getProduct(id),sub=p.price*quantity;running+=sub;
   const next=Math.round(summary.discount*running/summary.sub),discount=next-allocated;allocated=next;
   return Object.freeze({id:p.id,name:p.name,image:p.image,quantity,unitPrice:p.price,subtotal:sub,discount,lineTotal:sub-discount,
    orderId,index:i+1,key:SerotoninPrint.hash(`${orderId}/${id}/${quantity}`,model.seed)});
  });
  const order=Object.freeze({id:orderId,...summary,count,lines:Object.freeze(lines),time:model.elapsed});
  model.orders.push(order);model.purchaseHistory.push(...lines);model.purchasedCount+=count;
  receipt=order;cart.clear();updateBadge();checkoutPhase='confirmed';renderCart();
  announce('Order confirmed. No payment taken.');
  if(model.purchasedCount>=cfg.purchaseThreshold)failSignal();
  else play('confirm',.8);

 }
 // The drawer switches between quantities, order review and confirmation.
 function openCart(){if(model.phase!=='active')return;if(model.adds>=cfg.screenLagAt)dismissCartPrompt();cartReturnFocus=document.activeElement;$('cart-backdrop').hidden=false;$('cart-drawer').hidden=false;renderCart();$('close-cart').focus();}
 function closeCart(restore=true){const wasOpen=!$('cart-drawer').hidden;$('cart-backdrop').hidden=true;$('cart-drawer').hidden=true;if(restore&&wasOpen&&cartReturnFocus?.isConnected)cartReturnFocus.focus({preventScroll:true});}
 function renderCart(){const content=$('cart-content');content.replaceChildren();const summary=totals();$('cart-totals').hidden=checkoutPhase==='confirmed';$('cart-totals').innerHTML=`<p><span>Subtotal</span><span>${money(summary.sub)}</span></p>${summary.discount?`<p><span>Demo voucher</span><span>−${money(summary.discount)}</span></p>`:''}<p class="total"><span>Total</span><span>${money(summary.total)}</span></p>`;const actions=$('checkout-actions');actions.replaceChildren();
  if(checkoutPhase==='confirmed'){content.innerHTML=`<div class="checkout-summary"><span class="confirmation-mark">✦</span><h3>CHOT DON!</h3><p>Demo order confirmed.</p><p>${receipt.count} items · ${money(receipt.total)}</p><p>No payment was taken. Nothing will be shipped.</p></div>`;const b=document.createElement('button');b.textContent='Continue watching';b.onclick=()=>{checkoutPhase='cart';closeCart();};actions.append(b);return;}
  if(checkoutPhase==='review'){const panel=document.createElement('div');panel.className='checkout-summary';panel.innerHTML='<h3>Review your order</h3><p>Check your items before confirming.</p>';const ul=document.createElement('ul');for(const [id,q] of cart){const li=document.createElement('li');li.textContent=`${q} × ${getProduct(id).name}`;ul.append(li);}panel.append(ul);content.append(panel);const back=document.createElement('button');back.textContent='Edit cart';back.className='secondary';back.onclick=()=>{checkoutPhase='cart';renderCart();};const confirm=document.createElement('button');confirm.id='confirm-checkout';confirm.textContent='Confirm order';confirm.onclick=confirmPurchase;actions.append(back,confirm);return;}
  if(!cart.size)content.innerHTML='<p class="empty-cart">Your cart is empty.<br>Use + on a product to add it.</p>';
  for(const [id,q] of cart){const p=getProduct(id),row=document.createElement('article');row.className='cart-row';row.dataset.id=id;row.innerHTML=`<img src="assets/redesign/${p.image}.webp" alt=""><div><h3>${p.name}</h3><p>${money(p.price*q)}</p><div class="quantity"><button data-decrease="${id}" aria-label="Decrease ${p.name} quantity">−</button><span>${q}</span><button data-add="${id}" aria-label="Increase ${p.name} quantity">+</button><button class="remove-item" data-remove="${id}">Remove</button></div></div>`;content.append(row);}
  const checkout=document.createElement('button');checkout.id='checkout';checkout.textContent='Checkout';checkout.disabled=!cart.size;checkout.onclick=()=>{checkoutPhase='review';renderCart();};actions.append(checkout);
 }
 function removeItem(id,all=false){if(!cart.has(id))return;const q=cart.get(id);if(all||q===1)cart.delete(id);else cart.set(id,q-1);updateBadge();renderCart();announce('Cart updated. Confirmed purchases are unchanged.');}
 function failSignal(){if(model.phase!=='active')return;model.phase='failure';refreshCartPrompt();model.breakdownPending=false;clearScreenLag();hideAddBanner();closeCart(false);$('failure-overlay').classList.remove('blackout');$('failure-overlay').hidden=false;model.mouthOpen=false;stopAudio();play('beep',.45,{duration:260});schedule(()=>play('lost',.65),260);schedule(()=>{$('failure-overlay').classList.add('blackout');pauseSession();},Math.max(0,cfg.failureMs-cfg.blackoutMs));schedule(()=>showEnding(),cfg.failureMs);}
 // Blackout → typed CTA held until See receipt or Back to the street.
 // The receipt has no automatic return timer; manual reflection keeps its session.
 function finalReflection(initial=false){
  if(model.phase!=='ending'||(!initial&&model.endingStage!=='receipt'))return;
  if(!endingTimer){endingLast=performance.now();endingTimer=setInterval(tickEnding,40);}
  model.endingStage=initial?'intro-typing':'final-typing';reflectionStarted=model.endingElapsed;receiptArt.suspend();stopSound('ambience');stopSound('blip');
  $('receipt-page').hidden=true;$('receipt-page').inert=true;$('signal-intro').hidden=false;$('signal-intro').inert=false;
  $('ending').classList.remove('receipt-visible');$('final-actions').hidden=true;
  reflectionIds.forEach(id=>{$(id).textContent='';$(id).classList.remove('is-typing');});
  $('ending-question').focus({preventScroll:true});announce(reflectionLines.join(' '));
 }
 function viewReceipt(){
  if(!receiptArt.state.loaded||model.endingStage==='transition'||model.endingStage==='receipt')return;
  if(!endingTimer){endingLast=performance.now();endingTimer=setInterval(tickEnding,40);}
  stopSound('typing');model.endingStage='transition';transitionStarted=model.endingElapsed;
  $('signal-intro').inert=true;$('receipt-page').hidden=false;$('receipt-page').inert=false;
  receiptArt.reveal();syncSceneAudio();
  requestAnimationFrame(()=>{if(model.endingStage==='transition')$('ending').classList.add('receipt-visible');});
 }
 function showEnding(mode='push'){
  if(model.phase==='ending')return;
  model.phase='ending';model.endingStage='loading';model.endingElapsed=0;model.breakdownPending=false;
  pauseSession();clearScheduled();stopEndingSequence();closeCart(false);const token=endingRun;
  $('failure-overlay').hidden=true;$('failure-overlay').classList.remove('blackout');setRoute('ending',mode);
  $('ending').classList.remove('receipt-visible');$('signal-intro').hidden=true;$('receipt-page').hidden=true;$('receipt-page').inert=true;
  $('receipt-loading').hidden=true;$('receipt-error').hidden=true;$('receipt-save').disabled=true;$('view-receipt').disabled=true;
  $('receipt-list').replaceChildren(...model.purchaseHistory.map(s=>{const li=document.createElement('li');li.textContent=`${s.orderId}.${s.index}. ${s.name} · quantity ${s.quantity} × ${money(s.unitPrice)} · discount ${money(s.discount)} · paid ${money(s.lineTotal)}`;return li;}));
  if(!model.purchaseHistory.length){const li=document.createElement('li');li.textContent='No purchases. Total 0 VND.';$('receipt-list').append(li);}
  $('receipt-pause').textContent='Pause artwork';$('receipt-pause').setAttribute('aria-pressed','false');
  endingLast=performance.now();finalReflection(true);
  receiptArt.start(model.purchaseHistory,{defer:true}).then(()=>{
   if(token!==endingRun||model.phase!=='ending')return;
   $('receipt-save').disabled=false;$('view-receipt').disabled=false;
  }).catch(e=>{if(token!==endingRun)return;console.error(e);$('receipt-error').hidden=false;announce('The receipt could not load. You can return to the street.');});
 }
 function tickEnding(){
   const now=performance.now(),dt=Math.min(100,now-endingLast);endingLast=now;if(document.hidden)return;
   model.endingElapsed+=dt;
   if(model.endingStage==='intro-typing'||model.endingStage==='final-typing'){
    const typingElapsed=model.endingElapsed-reflectionStarted-cfg.ending.leadInMs;
    if(typingElapsed<0)return;
    if(!model.reduced)play('typing',.7,{loop:true});
    const totalChars=reflectionLines.join('').length;let remaining=model.reduced?totalChars:Math.floor(typingElapsed/cfg.ending.typeMs);
    reflectionLines.forEach((line,i)=>{const count=Math.max(0,Math.min(line.length,remaining));$(reflectionIds[i]).textContent=line.slice(0,count);$(reflectionIds[i]).classList.toggle('is-typing',!model.reduced&&remaining>=0&&remaining<line.length);remaining-=line.length;});
    if(remaining>=0){
     stopSound('typing');model.endingStage='final';$('final-actions').hidden=false;clearInterval(endingTimer);endingTimer=null;
    }
   }
   if(model.endingStage==='transition'&&model.endingElapsed-transitionStarted>=cfg.ending.transitionMs){
    model.endingStage='receipt';$('signal-intro').hidden=true;
    $('receipt-stage').focus({preventScroll:true});announce('Your receipt. Pause the artwork to read it, or save your receipt.');
    clearInterval(endingTimer);endingTimer=null;
   }
 }
 // Leaving stops every scene; a new visit resets purchases and random seeds.
 function leaveShop(){stopEndingSequence();receiptArt.stop();const detail={shopId:cfg.shopId,completed:model.phase==='ending',adds:model.adds,orders:model.orders.length,purchasedItems:model.purchasedCount,returnPosition};pauseSession();clearScheduled();receptionRun++;stopReceptionMotion();closeCart(false);$('failure-overlay').hidden=true;setRoute('departure');document.body.classList.add('booting');$('asset-loading').hidden=false;model.phase='departed';window.dispatchEvent(new CustomEvent('serotonin:return',{detail}));if(onReturn){onReturn(detail);return;}if(cfg.streetUrl){location.assign(cfg.streetUrl);return;}location.assign('../../landing/index.html');}
 function newVisit(options={}){cartPromptDismissed=false;stopEndingSequence();model.endingStage=null;model.endingElapsed=0;receiptArt.stop();pauseSession();clearScheduled();model.seed=getSerotoninSeed();lagRandom=makeSerotoninRandom(model.seed^0x43bf91);screenLagBeats=0;model.purchasedCount=0;model.purchaseHistory=[];model.orders=[];model.breakdownPending=false;satisfaction.reset();random=makeSerotoninRandom(model.seed);chatRandom=makeSerotoninRandom(model.seed^0x195b81);chatBeat=0;model.imprints=[];speechRandom=makeSerotoninRandom(model.seed^0x74ba91);nextSpeech=0;nextMouth=0;lastLine=-1;model.speechSerial=0;model.hostSpeaking=false;model.adds=0;model.signalPressure=0;pressureTime=performance.now();model.featured='fish';model.elapsed=0;model.phase='idle';cart.clear();historyMessages=[];sessionStarted=false;deals=['fish','shoes'];checkoutPhase='cart';voucher=null;receipt=null;dialogueComplete=false;onReturn=typeof options.onReturn==='function'?options.onReturn:null;returnPosition=options.returnPosition??null;if(typeof options.reducedMotion==='boolean')setMotion(options.reducedMotion);if(typeof options.soundEnabled==='boolean'){soundEnabled=options.soundEnabled;updateSound();}updateBadge();renderGrid();$('signal-meter').textContent='LIVE';reception();}
 function updateSound(){$('sound-toggle').setAttribute('aria-pressed',String(soundEnabled));$('sound-toggle').textContent=soundEnabled?'Sound on':'Sound off';if(soundEnabled){hostBlocked=false;hostContext?.resume().catch(()=>{});syncHostSound();}else stopAudio();}
 document.addEventListener('click',e=>{const button=e.target.closest('button');if(!button)return;if(button.dataset.add)addToCart(button.dataset.add,button);else if(button.dataset.see)shopping('shop','push',button.dataset.see);else if(button.dataset.remove)removeItem(button.dataset.remove,true);else if(button.dataset.decrease)removeItem(button.dataset.decrease);else if(button.classList.contains('street-exit'))leaveShop();else if(button.dataset.voucher){const kind=button.dataset.voucher;voucher=kind;document.querySelectorAll('.voucher').forEach(v=>v.classList.toggle('applied',v.contains(button)));document.querySelectorAll('[data-voucher]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.voucher===kind)));$('voucher-status').textContent=kind==='club'?'Club voucher claimed. Demo offers unlock at 500,000 VND.':kind==='half'?'50% demo discount selected. Applies over 500,000 VND.':'Free shipping selected. This demo has no delivery charge.';}});
 // Named controls share these bindings; product buttons use the delegated handler above.
 const clicks={
  'receipt-pause':()=>{const paused=receiptArt.toggle();$('receipt-pause').textContent=paused?'Animate artwork':'Pause artwork';$('receipt-pause').setAttribute('aria-pressed',String(paused));},
  'receipt-save':()=>receiptArt.save(), 'receipt-reflect':()=>finalReflection(), 'view-receipt':viewReceipt,
  'receipt-error-reflect':()=>{model.endingStage='receipt';finalReflection();},
  'menu-street':leaveShop, 'menu-new':()=>newVisit(),
  'menu-reset':()=>{cart.clear();voucher=null;checkoutPhase='cart';updateBadge();renderCart();renderGrid();toast('Cart cleared.');},
  'watch-live':()=>{stopSound('host');shopping('live');}, 'skip-dialogue':finishDialogue,
  'live-tab':()=>shopping('live'), 'shop-tab':()=>shopping('shop'), 'back-full-live':()=>shopping('live'),
  'home-logo':leaveShop, 'close-experience':()=>reception(), 'cart-toggle':openCart,
  'dismiss-cart-prompt':()=>{dismissCartPrompt();$('cart-toggle').focus({preventScroll:true});},
  'close-cart':()=>closeCart(), 'cart-backdrop':()=>closeCart(),
  'sound-toggle':()=>{soundEnabled=!soundEnabled;updateSound();}, 'motion-toggle':()=>setMotion(!model.reduced)
 };
 for(const [id,handler] of Object.entries(clicks))$(id).onclick=handler;
 $('chat-form').onsubmit=sendChat;$('product-search').oninput=renderGrid;
 motionMedia.addEventListener('change',e=>setMotion(e.matches));
 // Keep keyboard focus inside the cart and pause animation when the tab is hidden.
 document.addEventListener('keydown',e=>{if(document.querySelector('.club-panel[open]'))return;if(!$('cart-drawer').hidden){if(e.key==='Escape'){e.preventDefault();closeCart();}if(e.key==='Tab'){const items=Array.from($('cart-drawer').querySelectorAll('button:not(:disabled),input')).filter(x=>x.offsetParent);const first=items[0],last=items.at(-1);if(!$('cart-drawer').contains(document.activeElement)){e.preventDefault();first.focus();}else if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}else if(e.key==='Escape'&&(model.view==='live'||model.view==='shop'))reception();});
 window.addEventListener('popstate',()=>{if(model.phase==='departed'){setRoute('departure','replace');return;}if(model.phase==='ending'||model.phase==='failure'){showEnding('replace');history.replaceState({view:'ending'},'','#ending');return;}const view=location.hash.slice(1);if(view==='live'||view==='shop')shopping(view,'none');else reception('none');});
 // Browsers unlock audio on the first click or key press. Keep the default enabled.
 for(const event of ['pointerdown','keydown'])document.addEventListener(event,()=>{if(soundEnabled){hostBlocked=false;hostContext?.resume().then(syncHostSound).catch(()=>{});queueMicrotask(syncHostSound);}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAudio();artwork?.stop();receiptArt.suspend();}else if(model.phase==='ending'&&(model.endingStage==='receipt'||model.endingStage==='transition')){receiptArt.resume();}else if(model.playing){lastTick=performance.now();artwork?.start();}if(!document.hidden)syncHostSound();});
 window.addEventListener('pagehide',()=>{stopEndingSequence();receiptArt.stop();pauseSession();clearScheduled();});window.addEventListener('resize',resize);window.addEventListener('serotonin:enter',e=>newVisit(e.detail||{}));
 // Expose entry, exit and read-only snapshots for the landing page and browser checks.
 window.Serotonin={enter:newVisit,exit:leaveShop,getState:()=>({...model,purchaseHistory:model.purchaseHistory.map(s=>({...s})),orders:model.orders.map(o=>({...o,lines:o.lines.map(s=>({...s}))})),satisfaction:satisfaction.state,screenLag:{active:$('composition').classList.contains('screen-lag'),beats:screenLagBeats,startsAt:4,strength:pressure(),target:pressureTarget()},endingTimerActive:!!endingTimer,imprints:model.imprints.map(s=>({...s})),receiptArtwork:receiptArt.state,cart:Object.fromEntries(cart),cartCount:cartCount(),subtotal:subtotal(),chat:historyMessages.map(m=>({...m})),checkoutPhase,timers:timers.size,tickerActive:!!ticker,playingAudio:sounds.size,audio:[...sounds].map(a=>({name:a._name,track:a.track,level:a.gain?.gain.value??a.volume,rate:a.source?.playbackRate.value,distortion:a.wet?.gain.value})),frames:artwork?.frames,fps:artwork?.fps,ready:!!artwork,artworkLayout:artwork?.layout,catalogue:catalogue.state})};
 satisfaction.reset();setMotion(model.reduced);resize();renderGrid();updateBadge();
 // Keep the IDNA screen up until every scene's media and fonts are ready.
 async function boot(){
  $('load-retry').hidden=true;$('load-status').textContent='Loading…';
  try{
   await SerotoninAssets.preload(cfg.sounds);
   artworkPromise=createSerotoninArtwork(model).then(a=>{artwork=a;return a;});await artworkPromise;
   bootReady=true;document.body.classList.remove('booting');$('asset-loading').hidden=true;
   $('viewport').inert=false;reception('replace');
  }catch(error){console.error(error);$('load-status').textContent='Some files could not load. Please retry.';$('load-retry').hidden=false;}
 }
 $('load-retry').onclick=boot;boot();
})();
