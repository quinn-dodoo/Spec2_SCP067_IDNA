// WISHIFY by Tran Thanh Tam. Written with AI assistance (Claude) for code, mathematics and physics;
// all AI output was reviewed and edited by Tran Thanh Tam.
"use strict";

// The factory and the printed portrait use the same stamp plates.
function blessingStamp(label,i) {
  const tau=Math.PI*2;
  const c=document.createElement("canvas");c.width=480;c.height=288;
  const p=c.getContext("2d");p.translate(240,144);
  p.fillStyle=["#ff009c","#c9ff09","#4f00ed"][i];
  p.strokeStyle=i===1?"#4800dd":"#fff8dd";
  function oval(rx,ry,width,fill=false){
    p.beginPath();p.ellipse(0,0,rx,ry,0,0,tau);p.lineWidth=width;
    if(fill)p.fill();p.stroke();
  }
  oval(224,129,6,true);oval(211,117,3);p.setLineDash([5,9]);oval(202,108,3);p.setLineDash([]);
  p.fillStyle=p.strokeStyle;p.textAlign="center";p.textBaseline="middle";
  p.font="30px Commonsans";p.fillText("W I S H I F Y",0,-66);
  p.font="72px Commonsans";p.fillText(label,0,2,369);
  p.font="29px Commonsans";p.fillText("★  APPROVED  ★",0,70);
  return c;
}

// Cache the four 650-unit alpha masks of the seated character once per visit.
function createFactory(ctx, image, wish, reduced) {
  const tau=Math.PI*2;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const left="M62 552L57 325H242L260 280H317L316 350L293 383Q279 488 241 526L171 508L124 522L89 553Z";
  const right="M381 278H428L438 309H633V559L566 532L534 505L465 515L428 526L390 404L372 356Z";
  const face="M144 0H512V298H425L434 239L367 256H306L246 235L240 295H143Z";
  function cut(path) {
    const part=document.createElement("canvas");part.width=part.height=975;
    const p=part.getContext("2d");p.scale(1.5,1.5);p.clip(new Path2D(path),"evenodd");
    p.drawImage(image,0,0,650,650);return part;
  }
  const sleeves=[cut(left),cut(right)], core=cut("M0 0H650V650H0Z"+left+right);
  const head=cut(face);
  const labels=["BLESSING","2× BONUS",wish.toUpperCase()];
  const seals=labels.map(blessingStamp);
  let level=0,lastSeal=-2;
  const prints=[];
  function draw(t,order,age,cursor,glitch) {
    const quiet=reduced.matches, time=quiet?0:t;
    const step=quiet?1:smooth(age/.56);
    const intensity=n=>order>n?1:order===n?step:0;
    const longer=intensity(2), fan=intensity(3), faces=intensity(4), orbit=intensity(5);
    const jitter=quiet?0:glitch;
    const x=602+(cursor.x-602)*.045,y=295+Math.sin(time*1.73)*5;
    const pulse=quiet?0:Math.max(0,Math.sin(age*8.3)*Math.exp(-3.3*age));
    if(level!==order){
      level=order;
      if(order>=6)lastSeal=-2;
    }
    if(orbit>0) {
      ctx.save();ctx.translate(x,y);
      for(let j=0;j<9;j++) {
        ctx.save();ctx.rotate(.13*j+Math.sin(time+j)*.54);
        const rx=(363+j*32)*orbit,ry=(68+j*18)*orbit;
        ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,tau);
        ctx.lineWidth=j%3===0?8:1.7;ctx.strokeStyle=["#ecff6b","#fff","#ff68d4"][j%3];ctx.stroke();
        for(let k=0;k<4;k++) {
          const a=time*(j%2?1:-1)*.96+k*1.57+j;
          ctx.save();ctx.translate(rx*Math.cos(a),ry*Math.sin(a));
          wishSpray.fragment(ctx,wish,j+k,orbit*(44+36*Math.cos(a)**2));ctx.restore();
        }
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.save();ctx.translate(x,y);ctx.scale(.727+ .088*pulse,.727+.088*pulse);
    ctx.translate(-333,-312);
    for(let j=4;j>=0;j--) {
      const show=j?fan:1;
      if(!show)continue;
      for(let side=0;side<2;side++){
        const sign=side?-1:1, ax=side?399:289;
        ctx.save();ctx.translate(ax,313);
        const a=(.31*longer+.409*j*fan+.09*Math.sin(time*2.9+j*1.2+side)+.24*orbit*Math.cos(time*1.8+j))*sign;
        ctx.rotate(a);ctx.scale((1+.69*longer+.16*orbit)*show,(1+.28*longer)*show);
        ctx.drawImage(sleeves[side],-ax,-313,650,650);
        ctx.restore();
      }
    }
    // A second pair of heads grows from the collar, then spreads in an arc.
    if(faces)for(let k=orbit?3:1;k>=1;k--) {
      for(const sign of [-1,1]) {
        const f=faces*(k===1?1:orbit);
        const u=k*.57+time*.65;
        ctx.save();
        ctx.translate(333+sign*(k*196+68+39*Math.cos(u))*f,260+(k-2)*93+Math.sin(time*2+k)*52);
        ctx.rotate(sign*(.14*k+Math.sin(time*1.8+k)*.19));
        const zoom=f*(1.22-.125*k+.11*Math.sin(u*3));
        ctx.scale(zoom,zoom);ctx.drawImage(head,-333,-159,650,650);ctx.restore();
      }
    }
    ctx.drawImage(core,0,0,650,650);
    if(jitter>0) {
      // Only displace individual scanlines through the eyes and hair.
      const tick=Math.floor(t*22);
      for(let j=0;j<15;j++) {
        const sy=(j*43+tick*9)%244;
        const offset=Math.sin(tick*4+j*3.46)*jitter*(88+j*12);
        ctx.drawImage(head,195,sy*1.5,598,18,130+offset,sy,399,14);
      }
    }
    ctx.restore();
    if(order<6)return;
    if(t-lastSeal>(quiet?1.4:order>=7 ? .13 : .34)) {
      lastSeal=t;
      const i=prints.length?prints.at(-1).i+1:0;
      const sign=i%2?1:-1;
      prints.push({x:x+sign*(182+Math.random()*344),y:93+Math.random()*390,
        rot:(Math.random()-.5)*1.46,size:147+Math.random()*119,i,born:t});
      if(prints.length>(quiet?3:order>6?24:10))prints.shift();
    }
    for(const mark of prints) {
      const dt=t-mark.born;
      ctx.save();ctx.translate(mark.x,mark.y);ctx.rotate(mark.rot);
      ctx.globalAlpha=quiet?1:Math.max(.38,1-dt*.31);
      const w=mark.size*(quiet?1:1+.86*(1-smooth(dt/.16)));
      ctx.drawImage(seals[mark.i%3],-w/2,-w*.30,w,w*.60);ctx.restore();
    }
  }
  return {draw};
}
