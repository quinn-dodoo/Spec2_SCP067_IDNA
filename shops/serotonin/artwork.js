/* AI-assisted: signal pressure follows cumulative successful cart adds. */
/* Host poses share one placement and face anchor. All art comes from the student's exports. */
window.createSerotoninArtwork = async function(model) {
 const cfg=SEROTONIN_CONFIG,images={};
 const hostLayout={x:45,y:20,width:1050,height:1189,faceU:.505,faceV:.435};
 const pivot={x:hostLayout.x+hostLayout.width*hostLayout.faceU,y:hostLayout.y+hostLayout.height*hostLayout.faceV};
 const files={smile:'assets/redesign/Livechar_Smile.webp',talk:'assets/redesign/Livechar_Talk.webp',ribbon:'../../edited-media/assets/Sale%20banner.svg',burst:'../../edited-media/assets/Pricetag.svg',notice:'assets/redesign/IMG_0486.webp',saleSign:'assets/redesign/IMG_0490.webp',...Object.fromEntries(cfg.products.map(p=>[p.id,`assets/redesign/${p.image}.webp`]))};
 await Promise.all(Object.entries(files).map(async([key,url])=>{const img=await SerotoninAssets.image(url);images[key]=img;if(cfg.products.some(p=>p.id===key))SerotoninPrint.halftone(img);}));
 let scene,texture,grain,noise,seed=0,rnd,nextGlitch=0,freezeUntil=0,strips=[],trail=[],pointer={x:0,y:0,inside:false},ready=false,sequins=[],glints=[],angle=-.14,glitterCanvas,plan=null,planSerial=0,nextRemix=0,promoRandom,remixAt=0,hostMotion={x:0,y:0,rotation:0};
 const sketch=new p5(p=>{
  p.setup=()=>{
   p.pixelDensity(1);const c=p.createCanvas(cfg.width,cfg.height);c.parent('p5-stage');p.frameRate(cfg.fps);
   scene=p.createGraphics(1920,1080);scene.pixelDensity(1);noise=p.createGraphics(160,90);noise.pixelDensity(1);
   const radius=Math.ceil(Math.hypot(Math.max(pivot.x,1920-pivot.x),Math.max(pivot.y,1080-pivot.y)))+42;
   texture=p.createGraphics(radius*2,radius*2);texture.pixelDensity(1);
   // One continuous field, drawn once. No separate stage glitter/dot layer or hard size cutoff.
   const tc=texture.drawingContext;tc.fillStyle='#FFD4F2';tc.fillRect(0,0,radius*2,radius*2);tc.save();tc.translate(radius,radius);tc.fillStyle='#FFAAE6';
   for(let i=0;i<24;i+=2){tc.beginPath();tc.moveTo(0,0);tc.arc(0,0,radius,i*Math.PI/12,(i+1)*Math.PI/12);tc.closePath();tc.fill();}
   tc.fillStyle='rgba(255,255,255,.89)';for(let y=-Math.ceil(radius/21)*21;y<=radius;y+=21)for(let x=-Math.ceil(radius/21)*21;x<=radius;x+=21){const diameter=3+9*(1-Math.exp(-Math.hypot(x,y)/980));tc.beginPath();tc.arc(x,y,diameter/2,0,Math.PI*2);tc.fill();}tc.restore();
   grain=p.createGraphics(960,540);grain.pixelDensity(1);glitterCanvas=document.createElement('canvas');glitterCanvas.width=960;glitterCanvas.height=540;glitterCanvas.setAttribute('aria-hidden','true');document.getElementById('shop-glitter').append(glitterCanvas);
   c.elt.addEventListener('pointermove',e=>{const r=c.elt.getBoundingClientRect();pointer={x:(e.clientX-r.left)/r.width*1920,y:(e.clientY-r.top)/r.height*1080,inside:true};});c.elt.addEventListener('pointerleave',()=>pointer.inside=false);
   ready=true;p.noLoop();if(model.playing)p.loop();
  };
  function halo(c,x,y,r,tint){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tint);g.addColorStop(1,tint+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
  function makeGlitter(){
   const c=grain.drawingContext,r=makeSerotoninRandom(seed^0x61af77),range=(a,b)=>a+(b-a)*r();c.globalAlpha=1;c.fillStyle='#b51258';c.fillRect(0,0,960,540);halo(c,288,335,557,'#ed559e');halo(c,634,54,336,'#ffadd2');
   const colors=['#730e41','#a61152','#fb4a98','#ffc1dd','#fff4fa'];for(let i=0;i<145000;i++){c.fillStyle=colors[Math.floor(r()*5)];c.globalAlpha=range(.18,.8);c.fillRect(r()*960,r()*540,range(.3,2.4),range(.35,1.75));}
   for(let i=0;i<24;i++){const x=r()*960,y=r()*540*(i<16?.65:1),spread=range(12,55);c.globalAlpha=range(.11,.42);halo(c,x,y,spread,'#fff2fa');c.fillStyle='#fff4fa';for(let j=0;j<115;j++){const a=r()*Math.PI*2,off=r()*spread;c.globalAlpha=range(.15,.73)*(1-off/spread);c.fillRect(x+Math.cos(a)*off,y+Math.sin(a)*off,range(.6,2.7),range(.5,2));}}c.globalAlpha=1;
   sequins=[];glints=[];for(let y=6.5;y<540;y+=13)for(let x=6.5;x<960;x+=13)sequins.push({x,y,radius:range(4,5.9),tone:range(.72,1),glimmer:range(-.09,.13)});
   for(let i=0;i<85;i++)glints.push({x:r()*960,y:r()*540,ray:range(2,7),phase:r()*Math.PI*2,rate:range(1.2,2.2)});
  }
  function glint(c,x,y,r){const side=r*.72,center=r*.19;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+center,y-center);c.lineTo(x+side,y);c.lineTo(x+center,y+center);c.lineTo(x,y+r);c.lineTo(x-center,y+center);c.lineTo(x-side,y);c.lineTo(x-center,y-center);c.closePath();c.fill();}
  function sparkle(c,t,alpha=1){c.save();c.globalCompositeOperation='screen';c.fillStyle='#fff7fc';for(const g of glints){const shine=Math.pow(.5+.5*Math.sin(t*g.rate+g.phase),10);if(shine<.18)continue;c.globalAlpha=shine*.8*alpha;glint(c,g.x,g.y,g.ray);}c.restore();}
  function paintGlitter(t){const c=glitterCanvas.getContext('2d');c.drawImage(grain.canvas,0,0);const drift=t*.55;c.save();c.fillStyle='#fff0f7';const leftLight=.26+.035*Math.sin(drift),rightLight=.79+.055*Math.sin(drift*.73+1.2);
   for(const s of sequins){const u=s.x/960,v=s.y/540,ripple=.05*Math.sin(u*43+v*8+drift),lx=(u-leftLight+ripple)/.14,rx=(u-rightLight-ripple)/.16,ly=(v-.5)/.43,ry=(v-.44)/.45,light=Math.min(1,Math.exp(-(lx*lx+ly*ly))+Math.exp(-(rx*rx+ry*ry))),grain=.1*Math.sin(u*37-v*19)*Math.sin(v*31+u*9),sheen=Math.max(0,light+grain+s.glimmer);c.globalAlpha=Math.min(.96,(.12+sheen*1.18)*s.tone);c.beginPath();c.arc(s.x,s.y,s.radius*(.85+light*.15),0,Math.PI*2);c.fill();}c.restore();sparkle(c,drift);
  }
  function reset(){seed=model.seed;rnd=makeSerotoninRandom(seed);nextGlitch=0;freezeUntil=0;trail=[];plan=null;planSerial=0;nextRemix=0;promoRandom=makeSerotoninRandom(seed^0x297a31);makeGlitter();paintGlitter(0);}
  function cutout(c,img,x,y,w,h,a=0,shadow=true){c.save();c.translate(x,y);c.rotate(a);if(shadow){c.shadowColor='#7500ff70';c.shadowBlur=12;c.shadowOffsetY=8;}const s=Math.min(w/img.width,h/img.height);c.drawImage(img,-img.width*s/2,-img.height*s/2,img.width*s,img.height*s);c.restore();}
  function strip(c,text,x,y,w,a=0){c.save();c.translate(x,y);c.rotate(a);c.drawImage(images.ribbon,-w/2,-34,w,68);c.textAlign='center';c.textBaseline='middle';c.fillStyle='white';c.font='31px Commonsans, sans-serif';c.fillText(text,0,0,w-24);c.restore();}
  function sticker(c,text,x,y,a=0){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#b4ef00';c.strokeStyle='#7500ff';c.lineWidth=3;c.beginPath();c.roundRect(-130,-29,260,58,29);c.fill();c.stroke();c.fillStyle='#7500ff';c.font='26px Commonsans, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,1,236);c.restore();}
  function generatePlan(item){
   const rand=promoRandom,range=(a,b)=>a+(b-a)*rand(),pressure=Math.min(1,model.adds/cfg.threshold),available=cfg.products.filter(p=>!p.soldOut&&p.id!==item.id);
   const hooks=['BUY 1 GET 1','LIVE PRICE ONLY','FREE SHIPPING','CLAIM YOUR VOUCHER','FLASH DROP','ALMOST GONE!',"ONLY WHILE WE’RE LIVE",'ONE MORE LITTLE THING','NEW LOOK? NEW YOU?'];
   for(let i=hooks.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[hooks[i],hooks[j]]=[hooks[j],hooks[i]];}
   // Continuous sampling inside safe zones, with bounded overlaps. The hero, price, face and subtitles keep their own space.
   const zones=[{x:1450,y:225,dx:65,dy:18,w:400,h:68},{x:1730,y:390,dx:12,dy:35,w:250,h:58},{x:1245,y:665,dx:30,dy:20,w:270,h:58},{x:1265,y:825,dx:35,dy:22,w:350,h:68}];
   const nodes=zones.map((z,i)=>({kind:rand()<.5?'strip':'pill',text:hooks[i],x:z.x+range(-z.dx,z.dx),y:z.y+range(-z.dy,z.dy),w:z.w*range(.9,1.06),a:range(-.14,.14),delay:i*55,phase:range(0,Math.PI*2)}));
   if(pressure>.35)nodes.push({kind:'pill',text:hooks[4],x:range(1690,1740),y:range(555,590),w:230,a:range(-.13,.13),delay:200,phase:range(0,Math.PI*2)});
   const mini=Array.from({length:2},(_,i)=>{const ix=Math.floor(rand()*available.length),product=available.splice(ix,1)[0];return{id:product.id,x:i?range(1730,1770):range(1120,1170),y:i?range(580,630):range(355,430),w:range(145,195),h:range(160,210),a:range(-.28,.28)};});
   const result={serial:++planSerial,item:item.id,pressure,nodes,mini,headerAngle:range(-.07,.07),heroAngle:range(-.11,.11),heroX:range(1435,1470),heroY:range(490,520),heroScale:range(.94,1.05),burstAngle:range(-.22,.22),sticker:rand()<.5?'notice':'saleSign',stickerAngle:range(-.2,.2),discountX:range(1115,1155),discountY:range(205,235)};
   remixAt=model.elapsed;nextRemix=model.elapsed+(cfg.livePacing.collageMin+rand()*(cfg.livePacing.collageMax-cfg.livePacing.collageMin))*(1-pressure*.3);return result;
  }
  function collage(c,item,t){
   if(!plan||plan.item!==item.id||(!model.reduced&&model.elapsed>=nextRemix))plan=generatePlan(item);
   const q=plan,age=model.elapsed-remixAt,pressure=Math.min(1,model.adds/cfg.threshold);
   cutout(c,images[q.sticker],1765,250,180,140,q.stickerAngle);
   cutout(c,images.burst,q.discountX,q.discountY,150,150,q.burstAngle,false);c.save();c.fillStyle='white';c.font='bold 33px Britti, sans-serif';c.textAlign='center';c.fillText(`−${item.sale}%`,q.discountX,q.discountY+11);c.restore();
   const beat=model.reduced?0:Math.floor(age/620),inkBeat=beat%3!==0;
   for(const [i,m] of q.mini.entries()){const jump=model.reduced?0:Math.sin(q.serial*3+i+beat)*10;cutout(c,inkBeat?SerotoninPrint.halftone(images[m.id]):images[m.id],m.x+jump,m.y,m.w,m.h,m.a);}
   // A bounded TASTE headline layer. It never enters the host, price or caption zones.
   c.save();c.beginPath();c.rect(1080,300,770,385);c.clip();c.globalAlpha=.2;const word=q.nodes[0].text;const stacks=model.reduced?1:1+beat%3;for(let i=0;i<stacks;i++)SerotoninPrint.headline(c,word,1100+i*12,315+i*105,720-i*20,110,beat);c.restore();
   c.save();c.translate(q.heroX,q.heroY);c.fillStyle='#b8ed0038';c.beginPath();c.ellipse(0,10,270,215,0,0,Math.PI*2);c.fill();c.restore();
   cutout(c,images[item.id],q.heroX,q.heroY,500*q.heroScale,420*q.heroScale,q.heroAngle+(model.reduced?0:Math.sin(t*1.7)*.018));
   const headerSwing=model.reduced?0:Math.sin(t*11)*.045;c.save();c.translate(1450,105);const headerPunch=model.reduced?1:1+.09*Math.exp(-age/150)*Math.sin(age/45);c.scale(headerPunch,headerPunch);strip(c,`MEGA LIVE SALE · ${item.sale}%`,0,0,620,q.headerAngle+headerSwing);c.restore();
   for(const n of q.nodes){const local=age-n.delay;if(local<0&&!model.reduced)continue;const u=model.reduced?1:Math.max(0,Math.min(1,local/170)),arrival=1-Math.pow(1-u,3),impact=model.reduced?0:Math.sin(u*Math.PI)*.27;
    const scale=.42+.58*arrival+impact,drift=model.reduced?0:Math.sin(t*12+n.phase)*5,tilt=n.a+(model.reduced?0:Math.sin(t*14+n.phase)*.055+(1-u)*.35*Math.cos(n.phase));
    c.save();c.translate(n.x,n.y+drift-(1-u)*70);c.scale(scale,scale);c.globalAlpha=Math.min(1,u*5);if(n.kind==='strip')strip(c,n.text,0,0,n.w,tilt);else{c.scale(n.w/260,1);sticker(c,n.text,0,0,tilt);}c.restore();}
   // Price and product name remain stable while decorative advertising regenerates around them.
   cutout(c,images.burst,1655,800,275,275,q.burstAngle,false);c.save();c.textAlign='center';c.textBaseline='middle';c.fillStyle='white';c.font='bold 48px Britti, sans-serif';c.fillText(new Intl.NumberFormat('vi-VN').format(item.price),1655,790,230);c.font='19px Commonsans, sans-serif';c.fillText('VND · LIVE PRICE',1655,824,153);c.restore();
   c.save();c.translate(1390,950);c.fillStyle='#fffaf1';c.strokeStyle='#7500ff';c.lineWidth=3;c.beginPath();c.roundRect(-365,-34,730,68,16);c.fill();c.stroke();c.textAlign='center';c.textBaseline='middle';c.fillStyle='#7500ff';c.font='40px Commonsans, sans-serif';c.fillText(item.name,0,1,690);c.restore();
  }
  function renderScene(t){
   const g=scene,c=g.drawingContext,bob=model.reduced?0:Math.sin(t*1.4)*3;angle=model.reduced?-.14:-.14+t*Math.PI/18;
   g.background('#FFD4F2');c.save();c.translate(pivot.x,pivot.y+bob);c.rotate(angle);c.drawImage(texture.canvas,-texture.width/2,-texture.height/2);c.restore();
   const grad=c.createLinearGradient(0,0,1920,1080);grad.addColorStop(0,'rgba(255,0,186,.23)');grad.addColorStop(.5,'rgba(255,0,186,.10)');grad.addColorStop(1,'rgba(255,18,175,.23)');c.fillStyle=grad;c.fillRect(0,0,1920,1080);
   const item=cfg.products.find(x=>x.id===model.featured)||cfg.products[3];collage(c,item,t);
   const tension=model.reduced||!model.hostSpeaking?0:2.2+Math.min(1,model.adds/cfg.threshold)*1.8;
   hostMotion={x:tension*(Math.sin(t*29)+.35*Math.sin(t*47)),y:tension*.45*Math.sin(t*37),rotation:tension*.00065*Math.sin(t*25)};
   c.save();c.translate(pivot.x+hostMotion.x,pivot.y+bob+hostMotion.y);c.rotate(hostMotion.rotation);c.drawImage(images[model.mouthOpen?'talk':'smile'],hostLayout.x-pivot.x,hostLayout.y-pivot.y,hostLayout.width,hostLayout.height);c.restore();
  }
  function updateGlitch(now,I){if(now<nextGlitch)return;nextGlitch=now+140+rnd()*220;strips=[];for(let i=0;i<Math.ceil(I*8);i++)strips.push({y:rnd()*1050,h:8+rnd()*50,x:(rnd()-.5)*I*170});if(rnd()<I*.6)freezeUntil=now+I*(80+rnd()*400);noise.loadPixels();for(let i=0;i<noise.pixels.length;i+=4){let v=60+rnd()*120;noise.pixels[i]=v+20;noise.pixels[i+1]=v;noise.pixels[i+2]=v+25;noise.pixels[i+3]=255;}noise.updatePixels();}
  p.draw=()=>{
   if(!ready||!model.playing)return;if(seed!==model.seed)reset();const now=performance.now(),I=Math.min(1,model.adds/cfg.threshold),t=model.elapsed/1000;
   if(!model.reduced)updateGlitch(now,I);else if(nextGlitch===0){updateGlitch(now,I);nextGlitch=Infinity;}
   if(model.view==='shop')paintGlitter(model.reduced?0:t);
   if(now>freezeUntil||I===0||model.reduced)renderScene(t);
   p.background('#ff75d0');p.drawingContext.save();p.drawingContext.filter=I>.45?`blur(${(I-.45)*7}px) hue-rotate(${I*12}deg)`:'none';p.image(scene,0,0);p.drawingContext.restore();
   if(I>0){
    p.noStroke();p.fill(91,0,171,18+I*15);const shift=model.reduced?0:Math.floor(now/180)%14;for(let y=shift;y<1080;y+=14)p.rect(0,y,1920,1+I);
    if(I>.25&&!model.reduced)for(const s of strips)p.image(scene,s.x,s.y,1920,s.h,0,s.y,1920,s.h);
    if(I>.4){p.tint(255,(I-.4)*140);p.image(noise,0,0,1920,1080);p.noTint();}
    if(pointer.inside&&!model.reduced){trail.push({t:now,x:pointer.x,y:pointer.y});while(trail.length>1&&trail[1].t<now-I*I*1250)trail.shift();const q=trail[0];p.push();p.translate(q.x,q.y);p.stroke('#7500ff');p.strokeWeight(3);p.fill('#b9ef00');p.triangle(0,0,0,35,26,24);p.pop();}
   }
   if(model.phase==='failure'){p.tint(255,220);p.image(noise,0,0,1920,1080);p.noTint();}
  };
 });
 return{start(){if(ready)sketch.loop();},stop(){sketch.noLoop();trail=[];},get frames(){return sketch.frameCount;},get fps(){return sketch.frameRate();},get layout(){return{glitchIntensity:Math.min(1,model.adds/cfg.threshold),host:{...hostLayout},hostMotion:{...hostMotion},treatment:'TASTE halftone / slap banners / stepped typography',liveConnectors:0,bannerEntryMs:170,pivot:{...pivot},angle,textureSize:texture?.width,sequinCount:sequins.length,backgroundLayers:1,dotGrowth:'continuous radial',promotion:plan?{...plan,nodes:plan.nodes.map(n=>({...n})),mini:plan.mini.map(m=>({...m})),nextRemix}:null};}};
};
