/* Project windows stay outside the scaled 1920×1080 artwork for readable, responsive text. */
(() => {
 'use strict';
 const panels=[...document.querySelectorAll('.club-panel')];
 const $=id=>document.getElementById(id);
 function place(panel,x,y){
  const box=panel.getBoundingClientRect(),edge=8;
  panel.style.left=Math.max(edge,Math.min(x,innerWidth-box.width-edge))+'px';
  panel.style.top=Math.max(edge,Math.min(y,innerHeight-box.height-edge))+'px';
 }
 // Mirror the same sound and motion controls shown over the artwork.
 function syncSettings(){
  for(const kind of ['sound','motion']){
   const source=$(kind+'-toggle'),target=$('settings-'+kind);
   target.textContent=source.textContent;target.setAttribute('aria-pressed',source.getAttribute('aria-pressed'));
  }
 }
 function openPanel(name){
  const panel=$(name+'-panel');if(!panel)return;
  panels.forEach(other=>{if(other.open)other.close();});
  syncSettings();panel.showModal();
  const rect=panel.getBoundingClientRect();if(name==='settings'){const anchor=[...document.querySelectorAll('[data-panel="settings"]')].find(e=>e.getBoundingClientRect().width>0).getBoundingClientRect();place(panel,anchor.right-rect.width,anchor.bottom+12);}else place(panel,(innerWidth-rect.width)/2,(innerHeight-rect.height)/2);
  panel.querySelector('.panel-close').focus({preventScroll:true});
 }
 document.querySelectorAll('[data-panel]').forEach(button=>button.addEventListener('click',()=>openPanel(button.dataset.panel)));
 $('search-toggle').addEventListener('click',()=>{
  $('product-search').dispatchEvent(new Event('input',{bubbles:true}));$('product-search').focus({preventScroll:true});
 });
 for(const kind of ['sound','motion']){
  $('settings-'+kind).onclick=()=>{$(kind+'-toggle').click();syncSettings();};
  new MutationObserver(syncSettings).observe($(kind+'-toggle'),{attributes:true,attributeFilter:['aria-pressed'],childList:true});
 }
 for(const id of ['menu-street','menu-reset','menu-new'])$(id).addEventListener('click',()=>{if($('settings-panel').open)$('settings-panel').close();});
 // Dragging and arrow keys keep each open panel inside the viewport.
 for(const panel of panels){
  const bar=panel.querySelector('.panel-titlebar');let drag=null;
  panel.querySelector('.panel-close').onclick=()=>panel.close();
  panel.addEventListener('click',e=>{
   const r=panel.getBoundingClientRect();
   if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close();
  });
  bar.addEventListener('pointerdown',e=>{
   if(e.target.closest('button')||e.button!==0)return;
   const r=panel.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};
   bar.setPointerCapture(e.pointerId);bar.classList.add('dragging');e.preventDefault();
  });
  bar.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)place(panel,e.clientX-drag.x,e.clientY-drag.y);});
  const release=()=>{drag=null;bar.classList.remove('dragging');};
  bar.addEventListener('pointerup',release);bar.addEventListener('pointercancel',release);bar.addEventListener('lostpointercapture',release);
  bar.addEventListener('keydown',e=>{
   if(e.target!==bar||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
   e.preventDefault();const r=panel.getBoundingClientRect(),step=e.shiftKey?48:16;
   place(panel,r.left+(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0),r.top+(e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0));
  });
  panel.addEventListener('close',release);
 }
 window.addEventListener('resize',()=>panels.filter(p=>p.open).forEach(p=>{const r=p.getBoundingClientRect();place(p,r.left,r.top);}));
 new MutationObserver(()=>panels.forEach(p=>{if(p.open)p.close();})).observe(document.body,{attributes:true,attributeFilter:['data-view']});
})();
