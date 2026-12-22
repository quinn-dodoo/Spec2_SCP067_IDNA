// WISHIFY by Tran Thanh Tam. Written with AI assistance (Claude) for code, mathematics and physics;
// all AI output was reviewed and edited by Tran Thanh Tam.
"use strict";

// All positions use the 1204 × 676 reference. Every artwork layer scales uniformly.
const ritual = (() => {
  const W = 1204, H = 676, TAU = Math.PI * 2;
  const canvas = document.getElementById("temple");
  const ctx = canvas.getContext("2d", { alpha: false });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const art = {};
  const names = ["ground", "temple", "halo0", "halo1", "character", "sides", "orb", "lotus", "mixed1", "mixed2", "mixed3", "mixed4"];
  const ready = Promise.all(names.map(async name => {
    const img = new Image();
    img.src = "assets/ritual/" + name + (name === "character" || name.startsWith("mixed") ? ".webp" : ".svg");
    await img.decode();
    art[name] = img;
  }));
  const clamp = t => Math.max(0, Math.min(1, t));
  const ease = t => clamp(t) ** 2 * (3 - 2 * clamp(t));
  const rng = (low, high) => low + Math.random() * (high - low);
  const stars = Array.from({length: 80}, () => [rng(0,W),rng(0,H),rng(1,5),rng(0,TAU)]);
  let id, theme, raf, start, phase, castAt, finished, overload, melt, progress;
  const cursor = { x: W*.5, y: H*.5, tx: W*.5, ty: H*.5 };
  let hands = [], clouds = [], pattern, refill, alarm, factory, orders=1, orderedAt=0;
  const rain = document.getElementById("claim-rain");
  const pen = rain.getContext("2d");
  pen.scale(rain.width / W, rain.height / H);

  // The bottom row lands first; when the last gap closes, swap scenes and drop the floor.
  async function transition(reveal, arrived) {
    await ready;
    const coins = makeCoins();
    rain.hidden = false;
    requestAnimationFrame(coinRoll(coins, reveal, arrived, performance.now()));
  }
  function makeCoins() {
    const coins = [];
    for (let row=0; row<8; row++) for (let col=0; col<11; col++) {
      const img = art["mixed" + (1 + Math.floor(Math.random()*4))];
      const w = rng(215,274);
      coins.push({img, w, h: w*img.height/img.width, x: col*130-57+(row%2)*60+rng(-10,10),
        y: H-row*101+rng(-9,9), spin:rng(-1,1), angle:rng(-.34,.34),
        delay:row*.113+rng(0,.09), fall:(7-row)*.052+rng(0,.14)});
    }
    return coins;
  }
  // Coins drop and bounce, the scene swaps at 1.61 s, and the floor falls away by 2.91 s.
  function coinRoll(coins, reveal, arrived, then) {
    let swapped = false;
    const roll = now => {
      const t=(now-then)/1000;
      pen.clearRect(0,0,W,H);
      if (!reduced.matches) for (const coin of coins) drawCoin(coin, t);
      if (!swapped && (reduced.matches || t>=1.61)) { swapped=true; reveal(); }
      if (reduced.matches || t>2.91) { rain.hidden=true; pen.clearRect(0,0,W,H); arrived(); }
      else requestAnimationFrame(roll);
    };
    return roll;
  }
  function drawCoin(coin, t) {
    const drop = clamp((t-coin.delay)/.65);
    const bounce = Math.max(0,t-coin.delay-.65);
    const exit = Math.max(0,t-1.71-coin.fall);
    const y = -240 + (coin.y+240)*drop*drop - Math.max(0,Math.sin(bounce*17))*Math.exp(-bounce*10)*42 + exit*exit*2440;
    if (y < -200 || y > H+210) return;
    pen.save();
    pen.translate(coin.x + coin.spin*(1-drop)*58, y);
    pen.rotate(coin.angle+coin.spin*(3.4*(1-drop)+exit*3));
    pen.drawImage(coin.img,-coin.w/2,-coin.h/2,coin.w,coin.h);
    pen.restore();
  }

  function glow(x,y,r,color,alpha) {
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,color+"00");
    ctx.save();ctx.globalAlpha*=clamp(alpha);
    ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
  }

  function star(x,y,r,color) {
    ctx.fillStyle=color;
    ctx.beginPath();ctx.moveTo(x,y-r);
    ctx.quadraticCurveTo(x,y,x+r*.75,y);ctx.quadraticCurveTo(x,y,x,y+r);
    ctx.quadraticCurveTo(x,y,x-r*.75,y);ctx.quadraticCurveTo(x,y,x,y-r);ctx.fill();
  }

  // Motion regions drive soft fields; only a tiny luminance history is kept, never a frame.
  const mask=document.createElement("canvas");
  mask.width=80;mask.height=45;
  const m=mask.getContext("2d",{willReadFrequently:true});
  let previous=null, lastPalm=[];
  function motion(video) {
    m.drawImage(video,0,0,80,45);
    pattern?.camera(mask);
    const found=motionRegions(frameDifference());
    if(alarm && !hands.length && found[0]?.n>48) alarm.move(found[0].x,found[0].y);
    for(const point of found.slice(0,3)) clouds.push({...point,life:1});
    clouds=clouds.slice(-28);
  }
  // Mark pixels whose brightness changed by more than 22 since the previous frame.
  function frameDifference() {
    const rgba=m.getImageData(0,0,80,45).data;
    const gray=new Uint8Array(3600), moving=new Uint8Array(3600);
    for(let i=0;i<3600;i++){
      gray[i]=(rgba[i*4]+2*rgba[i*4+1]+rgba[i*4+2])/4;
      if(previous && Math.abs(gray[i]-previous[i])>22) moving[i]=1;
    }
    previous=gray;
    return moving;
  }
  // Connected areas of movement, largest first, mirrored like the camera image.
  function motionRegions(moving) {
    const found=[];
    for(let i=0;i<moving.length;i++) {
      if(!moving[i]) continue;
      const {x,y,n}=fillRegion(moving,i);
      if(n>10 && n<2700) found.push({x:W*(1-x/n/80),y:H*y/n/45,n});
    }
    return found.sort((a,b)=>b.n-a.n);
  }
  function fillRegion(moving,i) {
    let x=0,y=0,n=0;
    const todo=[i];moving[i]=0;
    while(todo.length) {
      const a=todo.pop();n++;x+=a%80;y+=Math.floor(a/80);
      for(const b of [a-1,a+1,a-80,a+80]) {
        if(moving[b] && Math.abs(b%80-a%80)<=1){ moving[b]=0;todo.push(b); }
      }
    }
    return {x,y,n};
  }
  function clearTracking(){
    hands=[];lastPalm=[];clouds=[];previous=null;m.clearRect(0,0,80,45);
    pattern?.camera(null);
  }
  // Fluid outlines drift with the light and respond to the tracked silhouette.
  function bubble(x,y,r,theta,color,strength) {
    ctx.save();ctx.translate(x,y);ctx.beginPath();
    for(let i=0;i<=64;i++){
      const a=i*TAU/64;
      const d=r*(1+.17*Math.cos(a*3+theta)+.095*Math.sin(a*4-theta*.7));
      ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d*.85);
    }
    ctx.closePath();
    const shine=ctx.createLinearGradient(-r,-r,r*.6,r*.8);
    shine.addColorStop(0,"#ffffff");shine.addColorStop(.23,color+"a0");
    shine.addColorStop(.6,color+"10");shine.addColorStop(1,color+"cc");
    ctx.globalAlpha=strength;ctx.fillStyle=shine;ctx.fill();
    ctx.strokeStyle=shine;ctx.lineWidth=1.25;ctx.stroke();ctx.restore();
  }
  function sky(t, power) {
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,"#5700ff");g.addColorStop(.38,"#7400ff");g.addColorStop(.88,"#fa00cc");
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.save();
    ctx.globalCompositeOperation="screen";
    for(let i=0;i<5;i++) {
      glow(W*(.5+.53*Math.cos(t*.29+i*2.4)), H*(.45+.39*Math.sin(t*.38+i*4.5)),
        155+57*Math.sin(t*.28+i),i%2?"#ff169c":"#5e7bff",.13+.05*Math.sin(t+i));
    }
    if(!reduced.matches) liveLights(t);
    starfield(t,power);
    ctx.restore();
  }
  // Light follows the pointer, motion and hands; four bubbles drift up the sides.
  function liveLights(t) {
    glow(cursor.x,cursor.y,204,theme.colors[0],.36);
    bubble(cursor.x,cursor.y,88,t*1.55,theme.colors[0],.19);
    for(let i=0;i<4;i++){
      const parity=i%2?1:-1;
      const bx=W*.5+parity*(495+97*Math.sin(t*.43+i)),by=(H*2+102+i*241-t*22)%(H+340)-130;
      bubble(bx,by,72+22*Math.sin(t*.44+i),t*.9+i,"#ff8bff",.145);
    }
    cloudLights(t);
    hands.forEach(p=>glow(p.x*W/1404,p.y*H/790,154,theme.colors[1],.56));
  }
  // Areas of camera movement glow and fade out over a few frames.
  function cloudLights(t) {
    for(const p of clouds.slice(-3)) bubble(p.x,p.y,44+Math.sqrt(p.n)*3,t*2,theme.colors[1],p.life*.22);
    for(const p of clouds) {
      glow(p.x,p.y,73+Math.sqrt(p.n)*4,theme.colors[0],p.life*.135);
      p.life*=.93;
    }
    clouds=clouds.filter(p=>p.life>.035);
  }
  function starfield(t,power) {
    for(const [x,y,r,a] of stars) {
      ctx.globalAlpha=clamp(.18+.25*Math.cos(a+t*1.7)+power*.45);
      star((x+15*Math.sin(a+t*.5)+W)%W,((y-t*(9+r*2))%H+H)%H,r*(1+power),"#fffef9");
    }
  }
  function shrine(t, power) {
    const sway=reduced.matches ? 0 : Math.sin(t*1.45);
    const x=598, y=530+sway*3-power*86;
    templeArt(t,power);
    glow(595,341,296,theme.colors[0],.08+power*.69);
    if(power)rays(t,power);
    if(!factory)ctx.drawImage(art.character,375+(cursor.x-602)*.006,185+sway*7-power*19,420,420);
    ctx.drawImage(art.sides,308,474,571,154.3);
    if(factory)return;
    orb(t,power,x,y);
    ctx.drawImage(art.lotus,451,475,290,148.55);
    if(progress)progressRing(x,y);
  }
  function progressRing(x,y) {
    ctx.strokeStyle="#fff";ctx.lineWidth=5;ctx.lineCap="round";ctx.beginPath();
    ctx.arc(x,y,61,-Math.PI/2,-Math.PI/2+TAU*progress);ctx.stroke();
  }
  // Ground, pavilion and two halos that sway more as the wish gathers power.
  function templeArt(t,power) {
    ctx.drawImage(art.ground,-59,584,1322,107);
    ctx.save();
    ctx.translate(602,625);ctx.scale(.963,.963);ctx.translate(-602,-625);
    const top=31;
    ctx.drawImage(art.temple,120,top,1004,593.6);
    for (let i=0;i<2;i++) {
      ctx.save();ctx.translate(605,221+Math.sin(t*1.18+i*2)*(3+power*15));
      ctx.rotate((reduced.matches?0:Math.sin(t*.68+i*1.72))*(.006+power*.17));
      ctx.drawImage(art["halo"+i],120-605,top-221,1004,593.6);
      ctx.restore();
    }
    ctx.restore();
  }
  function rays(t,power) {
    ctx.save();ctx.translate(595,333);ctx.rotate(t*.39);
    ctx.globalCompositeOperation="screen";ctx.globalAlpha=power*.77;
    const ray=ctx.createLinearGradient(0,0,0,-560);
    ray.addColorStop(0,"#fff");ray.addColorStop(1,"#fff0");
    ctx.fillStyle=ray;
    for(let i=0;i<38;i++){
      ctx.rotate(TAU/38);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-13,-595);
      ctx.lineTo(9+(i%3)*12,-595);ctx.closePath();ctx.fill();
    }
    ctx.restore();
  }
  // The golden orb with a moving pearl highlight inside its glass.
  function orb(t,power,x,y) {
    glow(x,y,84+power*160,"#ffff8a",.3+power*.67);
    ctx.save();ctx.translate(x,y);
    const scale=1+power*.46+Math.sin(t*2.1)*.019;
    ctx.scale(scale,scale);
    ctx.drawImage(art.orb,-147,-54.2,290,148.55);
    ctx.beginPath();ctx.arc(0,0,53.6,0,TAU);ctx.clip();
    const pearl=ctx.createRadialGradient(18*Math.cos(t*1.51),19*Math.sin(t*1.07),2,0,0,54);
    pearl.addColorStop(0,"#fffca8");pearl.addColorStop(.55,"hsl("+(50+14*Math.sin(t*.85))+" 100% 50%)");pearl.addColorStop(1,"#ffffff00");
    ctx.globalAlpha=.28+.2*Math.cos(t*1.7);ctx.fillStyle=pearl;ctx.fillRect(-55,-55,110,110);
    glow(15*Math.cos(.95*t),16*Math.sin(.85*t),46,theme.colors[0],.44+power*.47);
    ctx.restore();
  }
  // A single field moves all seven sets of cutouts. The wish picks its path.
  function castField(t, elapsed) {
    const charge=ease(elapsed/1.75), gather=ease((elapsed-.56)/1.65);
    const collapse=ease((elapsed-3.05)/.82), release=ease((elapsed-3.89)/1.35);
    const radius=(1-collapse)*(720-435*gather)+release*900;
    const angle=pattern.phase+pattern.direction*(t*.61+charge*3.2+elapsed*elapsed*.47)*pattern.drift;
    const cy=456-charge*119;
    ctx.save();ctx.translate(598,cy);
    ctx.globalAlpha=charge*(1-release);
    for (let ring=0;ring<3;ring++) castRing(ring,radius,angle);
    ctx.globalAlpha=clamp((elapsed-.3)*2)*(1-release);
    for(let i=0;i<46;i++) fieldPiece(i,t,radius,angle,.6+.48*gather+.43*release);
    ctx.restore();
    const flare=ease((elapsed-3.36)/.63)*(1-ease((elapsed-4)/1.22));
    if(flare) { glow(598,cy,120+flare*1010,theme.colors[1],flare); glow(598,cy,120+flare*690,"#ffffff",flare); }
  }
  function castRing(ring,radius,angle) {
    ctx.save();ctx.rotate(angle*(ring%2?-1:1)*.32+ring*1.9);
    ctx.scale(1,ring === 0 ? .58 : .81);
    ctx.lineWidth=ring===0?3:1.4;ctx.strokeStyle=ring===1?theme.colors[0]:"#fffbcf";
    ctx.beginPath();ctx.arc(0,0,Math.max(1,radius*(.76+.22*ring)),0,TAU);ctx.stroke();
    for(let j=0;j<19;j++){ctx.rotate(TAU/19);star(radius*(.76+.22*ring),0,5+4*(j%2),theme.colors[1]);}
    ctx.restore();
  }
  function fieldPiece(i,t,radius,angle,grow) {
    const side=i%2?1:-1, a=TAU*i/46, spin=angle*side+a;
    const d=radius*(.71+(i%5)*.115+.09*Math.cos(pattern.phase+i*pattern.lobes+angle));
    const [x,y]=fieldShape(i,t,a,spin,d,angle,side);
    ctx.save();ctx.translate(x,y);
    ctx.rotate(.46*Math.sin(spin)+angle*.16*side);
    const size=(32+(i*19)%69)*grow;
    if(i%5===0)star(0,0,size*.71,"#fff9c5");
    else wishSpray.fragment(ctx,id,i,size);
    ctx.restore();
  }
  // Each wish arranges the field differently: a rosette, a heart, waves, groups, a burst or a stream.
  function fieldShape(i,t,a,spin,d,angle,side) {
    const x=Math.cos(spin)*d, y=Math.sin(spin)*d*.72;
    switch(theme.behavior) {
      case "orbit": { const r=d*(.93+.19*Math.cos(6*spin)); return [r*Math.cos(spin),r*Math.sin(spin)*.83]; }
      case "attraction": return [d*Math.sin(spin)**3,-d*(13*Math.cos(spin)-5*Math.cos(2*spin)-2*Math.cos(3*spin)-Math.cos(4*spin))/17];
      case "stretch": return [Math.cos(spin*2)*d*.69,Math.sin(spin)*d];
      case "bounce": return [x*(1+Math.sin(spin*5)*.22),y+d*.28*Math.sin(t*6+i)];
      case "cluster": {const z=TAU*(i%6)/6+angle*.46;return [d*(Math.cos(z)+.25*Math.cos(spin*2)),d*(.71*Math.sin(z)+.26*Math.sin(spin*2))];}
      case "burst": {const z=a+angle*.3,m=1+.34*Math.sin(i*3.2+angle*4);return [m*d*Math.cos(z),m*d*Math.sin(z)*.71];}
      case "flow": return [x*1.26,d*(.43*Math.sin(spin*2)+side*.24)];
    }
    return [x,y];
  }

  // Canvas version of the SPEC1_A1 melt, sampled from this visitor's ritual.
  function beginMelt() {
    const field=meltSurface(), history=meltSurface(), ink=meltSurface();
    field.drawImage(canvas,0,0,960,540);
    ink.drawImage(field.canvas,0,0);
    permuteColours(ink);
    const echo=meltSurface(), tear=meltSurface();
    echo.drawImage(field.canvas,0,0);
    const s={field,history,ink,echo,tear,strips:[],beat:0,last:-1,prevBurst:0,activeTime:0,timestamp:0};
    return (clock,target)=>meltFrame(s,clock,target);
  }
  function meltSurface() {
    const c=document.createElement("canvas");c.width=960;c.height=540;return c.getContext("2d");
  }
  // Swap colour channels in 18 × 12 blocks and boost contrast, so the ink layer looks burnt.
  function permuteColours(ink) {
    const image=ink.getImageData(0,0,960,540), p=image.data;
    for(let y=0;y<540;y++)for(let x=0;x<960;x++){
      const i=(y*960+x)*4, turn=Math.floor(x/18)*53+Math.floor(y/12)*27;
      const j=Math.abs(Math.floor(Math.sin(turn*13.17)*8127))%6, r=p[i],g=p[i+1],b=p[i+2];
      p[i]=((j%3===0?g:j%3===1?b:r)-100)*1.8+80;
      p[i+1]=((j%3===0?b:j%3===1?r:g)-100)*1.8+80;
      p[i+2]=((j%3===0?r:j%3===1?g:b)-100)*1.8+80;
      if(j>2)p[i+j-3]=255-p[i+j-3];
    }
    ink.putImageData(image,0,0);
  }
  // The melt only advances while the visitor moves or clicks (target.force and target.burst).
  function meltFrame(s,clock,target) {
    const delta=Math.min(.09,clock-s.timestamp);
    s.timestamp=clock;
    if (target.force<=.01 && s.prevBurst===target.burst) return;
    s.activeTime+=delta*(.18+.82*target.force);
    const seconds=s.activeTime;
    if(seconds-s.last>1/28) feedback(s,seconds,target);
    // Freeze fragments and jerk the scanlines on each impact, keeping brightness steady.
    const step=Math.floor(seconds*24);
    const force=Math.min(2,target.force*(.88+Math.min(1,target.count/18)*.84));
    tearFrame(s,step,force,target);
    showMelt(s,step,force,target);
    meltCursor(force,target);
  }
  // About 28 times a second the field feeds back into itself, shifted and torn.
  function feedback(s,seconds,target) {
    s.last=seconds;
    s.history.drawImage(s.field.canvas,0,0);
    if(s.prevBurst!==target.burst && seconds>s.beat) burstStrips(s,seconds,target);
    s.field.imageSmoothingEnabled=false;
    for(let i=0;i<19;i++){
      const x=rng(0,920),y=rng(0,526),width=rng(25,228),h=rng(3,15);
      s.field.drawImage(s.history.canvas,x,y,width,h,x+rng(-11,16),y+rng(3,16),width,h);
    }
    for(const strip of s.strips) drawStrip(s,strip,seconds);
  }
  function burstStrips(s,seconds,target) {
    const cx=target.x*960/W, cy=target.y*540/H;
    s.beat=seconds+.058;
    s.prevBurst=target.burst;
    if(s.strips.length>490)s.strips.splice(0,68);
    for(let i=0;i<128;i++){
      const x=cx+rng(-130,130),y=cy+rng(-96,96),width=rng(8,63);
      s.field.drawImage(s.ink.canvas,x,y,width,9,x+rng(-22,22)+target.dx*47,y+target.dy*34,width,17);
    }
    for(let i=0;i<32;i++){
      s.strips.push({x:cx+rng(-120,120),y:cy+rng(-75,57),width:rng(2,25),shear:rng(-.64,.45)+target.dx*.6,born:seconds,speed:rng(175,720)});
    }
  }
  function drawStrip({field,ink},strip,seconds) {
    const h=(seconds-strip.born)*strip.speed;
    if(h>685||h<1)return;
    field.save();field.translate(strip.x,strip.y);field.transform(1,0,strip.shear,1,0,0);
    field.drawImage(ink.canvas,Math.abs(strip.x)%920,Math.abs(strip.y)%526,strip.width,6,0,0,strip.width,h);
    field.fillStyle=strip.shear>0?"#00edff94":"#ff009e94";field.fillRect(0,0,1,h);field.restore();
  }
  function tearFrame(s,step,force,target) {
    const {tear,field,echo,ink}=s;
    const cx=target.x*960/W,cy=target.y*540/H;
    tear.drawImage(field.canvas,0,0);
    // The hand cuts a local displaced window through the accumulated damage.
    for(let i=0;i<22;i++){
      const y=cy-121+i*11, wobble=Math.sin(i*2.1+step*.6);
      const width=(185+107*Math.cos(i*.27-2.9))*force;
      if(width>1)tear.drawImage(i%3?echo.canvas:ink.canvas,cx-76,y,152,13,cx-width/2+wobble*21*force,y,width,12);
    }
    scanlineTears(s,step,force);
    if(target.shock>0) shockRings(s,cx,cy,target.shock);
  }
  function scanlineTears({tear,field,echo},step,force) {
    for(let i=0;i<24;i++) {
      const y=Math.abs(Math.floor(540*Math.sin(step*5.31+i*7.61)));
      const h=i%5 ? 3+(i%13) : 16+Math.floor(force*53);
      const dx=Math.cos(step*4.14+i*8)*(8+force*129);
      tear.drawImage(i%4 ? field.canvas : echo.canvas,0,y,960,h,dx,y,962,h);
      if(i%4===0) { tear.fillStyle=i%8===0?"#00eeff70":"#ff097c80";tear.fillRect(0,y,960,2); }
    }
  }
  // A close button tears displaced rings out of the last frame.
  function shockRings({tear,ink,history},cx,cy,shock) {
    const radius=41+(1-shock)*570;
    tear.save();
    tear.globalAlpha=Math.min(1,shock*2);
    for(let i=0;i<32;i++) {
      const angle=i*TAU/32, x=cx+radius*Math.cos(angle), y=cy+radius*.65*Math.sin(angle);
      const w=52+Math.abs(Math.cos(i*3.41))*138, h=7+(i%7)*6;
      tear.drawImage(i%3?ink.canvas:history.canvas,cx-w*.5,cy-h*.5,w,h,x-w*.5,y-h*.5,w,h);
      tear.fillStyle=i%2?"#caff00":"#ff009a";tear.fillRect(x-w*.5,y-h*.5,w,2);
    }
    tear.restore();
  }
  // The torn frame shakes and zooms towards the latest impact.
  function showMelt({tear,echo},step,force,target) {
    ctx.save();
    ctx.translate(W/2 + Math.sin(step*1.82)*force*22,H/2 + Math.cos(step*2.43)*force*12);
    const zoom=1+force*.13+target.shock*.23;
    ctx.scale(zoom,zoom);
    ctx.translate((W*.5-target.x)*target.shock*.2,(H*.5-target.y)*target.shock*.2);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(tear.canvas,-W/2,-H/2,W,H);
    ctx.globalCompositeOperation="screen";ctx.globalAlpha=.16*force;
    ctx.drawImage(echo.canvas,-W/2+force*45,-H/2-12,W,H);
    ctx.restore();
  }
  // A glitched crosshair with trailing frames marks where the visitor is acting.
  function meltCursor(force,target) {
    ctx.save();ctx.translate(target.x,target.y);
    const radius=43+force*23;
    for(let j=1;j<=5;j++){
      ctx.save();ctx.globalAlpha=Math.min(.85,force*.52)*(1-j/6);
      ctx.translate(-target.dx*j*33,-target.dy*j*33);
      ctx.strokeStyle=j%2?"#05ffff":"#fe04ae";ctx.lineWidth=4;
      ctx.strokeRect(-radius,-radius,2*radius,2*radius);ctx.restore();
    }
    ctx.lineWidth=2;ctx.strokeStyle="#01ffff";ctx.strokeRect(-radius-4,-radius,2*radius,2*radius);
    ctx.strokeStyle="#ff008c";ctx.strokeRect(-radius+4,-radius,2*radius,2*radius);
    ctx.strokeStyle="#fff";ctx.strokeRect(-radius,-radius,2*radius,2*radius);
    ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(18,0);ctx.moveTo(0,-18);ctx.lineTo(0,18);ctx.stroke();
    ctx.restore();
  }

  // Break the collage into strips under each palm, using a small scratch surface.
  const patch=document.createElement("canvas");
  patch.width=192;patch.height=144;
  const brush=patch.getContext("2d");
  function cutThrough(p,force,elapsed){
    const x=p.x,y=p.y,r=52+force*67,rx=canvas.width/W,ry=canvas.height/H;
    brush.clearRect(0,0,192,144);
    brush.drawImage(canvas,(x-r)*rx,(y-r*.75)*ry,2*r*rx,1.5*r*ry,0,0,192,144);
    ctx.save();ctx.translate(x,y);ctx.imageSmoothingEnabled=false;
    sliceRows(r,force,Math.floor(elapsed*19));
    ctx.lineWidth=2.2;
    for(const [dx,colour] of [[-3,"#00ffff"],[3,"#ff00ae"],[0,"#fff"]]){ctx.strokeStyle=colour;ctx.strokeRect(-r+dx,-r*.75,r*2,r*1.5);}
    ctx.restore();
  }
  function sliceRows(r,force,tick) {
    for(let i=0;i<16;i++){
      const u=Math.sin(tick*1.2+i*6.7), dx=u*force*(i%4?41:82);
      const py=(i-8)*1.5*r/16;
      ctx.drawImage(patch,0,i*9,192,9,-r+dx,py,r*2,1.5*r/16+1);
      if(i%4===0){ctx.fillStyle=i%8?"#00ffff85":"#ff00af94";ctx.fillRect(-r+dx,py,2*r,2);}
    }
  }
  // Refract the picture at the click; at most four crops fly out at a time.
  const impacts=[];
  function impact(nx,ny) {
    if(!["idle","factory","melt"].includes(phase))return;
    const x=W*nx,y=H*ny;
    desire.point(nx,ny);
    const crop=cropAt(x,y);
    const pieces=Array.from({length:18},(_,i)=>({
      angle:TAU*(i+Math.random()*.69)/18,reach:rng(134,326),spin:rng(-3.7,3.7),size:rng(46,98)
    }));
    if(impacts.length>=4)impacts.shift();
    impacts.push({x,y,crop,pieces,at:performance.now()});
    wishEffects.cue("pop");
    wishEffects.sound(id,"multiply");
    wake();
  }
  function cropAt(x,y) {
    const crop=document.createElement("canvas");crop.width=crop.height=240;
    crop.getContext("2d").drawImage(canvas,(x-120)*canvas.width/W,(y-120)*canvas.height/H,240*canvas.width/W,240*canvas.height/H,0,0,240,240);
    return crop;
  }
  function explode(now,quiet) {
    while(impacts.length&&now-impacts[0].at>1100)impacts.shift();
    for(const hit of impacts) explodeHit(hit,now,quiet);
  }
  // Shards of the clicked picture, three rings and flying cutouts, fading over about a second.
  function explodeHit(hit,now,quiet) {
    const f=clamp((now-hit.at)/1070),spread=quiet ? .48 :1-(1-f)**4;
    ctx.save();ctx.translate(hit.x,hit.y);
    ctx.globalAlpha=1-ease((f-.4)/.6);
    ctx.imageSmoothingEnabled=false;
    if(!quiet)for(let i=0;i<20;i++)shard(hit,i,spread);
    blastRings(f,spread);
    for(const [i,bit] of hit.pieces.entries())if(!(quiet&&i%3))flyingBit(bit,i,f,spread,quiet);
    glow(0,0,102,"#fffdd0",.94);
    wishSpray.fragment(ctx,id,0,quiet?104:85+68*Math.sin(f*Math.PI));
    ctx.restore();
  }
  function blastRings(f,spread) {
    for(let i=0;i<3;i++){
      const r=Math.max(1,(224-i*46)*spread);
      ctx.strokeStyle=["#fffef1","#c8ff11","#ff11bc"][i];ctx.lineWidth=2+6*(1-f);
      ctx.beginPath();ctx.ellipse(0,0,r,r*.82,i*.68+f*.85,0,TAU);ctx.stroke();
    }
  }
  function shard(hit,i,spread) {
    const a=TAU*i/20, size=28+90*spread, distance=spread*(85+54*Math.sin(i*13.6));
    ctx.save();ctx.rotate(a);ctx.translate(distance,0);
    ctx.drawImage(hit.crop,108+60*Math.cos(a),90+67*Math.sin(a),37,35,0,-size*.2,size,size*.42);
    ctx.fillStyle=i%2?"#00fffa":"#ff0ba3";ctx.fillRect(0,-size*.2,size,3);ctx.restore();
  }
  function flyingBit(bit,i,f,spread,quiet) {
    const a=bit.angle+(quiet?0:bit.spin*f*.13);
    const d=bit.reach*spread;
    ctx.save();ctx.translate(d*Math.cos(a),d*Math.sin(a)*.83+(quiet?0:73*f*f));
    ctx.rotate(quiet?0:f*bit.spin);
    const size=bit.size*(1-.48*f);
    if(i%3===2)star(0,0,size*.54,i%2?"#e3ff26":"#fff");
    else wishSpray.fragment(ctx,id,i,size);
    ctx.restore();
  }
  function animate(now) {
    raf=0;
    if(!id)return;
    const elapsed=(now-castAt)/1000;
    const quiet=reduced.matches, t=quiet?0:(now-start)/1000;
    if(phase==="factory"||phase==="melt") factoryFrame(now,elapsed,t,quiet);
    else if(templeFrame(now,elapsed,t,quiet)) return;
    if(impacts.length)explode(now,quiet);
    if(!quiet||!["idle","bloom"].includes(phase)||progress||impacts.length)raf=requestAnimationFrame(animate);
  }
  function factoryFrame(now,elapsed,t,quiet) {
    cursor.x+=(cursor.tx-cursor.x)*.13;cursor.y+=(cursor.ty-cursor.y)*.13;
    const contact=alarm?.draw(elapsed);
    if(contact && !quiet && melt) {
      // After the seventh order, production continues without the visitor.
      contact.force=Math.max(.20,contact.force);
      melt(elapsed,contact);
    } else factoryScene(t,orders>=5 ? .84 : .09);
    factory.draw(elapsed,orders,(now-orderedAt)/1000,cursor,contact?.force||0);
    desire.orbit(ctx,t,hands,cursor,orders,quiet);
    if(contact&&!quiet) {
      for(const p of hands.length?hands.map(p=>({x:p.x*W/1404,y:p.y*H/790})):[contact])cutThrough(p,contact.force,elapsed);
    }
    if(orders>=7 && phase==="factory")startOverload(quiet);
  }
  function factoryScene(t,power) {
    sky(t,power);pattern.weave(t,power,cursor);
    pattern.network(t,power,cursor,hands,clouds);
    shrine(t,0);
  }
  // The seventh order tips production into overload: the melt, sirens and pop-ups.
  function startOverload(quiet) {
    phase="melt";
    wishEffects.sound(id,"overload");
    wishEffects.cue("glitch");
    if(!quiet)melt=beginMelt();
    alarm=notificationRush(id,reduced);
    const room=document.getElementById("experience");
    room.dataset.phase="overload";
    room.dispatchEvent(new Event("overload-ready"));
  }
  // Draws the temple; returns true when a finished cast has ended the animation.
  function templeFrame(now,elapsed,t,quiet) {
    const casting=phase==="casting";
    const power=casting&&!quiet?(refill?1:ease(elapsed/1.65)*(1-ease((elapsed-3.9)/1.5))):0;
    cursor.x+=(cursor.tx-cursor.x)*.086;cursor.y+=(cursor.ty-cursor.y)*.086;
    sky(t,power);pattern.weave(t,power,cursor);pattern.network(t,power,cursor,hands,clouds);
    pulsingShrine(t,power,casting && !quiet);
    if(phase==="bloom")desire.bloom(ctx,elapsed,hands,cursor,quiet);
    else if(!casting||elapsed<1.65)desire.orbit(ctx,t,hands,cursor,1,quiet,casting?ease(elapsed/1.65):progress*.7);
    return casting && castFrame(now,elapsed,t,quiet,power);
  }
  // While a wish is cast, the whole temple throbs slightly.
  function pulsingShrine(t,power,pulse) {
    ctx.save();
    if(pulse) {
      const scale=1+power*(.056+.025*Math.sin(t*11));
      ctx.translate(600,370);ctx.scale(scale,scale);ctx.translate(-600,-370);
    }
    shrine(t,power);
    ctx.restore();
  }
  function castFrame(now,elapsed,t,quiet,power) {
    if(!quiet) {
      const tempo=refill ? 1.5+elapsed*2.25 : elapsed;
      pattern.surge(t,tempo,refill?1:power);
      castField(t,tempo);
    }
    if(!(elapsed>(quiet ? .55 : refill ? .76 : overload ? 3.27 : 5.27)))return false;
    if(!overload){complete();return true;}
    phase="factory";castAt=now;
    factory=createFactory(ctx,art.character,id,reduced);
    document.getElementById("experience").dispatchEvent(new Event("factory-ready"));
    return false;
  }

  function complete(){
    impacts.length=0;
    cancelAnimationFrame(raf);raf=0;
    const record=alarm?.clear()||{count:0,closed:0};alarm=null;factory=null;
    const callback=finished;
    phase=overload?"finished":"bloom";melt=null;finished=null;
    castAt=performance.now();
    callback(record);
    if(phase==="bloom")wake();
  }
  function wake(){if(id&&!raf&&phase!=="finished")raf=requestAnimationFrame(animate)}
  function enter(name){
    id=name;theme=wishEffects.theme(id);phase="idle";start=performance.now();
    desire.enter(name);orders=1;
    pattern=createRitualArt(ctx,id,art,reduced);
    refill=false;
    castAt=start;progress=0;cursor.x=cursor.tx=602;cursor.y=cursor.ty=528;
    const ratio=Math.min(2,Math.max(1,canvas.clientWidth*devicePixelRatio/W));
    canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    animate(start);
  }
  function exit(){
    impacts.length=0;
    cancelAnimationFrame(raf);raf=0;id=null;melt=null;finished=null;clearTracking();
    pattern=null;factory=null;alarm?.clear();alarm=null;
  }
  document.querySelector("#break-loop").addEventListener("click",()=>{
    if(phase!=="melt")return;
    complete();
  });
  reduced.addEventListener("change",wake);
  return { transition,enter,exit,motion,clearTracking,impact,
    point(x,y){
      cursor.tx=x*W;cursor.ty=y*H;alarm?.move(x*W,y*H);
      if(!hands.length&&phase!=="finished")desire.point(x,y);
      if(reduced.matches)wake();
    },
    hands(points){
      hands=points;
      if(points.length)desire.traceHands(points);
      if(reduced.matches)wake();
      if(factory&&points.length){cursor.tx=points[0].x*W/1404;cursor.ty=points[0].y*H/790;}
      if(alarm && points.length) {
        // Symmetric waves used to cancel out at the hands’ midpoint.
        const travel=p=>Math.min(...lastPalm.map(q=>Math.hypot(q.x-p.x,q.y-p.y)));
        const lead=points.length>1&&travel(points[1])>travel(points[0])?points[1]:points[0];
        alarm.move(lead.x*W/1404,lead.y*H/790);
      }
      lastPalm=points;
    },
    order(amount){orders=amount;orderedAt=performance.now();},
    load(amount){progress=amount;wake()},
    grant(repeat,callback,instantRefill=false){
      refill=instantRefill;
      overload=repeat;castAt=performance.now();phase="casting";progress=0;
      finished=callback;wishEffects.sound(id,"cast");wake();
    }
  };
})();
