/* Adapted from the student's TASTE objects.js and typography.js: alpha-masked
   luminance halftone, tracking marks, and stepped outline typography. */
window.SerotoninPrint=(()=>{
 const cache=new WeakMap(),slugs=['JUST ONE MORE','A NEW YOU?','WANT / NEED','BUY THE FEELING','YOUR NEXT ERA','ALMOST YOURS'];
 function halftone(image){
  if(cache.has(image))return cache.get(image);
  const out=document.createElement('canvas'),scale=360/Math.max(image.width,image.height);out.width=Math.round(image.width*scale);out.height=Math.round(image.height*scale);
  const c=out.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0,out.width,out.height);const pixels=c.getImageData(0,0,out.width,out.height).data;
  c.globalCompositeOperation='source-in';c.fillStyle='#b4ef00';c.fillRect(0,0,out.width,out.height);c.globalCompositeOperation='source-over';c.fillStyle='#6500be';
  for(let y=2;y<out.height;y+=4)for(let x=2;x<out.width;x+=4){const i=(y*out.width+x)*4;if(pixels[i+3]<15)continue;const lum=(pixels[i]*.2126+pixels[i+1]*.7152+pixels[i+2]*.0722)/255;c.beginPath();c.arc(x,y,2.45*Math.sqrt(1-lum),0,Math.PI*2);c.fill();}
  c.globalCompositeOperation='destination-in';c.drawImage(image,0,0,out.width,out.height);c.globalCompositeOperation='source-over';cache.set(image,out);return out;
 }
 // Seed each purchase stamp so its artwork stays repeatable.
 function hash(text,seed=1){for(const char of text)seed=Math.imul(seed^char.charCodeAt(0),16777619)>>>0;return seed||1;}
 function stamp(product,index,seed,time){const key=hash(product.id+':'+index,seed),r=makeSerotoninRandom(key);return Object.freeze({index,id:product.id,name:product.name,image:product.image,price:product.price,slogan:slugs[Math.floor(r()*slugs.length)],key,time});}
 // Drawing helpers retained for the original TASTE composition.
 function tracker(c,x,y,tx,ty,label){c.save();c.strokeStyle='#7500ff';c.fillStyle='#7500ff';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();c.strokeRect(tx-12,ty-12,24,24);c.beginPath();c.moveTo(tx-12,ty-12);c.lineTo(tx+12,ty+12);c.moveTo(tx+12,ty-12);c.lineTo(tx-12,ty+12);c.stroke();c.font='14px Britti';c.fillText(label,tx+17,ty-12);c.restore();}
 function headline(c,text,x,y,width,height,mode=0){c.save();c.translate(x,y);c.font='100px Commonsans';c.textBaseline='top';const w=c.measureText(text).width;c.scale(width/w,height/100);c.lineJoin='round';if(mode%2){c.lineWidth=3;c.strokeStyle='#7500ff';c.strokeText(text,0,0);c.translate(-3,-3);c.fillStyle='#b4ef00';c.fillText(text,0,0);}else{c.lineWidth=1.3;c.strokeStyle='#7500ff';c.strokeText(text,0,0);}c.restore();}
 function plan(ledger,seed){const r=makeSerotoninRandom(hash(ledger.map(s=>s.key).join('/'),seed)),slots=Array.from({length:ledger.length},(_,i)=>i);for(let i=slots.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]];}
  const cols=5,rows=Math.max(1,Math.ceil(ledger.length/cols)),cellH=Math.min(210,630/rows);
  return ledger.map((s,i)=>{const slot=slots[i];return{...s,x:112+(slot%cols)*207+(r()-.5)*20,y:200+Math.floor(slot/cols)*cellH+(r()-.5)*15,w:142+r()*28,h:cellH-56,angle:(r()-.5)*.16,ink:r()<.55};});
 }
 return{halftone,hash,stamp,tracker,headline,plan};
})();
