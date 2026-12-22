// WISHIFY by Tran Thanh Tam. Written with AI assistance (Claude) for code, mathematics and physics;
// all AI output was reviewed and edited by Tran Thanh Tam.
"use strict";

// A print of the player's route, drawn from local assets, never from the live camera canvas.
const wishPrint=(()=>{
  const lotus=new Image();
  lotus.src="assets/ritual/lotus.svg";
  const tau=Math.PI*2;
  const reflections={
    beauty:"You asked for beauty. I sold you another mirror.",
    love:"You asked for love. I sold you the butterflies.",
    body:"You asked to move freely. I sold you a shape.",
    happy:"You asked for joy. I sold you a refill.",
    belong:"You asked to belong. I sold you a uniform.",
    fame:"You asked to be heard. I sold you an audience.",
    peace:"You asked for quiet. I kept making offers."
  };

  const ink="#4000ad", lime="#c6fa27", cream="#fffde7";

  function print(canvas,record,pledge){
    const pr=printer(canvas,record), c=pr.c;
    c.setTransform(canvas.width/pr.W,0,0,canvas.height/pr.H,0,0);c.clearRect(0,0,pr.W,pr.H);
    c.save();
    tornPaper(pr);
    backdrop(pr);
    header(pr);
    const turn=rosette(pr);
    rings(pr);
    charms(pr,turn);
    bottleArt(pr);
    stamps(pr);
    receiptText(pr,pledge);
    c.restore();
  }
  // Reopening, flipping and saving this ticket must not roll new artwork.
  function printer(canvas,record){
    let state=record.seed;
    const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
    return {...record,c:canvas.getContext("2d"),W:1080,H:1440,random,
      palette:wishEffects.theme(record.wish).colors,
      serial:record.seed.toString(16).toUpperCase().padStart(8,"0"),
      activity:Math.min(1,(record.blessings-6)*.07+record.count*.011+record.duration*.009),
      sampleNames:record.samples.length?record.samples.join("  ·  ").toUpperCase():record.wish.toUpperCase()};
  }
  function label(c,text,x,y,size,color,width=960,align="center",body=false){
    c.font=size+"px "+(body?'"Britti", Arial, sans-serif':"Commonsans, sans-serif");
    c.textAlign=align;c.textBaseline="middle";c.fillStyle=color;c.fillText(text,x,y,width);
  }
  function satin(c,y,height,colors){
    const g=c.createLinearGradient(0,y,0,y+height);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function light(c,x,y,r,color,alpha=1){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+"00");
    c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function spot(c,x,y,r,color){
    c.fillStyle=c.createRadialGradient(x-r*.22,y-r*.25,0,x,y,r);
    c.fillStyle.addColorStop(0,"#fff");c.fillStyle.addColorStop(.85,color);c.fillStyle.addColorStop(1,"#fff");
    c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function checker(c,y,rows){
    const u=30;
    for(let j=0;j<rows;j++)for(let i=0;i<36;i++){
      c.fillStyle=(i+j)%2?"#002dff":"#fff";c.fillRect(i*u,y+j*u,u,u);
    }
  }
  function chip(c,x,y,w,h,colors){
    c.fillStyle=satin(c,y-h/2,h,colors);c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h/2);c.fill();
  }
  // Both torn edges are part of the transparent PNG.
  function tornPaper({c,W,H}){
    c.beginPath();
    for(let i=0;i<=72;i++)c.lineTo(15*i,i%2?14:0);
    for(let i=72;i>=0;i--)c.lineTo(15*i,H-(i%2?14:0));
    c.closePath();c.clip();
  }
  function backdrop({c,W,palette,random}){
    c.fillStyle=cream;c.fillRect(0,0,W,1440);
    c.fillStyle=satin(c,0,966,["#ff06b6","#fa06b5","#7800f5","#4500f7","#ab00fb","#fe00aa"]);
    c.fillRect(0,0,W,966);
    light(c,75,257,525,palette[0],.77);light(c,958,612,508,palette[2],.83);
    light(c,552,566,427,palette[1],.71);
    for(const x of [0,W]){
      const g=c.createLinearGradient(x,0,x===0?45:W-45,0);
      g.addColorStop(0,"#fff");g.addColorStop(1,"#fff0");c.fillStyle=g;c.fillRect(x===0?0:W-45,0,45,967);
    }
    for(let i=0;i<79;i++)spot(c,43+random()*994,212+random()*710,2+random()*4,cream);
  }
  function header({c}){
    const logo=document.querySelector(".wordmark");
    if(logo.naturalWidth)c.drawImage(logo,248,48,584,584*68/409);
    else label(c,"WISHIFY",540,96,100,cream);
    label(c,"Y O U R   D E S I R E   P O R T R A I T",540,186,34,cream,923);
  }
  // Distance and angle travelled shape a mirrored rosette, with petals for each palm.
  function rosette(pr){
    const {c,random}=pr;
    const gestures=pr.tracks.filter(path=>path.length>=2);
    if(!gestures.length)gestures.push(Array.from({length:14},()=>[random()*100,random()*100]));
    const lobes=5+Math.min(4,pr.samples.length)+Math.floor(random()*3);
    const turn=random()*tau;
    c.save();c.translate(540,566);c.scale(1,.86);
    for(let j=0;j<lobes;j++)petal(pr,gestures[j%gestures.length],turn+j*tau/lobes);
    // The untouched hand strokes loop around the bottle as bright filaments.
    gestures.forEach((track,i)=>filament(c,track,i,turn));
    c.restore();
    return turn;
  }
  function petalPath(route){
    const path=new Path2D();
    path.moveTo(0,46);
    for(let i=0;i<=36;i++){
      const t=i/36,[u,v]=route[Math.round((route.length-1)*t)];
      const f=Math.sin(Math.PI*t);
      const x=(t-.5)*239+(u-50)*f*1.22;
      const y=76+f*(224+v*1.26);
      path.quadraticCurveTo(x,y,x+4,y);
    }
    path.closePath();
    return path;
  }
  function petal({c,palette},route,angle){
    const path=petalPath(route);
    c.save();c.rotate(angle);
    c.fillStyle=satin(c,80,344,["#ff00c6","#5200ff99",palette[0],"#fff0b2"]);
    c.fill(path);c.strokeStyle="#fffde8";c.lineWidth=2;c.stroke(path);
    for(let z=0;z<5;z++){
      c.scale(.85,.963);c.strokeStyle=z%2?"#ffb2e7":"#ffffff8e";c.lineWidth=1.6;c.stroke(path);
    }
    c.restore();
  }
  function filament(c,track,i,turn){
    c.save();c.rotate(turn+i*.79);
    for(let j=0;j<3;j++){
      c.rotate(tau/3);
      c.beginPath();
      track.forEach(([x,y],k)=>{
        const a=(x-50)*.025+k/track.length*.92, r=244+y*1.88;
        c.lineTo(r*Math.cos(a),r*Math.sin(a));
      });
      c.lineJoin="round";c.lineWidth=2.5;c.strokeStyle=i%2?"#faff98":"#ffffffb8";c.stroke();
    }
    c.restore();
  }
  function rings({c,random}){
    for(let i=0;i<2;i++){
      c.beginPath();c.ellipse(540,564,457,135,(i?1:-1)*(.28+random()*.19),0,tau);
      c.lineWidth=i?13:6;c.strokeStyle=satin(c,245,620,["#fff",lime,"#ffffd3",lime,"#fff"]);c.stroke();
    }
  }
  // Fragments of every sampled wish, then one emblem for each discovered bottle.
  function charms({c,random,wish,samples,seen,activity},turn){
    const pieces=12+Math.floor(activity*22),ids=samples.length?samples:[wish];
    for(let i=0;i<pieces;i++){
      const a=tau*i/pieces+turn, r=326+random()*144;
      c.save();c.translate(540+Math.cos(a)*r,558+Math.sin(a)*r*.72);c.rotate((random()-.5)*1.78);
      wishSpray.fragment(c,i%3===0?wish:ids[i%ids.length],i,50+random()*80);
      c.restore();
    }
    seen.forEach((id,i)=>{
      const a=(i+.25)*tau/seen.length+turn;
      c.save();c.translate(540+Math.cos(a)*396,557+Math.sin(a)*288);c.rotate(.29*Math.sin(a));
      wishSpray.emblem(c,id,123);c.restore();
    });
  }
  function bottleArt({c,wish}){
    const bottle=wishes.find(w=>w.id===wish);
    const img=bottle.button.querySelector(".potion-art img");
    light(c,540,570,296,"#ffffd3",.94);
    c.save();c.shadowColor="#660082";c.shadowBlur=18;c.shadowOffsetY=13;
    if(img.naturalWidth)c.drawImage(img,bottle.center-66,bottle.top-2,132,184,365,288,350,350*184/132);
    c.restore();
    if(lotus.naturalWidth)c.drawImage(lotus,259,503,562,562*239.91/468.41);
  }
  function stamps({c,random,wish,blessings,activity}){
    const seals=[blessingStamp("BLESSING",0),blessingStamp("× "+blessings,1),blessingStamp(wish.toUpperCase(),2)];
    for(let i=0;i<2+Math.min(2,Math.floor(activity*3));i++){
      c.save();c.translate(i%2?877-random()*64:168+random()*78,i<2?685+random()*66:299+random()*92);
      c.rotate((i%2?1:-1)*(.14+random()*.39));
      const w=i<2?284:209;c.drawImage(seals[i%3],-w/2,-w*.3,w,w*.6);c.restore();
    }
  }
  // The paper half: name plate, samples, the tally, a promise and a barcode.
  function receiptText(pr,pledge){
    const {c,W,wish}=pr;
    chip(c,540,865,578,114,["#fff",lime,"#b4e145","#fff"]);
    label(c,wish.toUpperCase(),540,870,80,ink,500);
    checker(c,953,2);
    c.fillStyle=satin(c,930,25,["#ff1eb1","#fff","#ff00b8"]);c.fillRect(0,930,W,25);
    sampledList(pr);
    tally(pr);
    label(c,pledge?"I’ll "+pledge[0].toLowerCase()+pledge.slice(1)+".":reflections[wish],
      540,1314,39,ink,965,"center",true);
    barcode(pr);
  }
  function sampledList({c,samples,sampleNames}){
    if(samples.length>4){
      label(c,"SAMPLED",540,1039,28,"#a00073");
      for(let i=0;i<2;i++)label(c,samples.slice(i*4,i*4+4).join(" · ").toUpperCase(),540,1080+42*i,37,ink,961);
    }else{
      label(c,"SAMPLED",540,1051,32,"#a00073");
      label(c,sampleNames,540,1102,48,ink,961);
    }
  }
  function tally({c,blessings}){
    c.strokeStyle=ink;c.lineWidth=2.3;c.setLineDash([11,10]);
    for(const y of [1147,1264]){c.beginPath();c.moveTo(57,y);c.lineTo(1023,y);c.stroke();}
    c.setLineDash([]);
    [["Requested",2],["Auto-added",blessings-2],["Produced",blessings]].forEach(([key,value],i)=>{
      const x=196+344*i; label(c,key,x,1180,37,ink,285,"center",true);
      label(c,String(value),x,1233,53,i===2?"#df0089":ink);
    });
  }
  function barcode({c,random,serial}){
    c.fillStyle=ink;
    for(let x=61;x<607;){const w=3+Math.floor(random()*10);c.fillRect(x,1364,w,33);x+=w+3+Math.floor(random()*6);}
    label(c,"WISHIFY / "+serial,1018,1380,33,ink,375,"right");
  }
  return {print,reflections};
})();
