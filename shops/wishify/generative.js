"use strict";

// A fresh set of paths, image samples and connections per visit. The seven
// shapes share one coordinate system and the original WISHIFY collage atlas.
function createRitualArt(ctx, id, art, reduced) {
  const tau = Math.PI * 2;
  const rand = (a,b) => a + Math.random() * (b-a);
  const { colors } = wishEffects.theme(id);
  const palette = [colors[0],colors[1],"#fffbc6","#ff35c2","#c7ff15"];
  const phase = rand(0,tau), drift = rand(.73,1.34), direction = Math.random()<.5 ? -1 : 1;
  const lobes = Math.floor(rand(4,9)), lean = rand(-.22,.22);
  const orbiters = Array.from({length:92},(_,i)=>({
    offset:rand(-.022,.022), phase:rand(0,tau), radius:rand(.72,1.23), zoom:rand(.61,1.51),
    color:palette[Math.floor(rand(0,palette.length))], tile:Math.floor(rand(0,24)), i
  }));

  // False-colour swatches and connecting threads, as in SPEC1_A1's FrameArt.
  const ramps = [[37,24,100],[163,40,251],[255,42,137],[255,102,39],[246,255,32],[74,255,145]];
  const lut = Array.from({length:256},(_,i)=>{
    const u=i/255*4.999, k=Math.floor(u);
    return ramps[k].map((c,j)=>Math.round(c+(ramps[k+1][j]-c)*(u-k)));
  });
  function falseColour(pen,width,height) {
    const image=pen.getImageData(0,0,width,height), bytes=image.data;
    for(let i=0;i<bytes.length;i+=4) {
      const rgb=lut[Math.floor((bytes[i]*3+bytes[i+1]*6+bytes[i+2])/10)];
      bytes[i]=rgb[0];bytes[i+1]=rgb[1];bytes[i+2]=rgb[2];
    }
    pen.putImageData(image,0,0);
  }
  function surface(size) {
    const el=document.createElement("canvas");
    el.width=el.height=size;
    return el.getContext("2d",{willReadFrequently:true});
  }
  const patches = ["character","mixed1","mixed2","mixed3","mixed4"].map(key=>{
    const swatch=surface(180);
    swatch.fillStyle=colors[2];swatch.fillRect(0,0,180,180);
    swatch.drawImage(art[key],0,0,180,180);
    falseColour(swatch,180,180);
    return swatch.canvas;
  });
  const feed=surface(80);
  let hasFeed=false;
  function camera(mask) {
    if(!mask) {
      feed.clearRect(0,0,80,80);hasFeed=false;
      return;
    }
    feed.setTransform(-1,0,0,1,80,0);
    feed.drawImage(mask,0,0,80,45);
    falseColour(feed,80,45);
    hasFeed=true;
  }

  // LOVE traces a heart, BODY winds two strands, BELONG makes linked groups.
  // The same parametric paths also carry the photographic fragments.
  function path(a, time, layer) {
    const k=layer%2 ? -1 : 1;
    const b=a+time*.17*k+phase, s=Math.sin(a), c=Math.cos(a);
    const p=time*.8+phase;
    switch(id) {
      case "beauty": {
        const radius=.84+.21*Math.cos(lobes*b+p+layer*.54);
        return [radius*c,radius*s];
      }
      case "love": return [s*s*s*(1+.075*Math.cos(p+layer)), -(13*c-5*Math.cos(a*2)-2*Math.cos(a*3)-Math.cos(a*4))/17 + .07*Math.cos(b*3)];
      case "body": return [Math.cos(a+time*.28), .69*Math.sin(3*a+p+layer*.67)+.23*Math.cos(b*7)];
      case "happy": {
        const f=lobes+1;
        return [.81*c+.24*Math.cos(a*f+p),.81*s+.24*Math.sin(a*f+p)];
      }
      case "belong": return [.72*c+.31*Math.cos(lobes*a+p+layer),.72*s+.31*Math.sin(lobes*a+p+layer)];
      case "fame": {
        const r=.62+.52*Math.pow(Math.abs(Math.sin(b*(lobes+2))),5);
        return [r*c,r*s];
      }
      case "peace": return [c*(1+.09*Math.cos(p)),.78*Math.sin(2*a+p*.28)+.16*Math.sin(5*b+layer*.52)];
    }
  }
  const nodes=Array.from({length:26},(_,i)=>({
    a:(i+rand(-.24,.24))*tau/26, offset:rand(.67,1.25), u:rand(26,117),v:rand(26,117),
    speed:rand(.6,1.26), size:rand(33,67),phase:rand(0,tau),x:602,y:328,
    patch:patches[Math.floor(rand(0,patches.length))]
  }));
  function network(t,power,cursor,hands,blobs) {
    const time=t*direction*drift, tick=Math.floor(t*10);
    const seen=blobs.filter(p=>p.life>.52).slice(-3);
    const targets=[...hands.map(h=>({x:h.x*1204/1404,y:h.y*676/790})),...seen];
    if(!targets.length)targets.push(cursor);
    ctx.save();
    // A threaded web passes through the whole sky, behind the solid pillars.
    for(const [i,n] of nodes.entries()) {
      const a=n.a+time*.12+n.speed*.26*Math.sin(t*.66+n.phase);
      const [u,v]=path(a,time,i);
      const x=602+Math.cos(a)*488*n.offset+u*132, y=324+Math.sin(a)*279*n.offset+v*83;
      const target=targets[i%targets.length], attraction=i<5 ? .93 : .16;
      n.x=x*(1-attraction)+(target.x+Math.sin(a*5+t)*94)*attraction;
      n.y=y*(1-attraction)+(target.y+Math.cos(a*6+t)*84)*attraction;
      n.x=Math.min(1187,Math.max(17,n.x)); n.y=Math.min(598,Math.max(65,n.y));
      if(i>=5&&i<14) n.x=n.x<602 ? 64+n.x*.30 : 1140-(1204-n.x)*.30;
    }
    const used=new Set();
    for(const [i,n] of nodes.entries()) {
      const near=nodes.map((p,j)=>({j,d:(p.x-n.x)**2+(p.y-n.y)**2})).filter(o=>o.j!==i).sort((a,b)=>a.d-b.d);
      const links=near.slice(0,3+(i%2));
      if(i%2===0)links.push(near[10+((Math.floor(t*1.8)+i)%8)]);
      for(const {j} of links) {
        const pair=Math.min(i,j)*nodes.length+Math.max(i,j);
        if(used.has(pair)) continue;
        used.add(pair);
        const dest=nodes[j], flicker=Math.sin(t*4.6+i*j);
        ctx.lineWidth=(i%3===0?1.55:1.06)+power;
        ctx.strokeStyle=(i+j)%7===0?"#2fffff":"#fffce9";
        ctx.globalAlpha=.62+.19*flicker;
        ctx.setLineDash((pair%4===0)?[4,6]:[]);
        ctx.lineDashOffset=-t*26;
        ctx.beginPath();ctx.moveTo(n.x,n.y);ctx.lineTo(dest.x,dest.y);ctx.stroke();
      }
    }
    ctx.setLineDash([]);
    for(const [i,n] of nodes.entries()){
      const x=n.x, y=n.y, size=n.size*(.87+.12*Math.sin(t*3+n.phase)+power*.4);
      ctx.globalAlpha=.97;
      if(i%4!==3){
        ctx.save();ctx.translate(x-size/2,y-size/2);
        const live=hasFeed && i<5;
        const side=live?13:39;
        const sx=live ? Math.min(67,Math.max(0,x*80/1204-6)) : n.u+8*Math.sin(t+n.phase);
        const sy=live ? Math.min(32,Math.max(0,y*45/676-6)) : n.v+10*Math.cos(t+n.phase);
        const bands=(tick+i)%8===0?3:1;
        ctx.imageSmoothingEnabled=false;
        for(let j=0;j<bands;j++) {
          ctx.drawImage(live?feed.canvas:n.patch,sx,sy+j*side/bands,side,side/bands,
            bands===1?0:4*Math.sin(tick+j*3),j*size/bands,size,size/bands+.4);
        }
        ctx.lineWidth=1.3;
        for(const [shift,color] of [[-2,"#00ffff"],[2,"#ff158c"],[0,"#fffbe3"]]) {
          ctx.strokeStyle=color;ctx.strokeRect(shift,0,size,size);
        }
        ctx.restore();
      }
      ctx.fillStyle="#fffde9";ctx.fillRect(x-1.7,y-1.7,3.4,3.4);
      if(i%4===3){ctx.fillStyle="#beff00";ctx.fillRect(x-7,y-2,14,4);ctx.fillRect(x-2,y-7,4,14);}
    }
    ctx.restore();
  }

  function weave(t,power,cursor) {
    const time=direction*t*drift;
    ctx.save();ctx.translate(602+(cursor.x-602)*.09,321+(cursor.y-320)*.09);
    ctx.rotate(lean*.5+Math.sin(time*.4)*.08);
    for(let i=0;i<6;i++) {
      ctx.beginPath();
      const size=.87+i*.045+.04*Math.sin(time+i*.45);
      for(let j=0;j<=196;j++) {
        const a=tau*j/196;
        const [x,y]=path(a,time+i*.08,i);
        ctx.lineTo(x*557*size,y*285*size);
      }
      ctx.globalAlpha=.4+.085*Math.cos(time+i)+power*.22;
      ctx.lineWidth=i%3===0 ? 2.4 : 1;
      ctx.strokeStyle=palette[i%5];ctx.stroke();
    }
    for(const p of orbiters.slice(0,30)){
      const [x,y]=path(p.i*tau/30+time*.36,p.phase*.23+time,p.i%5);
      const px=x*580,py=y*287;
      ctx.save();ctx.translate(px,py);ctx.rotate(Math.sin(time+p.phase)*.45);
      ctx.globalAlpha=.87;
      if(p.i%3===0)wishSpray.fragment(ctx,id,p.tile,(42+power*51)*p.zoom);
      else {ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(0,0,1+p.zoom*2,0,tau);ctx.fill();}
      ctx.restore();
    }
    ctx.restore();
  }
  function surge(t, elapsed, strength) {
    if(reduced.matches)return;
    const time=t*direction*drift, reach=Math.min(1,elapsed*.88);
    const compress=Math.max(.06,Math.min(1,(3.97-elapsed)*1.22)), burst=Math.max(0,elapsed-3.94);
    ctx.save();
    ctx.translate(598,334);
    ctx.rotate(lean+time*.24);
    ctx.globalAlpha=Math.min(.95,reach)*Math.min(1,Math.max(0,(5.31-elapsed)*1.5));
    for (const p of orbiters) {
      const a=tau*(p.i/92+p.offset)+time*(.54+.51*reach+p.radius*.35)*direction;
      const [u,v]=path(a,time*2,p.i%4);
      const scale=p.radius*((1.25-.42*reach)*compress+burst*burst*2.1);
      const x=scale*(u*610+Math.cos(p.phase+t*5)*45),y=scale*(v*399+Math.sin(p.phase+t*5)*45);
      const zoom=(.58+.54*Math.sin(t*3+p.phase))*strength;
      ctx.save();ctx.translate(x,y);ctx.rotate(a*.63+p.phase);
      const size=(16+zoom*58+burst*65)*p.zoom;
      if(p.i%3) {
        const stripe=ctx.createLinearGradient(0,-size*2,0,size*.2);
        stripe.addColorStop(0,p.color+"00");stripe.addColorStop(1,p.color);
        ctx.fillStyle=stripe;ctx.fillRect(-1,-size*2,2+zoom*4,size*2);
        ctx.fillStyle="#fff";ctx.fillRect(-size*.085,-size*.085,size*.17,size*.17);
      } else {
        wishSpray.fragment(ctx,id,p.tile,size);
      }
      ctx.restore();
    }
    ctx.restore();
  }
  return {weave,network,surge,camera,phase,drift,direction,lobes};
}


