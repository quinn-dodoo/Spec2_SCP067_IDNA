/* Virtual rows keep the DOM bounded; appended batches never reorder visible items. */
window.createSerotoninCatalogue=function({products,getSeed}){
 const grid=document.getElementById('product-grid'),search=document.getElementById('product-search'),empty=document.getElementById('no-results');
 const spacer=document.createElement('div'),windowEl=document.createElement('div');spacer.className='catalogue-spacer';windowEl.className='catalogue-window';grid.append(spacer,windowEl);grid.tabIndex=0;grid.setAttribute('aria-label','Endless product catalogue');
 let items=[],sequence=[],batchOrders=[],batch=0,random,width=0,rowStep=280,raf=0,previousOrder='',cards=new Map();
 const columns=3,top=32,bottom=24,gap=24,byId=new Map(products.map(p=>[p.id,p]));
 // Shuffle only new batches; existing rows keep their positions.
 function appendBatch(first=false){
  let next=items.map(p=>p.id);if(!first&&next.length>1){for(let i=next.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[next[i],next[j]]=[next[j],next[i]];}
   if(next[0]===sequence.at(-1)?.id){const j=1+Math.floor(random()*(next.length-1));[next[0],next[j]]=[next[j],next[0]];}
   if(next.join('|')===previousOrder){[next[next.length-1],next[next.length-2]]=[next[next.length-2],next[next.length-1]];if(next[0]===sequence.at(-1)?.id)next.push(next.shift());}
  }
  previousOrder=next.join('|');batchOrders.push(next.slice());if(batchOrders.length>8)batchOrders.shift();for(const id of next)sequence.push({id,batch});batch++;
 }
 // Sold-out tiles remain visible but cannot be added.
 function makeCard(entry,index){
  const p=byId.get(entry.id),card=document.createElement('article');card.className='product-card'+(p.soldOut?' sold-out':'');card.dataset.product=p.id;card.dataset.index=index;card.dataset.batch=entry.batch;
  if(p.soldOut)card.innerHTML=`<button class="sold-card" disabled aria-label="${p.name} — Sold Out"><img class="sold-tile" src="../../edited-media/assets/Item_Soldout.svg" alt="${p.name} — Sold Out"></button>`;
  else card.innerHTML=`<div class="product-art"><img class="product-image" src="assets/redesign/${p.image}.webp" alt="${p.name}" loading="lazy" decoding="async"></div><span class="discount">SALE ${p.sale}%</span><h2>${p.tagline}</h2><span class="price-tag">${p.price/1000}k</span><button class="round-plus add-item" data-add="${p.id}" aria-label="Add ${p.name} to cart"><span aria-hidden="true"></span></button>`;
  return card;
 }
 function render(){
  raf=0;if(!items.length||!grid.clientWidth)return;
  width=grid.clientWidth;const cardWidth=(width-2*gap)/columns;rowStep=cardWidth+gap;
  // Add the next complete pass while two rows still remain below the viewport.
  while(top+Math.ceil(sequence.length/columns)*rowStep<grid.scrollTop+grid.clientHeight+rowStep*2)appendBatch();
  const first=Math.max(0,Math.floor((grid.scrollTop-top)/rowStep)-2),last=Math.min(Math.ceil(sequence.length/columns),Math.ceil((grid.scrollTop+grid.clientHeight-top)/rowStep)+3);
  spacer.style.height=(top+Math.ceil(sequence.length/columns)*rowStep+bottom)+'px';
  windowEl.style.height=spacer.style.height;
  const keep=new Set();for(let row=first;row<last;row++)for(let col=0;col<columns;col++){const index=row*columns+col,entry=sequence[index];if(!entry)continue;keep.add(index);let card=cards.get(index);if(!card){card=makeCard(entry,index);cards.set(index,card);windowEl.append(card);}card.style.width=cardWidth+'px';card.style.height=cardWidth+'px';card.style.left=(col*(cardWidth+gap))+'px';card.style.top=(top+row*rowStep)+'px';}
  for(const [index,card] of cards)if(!keep.has(index)&&!card.contains(document.activeElement)){card.remove();cards.delete(index);}
 }
 function queue(){if(!raf)raf=requestAnimationFrame(render);}
 // Search starts a fresh sequence; focusing a deal clears the search.
 function reset(){const query=search.value.trim().toLocaleLowerCase();items=products.filter(p=>`${p.name} ${p.tagline}`.toLocaleLowerCase().includes(query));random=makeSerotoninRandom(getSeed()^0x51f2ab);sequence=[];batchOrders=[];batch=0;previousOrder='';cards.clear();windowEl.replaceChildren();grid.scrollTop=0;empty.hidden=items.length>0;spacer.style.height='0px';windowEl.style.height='0px';if(items.length){appendBatch(true);render();}}
 function focus(id){search.value='';reset();const index=sequence.findIndex(p=>p.id===id);if(index<0)return;grid.scrollTop=Math.floor(index/3)*rowStep;render();const card=cards.get(index);card?.classList.add('highlight');card?.querySelector('button')?.focus({preventScroll:true});}
 grid.addEventListener('scroll',queue,{passive:true});grid.addEventListener('focusout',queue);new ResizeObserver(queue).observe(grid);
 return{reset,refresh:render,focus,get state(){return{batchCount:batch,orders:batchOrders.map(a=>a.slice()),renderedCards:cards.size,sequenceLength:sequence.length,filteredCount:items.length,rowStep};}};
};
