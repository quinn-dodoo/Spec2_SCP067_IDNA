// WISHIFY by Tran Thanh Tam. Written with AI assistance (Claude) for code, mathematics and physics;
// all AI output was reviewed and edited by Tran Thanh Tam.
"use strict";

// One identity for the counter disc, the shrine orbit and the print; only coarse positions are kept, never camera images.
const desire=(()=>{
  const tau=Math.PI*2, W=1204,H=676;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  let seed,seen,samples,tracks,last,focus,followers;
  function reset(){
    seed=crypto.getRandomValues(new Uint32Array(1))[0];
    seen=[];samples=[];tracks=[[],[],[]];last=[];followers=[];
  }
  reset();
  function enter(id){
    focus=id;
    const found=wishSpray.discoveries();
    samples=[...new Set([...samples,...found.samples])];
    seen=[...new Set([...seen,...found.seen,id])];
    followers=seen.map((name,i)=>({name,x:598,y:512,offset:tau*i/seen.length}));
    last=[];
  }
  function point(x,y,slot=0) {
    if(!Number.isFinite(x+y))return;
    const now=performance.now(),old=last[slot];
    const u=Math.round(100*clamp(x)),v=Math.round(100*clamp(y));
    if(old&&(now-old.at<60||Math.hypot(old.u-u,old.v-v)<3))return;
    last[slot]={u,v,at:now};
    const points=tracks[slot];
    // Retain the beginning of a gesture even during long exhibition runs.
    if(points.length>=192)tracks[slot]=points.filter((_,i)=>i%2===0);
    tracks[slot].push([u,v]);
  }
  const palms=hands=>hands.map(h=>({x:h.x*W/1404,y:h.y*H/790})).sort((a,b)=>a.x-b.x);
  function traceHands(hands){
    palms(hands).forEach((p,i)=>point(p.x/W,p.y/H,i+1));
  }
  function snapshot(){
    return {seed,seen:[...seen],samples:[...samples],tracks:tracks.map(p=>p.slice())};
  }
  function token(c,name,i,x,y,r,rotation,alpha,original=false) {
    c.save();c.translate(x,y);c.rotate(rotation);c.globalAlpha*=clamp(alpha);
    if(original)wishSpray.emblem(c,name,r);
    else wishSpray.fragment(c,name,i,r);
    c.restore();
  }
  // Small, damped moves keep the charms legible while the factory copies them.
  function orbit(c,t,hands,cursor,order,quiet,attract=0){
    const anchors=hands.length?palms(hands):[cursor];
    const copies=quiet?0:Math.min(7,Math.max(0,order-1));
    const n=Math.max(anchors.length,followers.length);
    for(let i=0;i<n;i++)orbitFollower(c,t,i,anchors[i%anchors.length],{copies,quiet,attract});
  }
  function orbitFollower(c,t,i,p,o){
    const f=followers[i%followers.length],duplicate=i>=followers.length;
    const a=f.offset+t*.68+i*.13+(duplicate?Math.PI:0);
    const [px,py]=followerPosition(f,p,a,t,i,o,duplicate);
    const r=(f.name===focus?69:52)*(1+o.copies*.056);
    c.save();c.lineWidth=1.3;c.strokeStyle="#fffff2ad";
    c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(px,p.y+Math.cos(a)*33,px,py);c.stroke();
    for(let j=o.copies;j>0;j--){
      const z=a+j*.57+t*.27, radius=24+j*16;
      token(c,f.name,j,px+radius*Math.cos(z),py+radius*Math.sin(z),r*(1-j*.071),z,.78-j*.068,j%2===0);
    }
    token(c,f.name,i,px,py,r,Math.sin(a*2)*.21,1,true);
    c.restore();
  }
  // Ease a charm towards its place on the orbit; attract pulls it to the centre.
  function followerPosition(f,p,a,t,i,o,duplicate){
    const d=61+followers.length*3+Math.sin(t*1.7+i)*8;
    const x=Math.max(32,Math.min(W-32,(p.x+Math.cos(a)*d)*(1-o.attract)+598*o.attract));
    const y=Math.max(76,Math.min(H-33,(p.y+Math.sin(a)*d*.82)*(1-o.attract)+420*o.attract));
    const k=o.quiet||duplicate?1:.18;
    const px=f.x+(x-f.x)*k,py=f.y+(y-f.y)*k;
    if(!duplicate){f.x=px;f.y=py;}
    return [px,py];
  }
  // A short colour bloom around the granted wish that fades when the refill is offered.
  function bloom(c,seconds,hands,cursor,quiet){
    const s={seconds,quiet,release:quiet?1:ease((seconds-1.14)/2.05),open:quiet?1:ease(seconds/.72),t:quiet?0:seconds};
    s.beat=quiet?0:Math.sin(s.t*5)*.045*(1-s.release);
    s.colors=wishEffects.theme(focus).colors;
    const anchors=hands.length?palms(hands):[cursor];
    garland(c,s,anchors);
    for(let side=0;side<2;side++)aura(c,s,anchors,side);
  }
  // The two hands frame a single garland. Keep its centre clear for type.
  function garland(c,s,anchors){
    const left=anchors[0],right=anchors.at(-1);
    const mx=602+((left.x+right.x)/2-602)*.16, my=341+((left.y+right.y)/2-338)*.17;
    const rx=373+Math.abs(right.x-left.x)*.121,ry=211+Math.abs(right.y-left.y)*.11;
    const tilt=Math.atan2(right.y-left.y,Math.max(240,right.x-left.x))*.39;
    c.save();c.translate(mx,my);c.rotate(tilt);
    c.globalAlpha=.78*s.open*(1-s.release*.76);
    c.strokeStyle="#fff5cc";c.lineWidth=2;
    c.beginPath();c.ellipse(0,0,rx,ry,0,0,tau);c.stroke();
    for(let j=0;j<seen.length;j++){
      const angle=j*tau/seen.length+s.t*.46;
      token(c,seen[j],j,rx*Math.cos(angle),ry*Math.sin(angle),76,Math.sin(s.t+j)*.28,1,true);
    }
    c.restore();
  }
  // One glowing aura beside each hand, with rings and charms that drop away.
  function aura(c,s,anchors,side){
    const anchor=anchors[side%anchors.length];
    const x=(side?1004:200)+(anchor.x-(anchors.length>1?(side?904:300):602))*.155;
    const y=327+(anchor.y-338)*.4;
    const radius=(82+s.open*84)*(1-s.release*.38+s.beat);
    c.save();c.translate(x,y);
    c.globalAlpha=.94-s.release*.39;
    glow(c,s.colors[0]);
    rings(c,s.t,radius);
    for(let i=0;i<16;i++)fallingCharm(c,s,side,i,radius);
    token(c,focus,0,0,0,(182+s.beat*320)*(1-s.release*.39)*s.open,Math.sin(s.t)*.09,1);
    c.restore();
  }
  function rings(c,t,radius){
    for(let i=0;i<3;i++){
      c.beginPath();c.ellipse(0,0,radius*1.13,radius*.54,t*(i%2?.24:-.24)+i*1.03,0,tau);
      c.lineWidth=i===0?3:1.35;c.strokeStyle=i===0?"#ceff2d":"#fff";c.stroke();
    }
  }
  function glow(c,color){
    const light=c.createRadialGradient(0,0,2,0,0,255);
    light.addColorStop(0,"#fff");light.addColorStop(.38,color);light.addColorStop(1,color+"00");
    c.fillStyle=light;c.fillRect(-255,-255,510,510);
  }
  function fallingCharm(c,s,side,i,radius){
    const idx=i+side*16;
    const a=i*tau/16+s.t*(side?.44:-.44);
    const name=i%3?focus:seen[idx%seen.length];
    const drop=s.quiet?1:ease((s.seconds-1.15-(i*7%16)*.087)/1.6);
    const fall=drop*drop*(380+i*12);
    token(c,name,idx,Math.cos(a)*radius*(i%2?.78:1.1)+drop*Math.sin(a*5)*60,
      Math.sin(a)*radius*.93+fall,s.open*(i%2?59:85),a*.23+drop*2,1-drop,i%3===0);
  }
  return {reset,enter,point,traceHands,orbit,bloom,snapshot};
})();
