// WISHIFY by Tran Thanh Tam. Written with AI assistance (Claude) for code, mathematics and physics;
// all AI output was reviewed and edited by Tran Thanh Tam.
"use strict";

// The warning comes after 12 quiet seconds; any wave, drag or click resets it.
function createOverload(room,finish) {
  const ticket=room.querySelector(".reflection-timer");
  const label=ticket.querySelector(".next-label");
  const guide=room.querySelector("#factory-hint");
  const extension=ticket.querySelector("#extend-play");
  let active=false,preview=false,camera=false,timer;
  let promptAt,lastMotion,previous=[],lastSample=0,raised=false,lowAt=0,edgeAt=0;
  let lastPointer=null,edgeStarted=0;
  function say(el,text){if(el.textContent!==text)el.textContent=text;}
  function resetClock(){
    lastMotion=performance.now();promptAt=lastMotion+12000;ticket.hidden=true;
  }
  function touch() {
    if(active)lastMotion=performance.now();
  }
  function tick() {
    if(!active||document.hidden)return;
    const now=performance.now();
    if(now<promptAt)return;
    ticket.hidden=false;
    const remaining=Math.ceil((Math.max(promptAt,lastMotion)+3000-now)/1000);
    if(remaining<=0){finish("idle");return;}
    say(label,now-lastMotion<380?"Pause to reflect":"Reflection in "+remaining+"s");
  }
  extension.addEventListener("click",()=>{
    if(!active)return;
    resetClock();room.focus({preventScroll:true});
  });
  document.addEventListener("visibilitychange",()=>{if(active&&!document.hidden)resetClock();});

  const isControl=e=>e.target.closest(".prayer-controls, .reflection-timer, .production-cue, .street-link");
  room.addEventListener("pointermove",e=>{
    if(!active||isControl(e))return;
    if(!lastPointer||Math.hypot(e.clientX-lastPointer.x,e.clientY-lastPointer.y)>4){
      lastPointer={x:e.clientX,y:e.clientY};touch();
    }
  });
  room.addEventListener("pointerdown",e=>{
    if(isControl(e)||e.button!==0||e.target.closest(".dream-stage"))return;
    if(!active&&!["idle","production"].includes(room.dataset.phase))return;
    touch();
    const r=room.getBoundingClientRect();
    ritual.impact((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
  });
  function track(hands,time){
    if(!active||!camera)return;
    const palms=hands.map(palmOf);
    const motion=palms.length?Math.max(...palms.map(palmMotion)):0;
    if(motion>.032||palms.length!==previous.length)touch();
    if(loweredBoth(palms,motion,time)||leftThroughBottom(hands,palms,time)){finish("lowered");return;}
    if(time-lastSample>=145||palms.length!==previous.length){
      lastSample=time;previous=palms;
    }
    if(preview)showHandState(palms);
  }
  // Copy coordinates, since trackers reuse landmark objects. A wrist can stay put while the fingers wave.
  function palmOf(h){
    return {x:h[9].x,y:h[9].y,fx:(h[8].x+h[12].x+h[16].x)/3,fy:(h[8].y+h[12].y+h[16].y)/3};
  }
  // Compare against the nearest earlier palm instead of MediaPipe's array order.
  function palmMotion(p){
    return Math.min(...previous.map(q=>Math.max(
      Math.hypot(p.x-q.x,p.y-q.y),.58*Math.hypot(p.fx-q.fx,p.fy-q.fy)
    )));
  }
  // Both palms must settle low or leave through the bottom edge together.
  function loweredBoth(palms,motion,time){
    const both=palms.length===2;
    const y=both?Math.min(...palms.map(p=>p.y)):0;
    if(both&&y<.66)raised=true;
    if(raised&&both&&y>=.775&&motion<.036){
      if(!lowAt)lowAt=time;
      return time-lowAt>=780;
    }
    lowAt=0;
    return false;
  }
  function leftThroughBottom(hands,palms,time){
    if(palms.length===2)watchEdge(hands,palms,time);
    else if(palms.length&&(palms[0].y<.71||time-edgeAt>360))edgeStarted=edgeAt=0;
    else if(!palms.length&&edgeAt&&time-edgeAt>700)return true;
    return false;
  }
  // Two low, central palms with wrists at the edge, not moving sideways, start the exit.
  function watchEdge(hands,palms,time){
    const y=Math.min(...palms.map(p=>p.y));
    const central=palms.every(p=>p.x>.06&&p.x<.94);
    const movingSideways=palms.some(p=>previous.length&&previous.every(q=>Math.abs(q.x-p.x)>.055));
    if(raised&&central&&!movingSideways&&y>.77&&hands.every(h=>h[0].y>.91)) {
      if(!edgeStarted)edgeStarted=time;
      if(time-edgeStarted>=95)edgeAt=time;
    }else edgeStarted=edgeAt=0;
  }
  function showHandState(palms){
    const state=lowAt?"Both hands low":palms.length===0?"Show both hands":palms.length===1?"1 hand visible":"2 hands visible";
    say(guide,state+"  ·  Wave to play, lower both to finish");
  }
  function disconnect(){
    camera=false;raised=false;previous=[];lastSample=lowAt=edgeAt=edgeStarted=0;
  }
  function end(){
    active=false;clearInterval(timer);ticket.hidden=true;lastPointer=null;disconnect();
  }
  return {
    begin(test,live){
      end();active=true;preview=test;camera=live;
      resetClock();timer=setInterval(tick,100);
    },
    track,disconnect,end
  };
}