// New offers are a consequence of movement and attempts to close old ones.
// Clock time alone only produces the opening burst. The rest waits for input.
function notificationRush(wish, reduced) {
  const wall=document.querySelector(".notification-rush");
  const name=wish.toUpperCase();
  const hook={
    beauty:"One more touch-up?", love:"Still waiting for a reply?", body:"A new shape, again?",
    happy:"Feeling it fade?", belong:"Everyone else got one.", fame:"Keep them watching!", peace:"Buy another quiet minute."
  }[wish];
  const offers=["2× "+name+" unlocked!",hook,"You deserve more!","Refill added","Just one more…","FREE UPGRADE","Again?","Another "+name+"?"];
  const costs=["More packaging.","More energy.","More water.","Another delivery.","Another wrapper.","More waste.","Who pays for free?"];
  let count=0, closed=0, lastSound=-1, lastPop=-1, travel=0, seed=0, clock=0;
  let lastX, lastY, lastInput=-10, impact=-10, speed=0;
  const queue=[];
  let spotlight, firstFrame;
  const target={x:598,y:324,force:0,burst:0,count:0,shock:0,dx:0,dy:0};
  const limit=(value,lo,hi)=>Math.min(hi,Math.max(lo,value));
  wall.hidden=false;
  // Sample the travelled path, not the frame rate. A quick sweep leaves a
  // cascade in its wake, even when the camera delivered only two positions.
  function move(x,y,hit=false) {
    const dx=x-(lastX??x),dy=y-(lastY??y),distance=Math.hypot(dx,dy);
    if(!hit && distance<8 && lastX!==undefined)return;
    const now=performance.now()/1000;
    const dt=now-lastInput;
    target.x=x;target.y=limit(y,47,675);
    target.dx=dx/(distance||1);target.dy=dy/(distance||1);
    lastInput=now;
    target.burst++;
    if(hit) {
      closed++;impact=clock;
      queue.length=0;travel=0;
      // Three distinct destinations, all launched from the close button.
      const angle=closed*2.4;
      for(let j=0;j<3;j++) {
        const a=angle+j*Math.PI*2/3;
        pop(clock,{x:x+243*Math.cos(a),y:y+145*Math.sin(a),fromX:x,fromY:y,split:j});
      }
      if(!reduced.matches){wishEffects.cue("pop");wishEffects.sound(wish,"multiply");}
    } else {
      speed=limit(distance/(Math.max(.02,dt)*1360),0,1);
      const spacing=reduced.matches?170:151-56*speed;
      const travelled=Math.min(distance,360);
      for(let d=spacing-travel;d<=travelled&&travelled>0;d+=spacing) {
        const u=limit(d/travelled,0,1);
        queue.push({x:lastX+dx*u,y:lastY+dy*u});
      }
      if(queue.length>6)queue.splice(0,queue.length-6);
      travel=(travel+travelled)%spacing;
    }
    lastX=x;lastY=y;
  }

  function pop(seconds,point) {
    spotlight?.classList.remove("spotlight");spotlight=null;
    const i=count++, split=point?.split!==undefined;
    const cost=i>=10 && (i%4!==0 || i>24);
    const loud=!reduced.matches && (split?point.split===2:i===0||i%9===8);
    const box=document.createElement("button");
    box.type="button";
    box.className="shop-alert"+(cost?" cost":"")+(loud?" dominant":"")+(split?" split":"");
    const intro=[[21,72],[83,22],[17,26],[82,74]];
    const row=Math.floor(i/2)%3,col=i%2;
    let [x,y]=intro[i]??[17+col*66+(Math.random()-.5)*8,19+row*31+(Math.random()-.5)*15];
    if(point && (split || i%3!==0)) {
      const side=i%2?1:-1;
      x=point.x*100/1204+(split?0:side*5-target.dx*7);
      y=(point.y-43)*100/633+(split?0:side*14-target.dy*9);
    }
    if(!split&&x>29&&x<71)x=x<50?24:76;
    const pad=loud?19:13;
    x=limit(x,pad,100-pad);y=limit(y,loud?23:16,loud?77:84);
    box.style.left=x+"%";box.style.top=y+"%";
    const tilt=reduced.matches?0:(Math.random()-.5)*(loud?11:20);
    box.style.setProperty("--angle",tilt+"deg");
    const originX=point?.fromX??target.x,originY=point?.fromY??target.y;
    box.style.setProperty("--ox",limit(originX/12.04-x,-43,43)+"cqw");
    box.style.setProperty("--oy",limit((originY-43)/12.04-y*.526,-25,25)+"cqw");
    box.style.setProperty("--stack",x>50?"-.56cqw":".56cqw");
    const heading=document.createElement("span"),close=document.createElement("b");
    heading.textContent=cost?"WISHIFY · REAL COST":"WISHIFY · OFFER";
    close.textContent="×";heading.append(close);
    const body=document.createElement("strong");
    body.textContent=cost?(loud?"FREE FOR WHOM?":costs[(i-10)%costs.length]):offers[i%offers.length];
    box.setAttribute("aria-label","Close offer · "+body.textContent);
    box.addEventListener("click",event=>{
      const r=box.getBoundingClientRect(),bounds=wall.parentElement.getBoundingClientRect();
      const x=event.detail?event.clientX:r.x+r.width/2, y=event.detail?event.clientY:r.y+r.height/2;
      box.remove();
      move((x-bounds.x)*1204/bounds.width,(y-bounds.y)*676/bounds.height,true);
      if(!event.detail)wall.lastElementChild?.focus({preventScroll:true});
    });
    box.append(heading,body);wall.append(box);
    box.dataset.born=seconds;
    const capacity=reduced.matches?5:11;
    if(wall.childElementCount>capacity)wall.firstElementChild.remove();
    if(!split && seconds-lastSound>.095 && !reduced.matches) {
      wishEffects.sound(wish,"notify");lastSound=seconds;
    }
    target.count=count;
    target.burst++;
    lastPop=seconds;
  }

  return {
    move,
    draw(seconds) {
      clock=seconds;
      firstFrame??=seconds;
      const first=reduced.matches?2:4;
      if(seed<first && seconds-firstFrame>=1.05+seed*.24){pop(seconds);seed++;}
      else if(queue.length && seconds-lastPop>(reduced.matches ? .095:.042))pop(seconds,queue.shift());
      const since=performance.now()/1000-lastInput;
      target.shock=Math.max(0,1-(seconds-impact)/.58);
      target.force=Math.max(0,(1-since*2.7)*(1+.26*speed),1-(seconds-lastPop)*3.6,target.shock);
      if(count>8 && since>.9 && !queue.length && !target.force) {
        if(!spotlight&&!reduced.matches) {
          spotlight=Array.from(wall.querySelectorAll(".dominant.cost")).at(-1);
          spotlight?.classList.add("spotlight");
        }
      }
      // Keep the artwork visible between bursts. Stamps and the figure
      // continue running, but old windows can leave the stage.
      for(const offer of Array.from(wall.children)){
        if(offer.matches(":focus-visible, :hover")){offer.dataset.born=seconds;offer.classList.remove("spent");continue;}
        const age=seconds-Number(offer.dataset.born);
        if(age>4.9)offer.remove();
        else if(age>4.2)offer.classList.add("spent");
      }
      const strength=reduced.matches?0:target.force*(4+Math.min(5,count*.21))+target.shock*11;
      const shift=Math.sin(Math.floor(seconds*24)*4)*strength;
      wall.style.transform="translate("+shift+"px,"+Math.round(Math.cos(seconds*29)*shift*.58)+"px)";
      return target;
    },
    clear(){
      wall.replaceChildren();wall.style.transform="";wall.hidden=true;
      return {count,closed};
    }
  };
}
