/* AI-assisted browser regression: original background geometry, confirmed purchase
   data, reward decay, one-mode sessions, all palette families and lifecycle. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const ROOT=process.env.A2_ROOT||path.resolve(__dirname,'../../..');
const OUTPUT=process.env.OUTPUT_DIR||'/tmp/serotonin-restore/verified';fs.mkdirSync(OUTPUT,{recursive:true});
const original=fs.readFileSync(process.env.TASTE_BACKGROUND_SOURCE||path.join(__dirname,'fixtures/taste-backgrounds.original.js'),'utf8');
const base=pathToFileURL(path.join(ROOT,'shops/serotonin/index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});
 const errors=[],failed=[],checks=[],samples={};
 const newPage=async()=>{const p=await browser.newPage({viewport:{width:1920,height:1080},offline:true});p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>failed.push(r.url()));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.setDefaultTimeout(20000);return p;};
 const state=p=>p.evaluate(()=>Serotonin.getState());
 const enter=async(p,url)=>{if(url)await p.goto(url);await p.evaluate(()=>Serotonin.enter({reducedMotion:true}));await p.click('#watch-live');await p.waitForFunction(()=>Serotonin.getState().ready);await p.click('#motion-toggle');};
 const add=async(p,ids)=>p.evaluate(ids=>{const b=document.querySelector('#live-deals [data-add]');for(const id of ids){b.dataset.add=id;b.click()}},ids);
 const checkout=async p=>{await p.click('#cart-toggle');await p.click('#checkout');await p.click('#confirm-checkout');};
 const continueWatching=p=>p.click('#checkout-actions button');
 try {
  const p=await newPage();await enter(p,base+'?background=receipts&seed=12345&palette=yellow');
  assert.equal((await state(p)).satisfaction.value,18);
  await p.fill('#chat-input','Still just looking');await p.press('#chat-input','Enter');assert.equal((await state(p)).chat.at(-1).text,'Still just looking');
  await p.screenshot({path:path.join(OUTPUT,'Live-meter.png')});
  // First order: one item removed, a quantity decreased, plus a sold-out attempt.
  await add(p,['fish','fish','fish','shoes','coat','bra','star']);assert.equal((await state(p)).cartCount,6);assert.equal((await state(p)).purchasedCount,0);assert.equal((await state(p)).satisfaction.value,18);
  await p.click('#shop-tab');const canvas=await p.locator('#shop-stage-slot canvas').elementHandle();assert.ok(canvas);await p.locator('[data-voucher="half"]').click();await p.click('#cart-toggle');
  await p.locator('[data-remove="bra"]').click();await p.locator('[data-decrease="fish"]').click();await p.click('#checkout');await p.click('#confirm-checkout');
  let s=await state(p);assert.equal(s.purchasedCount,4);assert.equal(s.orders[0].total,623000);assert.equal(s.purchaseHistory.length,3);assert.equal(s.purchaseHistory[0].quantity,2);assert.ok(!s.purchaseHistory.some(l=>['bra','star'].includes(l.id)));assert.equal(s.cartCount,0);assert.ok(s.satisfaction.value>65);const firstLevel=s.satisfaction.value,firstHold=s.satisfaction.holdUntil-s.satisfaction.elapsed;
  const snapshots=JSON.stringify(s.purchaseHistory);await continueWatching(p);await p.click('#back-full-live');
  assert.equal(await canvas.evaluate(e=>e===document.querySelector('#live-stage-slot canvas')),true);
  await p.waitForTimeout(5000);s=await state(p);assert.ok(s.satisfaction.value<firstLevel-15);assert.equal(s.satisfaction.label,'HAPPINESS FADING…');
  await p.screenshot({path:path.join(OUTPUT,'Meter-fading.png')});
  await add(p,['bra','bra','sandals']);await checkout(p);s=await state(p);assert.equal(s.purchasedCount,7);assert.ok(s.satisfaction.value>firstLevel);assert.ok(s.satisfaction.holdUntil-s.satisfaction.elapsed<firstHold);assert.equal(JSON.stringify(s.purchaseHistory.slice(0,3)),snapshots);
  await p.screenshot({path:path.join(OUTPUT,'Purchase-spike.png')});await continueWatching(p);
  // Third confirmed order crosses the configured 15 purchased-unit threshold.
  await add(p,['camera','glasses','satin-cami','bangle','pink-candle','black-bag','gingham-pouch','nail-stickers']);assert.equal((await state(p)).phase,'active');assert.equal((await state(p)).purchasedCount,7);
  await checkout(p);s=await state(p);assert.equal(s.purchasedCount,15);assert.equal(s.orders.length,3);assert.equal(s.purchaseHistory.length,13);assert.ok(s.breakdownPending);assert.ok((await p.locator('#cart-content').innerText()).includes('CHỐT ĐƠN!'));
  await p.waitForFunction(()=>document.querySelector('#failure-overlay').classList.contains('blackout'));await p.screenshot({path:path.join(OUTPUT,'Blackout.png')});
  await p.waitForFunction(()=>Serotonin.getState().endingStage==='receipt');await p.waitForTimeout(1000);
  const initial=await state(p);assert.equal(initial.receiptArtwork.background,'receipts');assert.equal(initial.receiptArtwork.backgroundSeed,12345);assert.equal(initial.receiptArtwork.backgroundInstances,1);assert.equal(initial.receiptArtwork.units,15);
  assert.deepEqual(initial.receiptArtwork.lines,initial.purchaseHistory);assert.equal(initial.receiptArtwork.total,initial.orders.reduce((n,o)=>n+o.total,0));
  assert.equal(await p.locator('#receipt-list li').count(),13);assert.ok(await p.locator('#signal-intro').isHidden());assert.equal(initial.tickerActive,false);
  await p.evaluate(()=>{window.foregroundCalls=0;const f=SerotoninPrint.headline;SerotoninPrint.headline=(...args)=>{foregroundCalls++;return f(...args)}});
  await p.screenshot({path:path.join(OUTPUT,'Receipt-yellow.png')});
  const image1=await p.locator('#receipt-stage canvas').evaluate(c=>c.toDataURL());await p.waitForTimeout(1200);const image2=await p.locator('#receipt-stage canvas').evaluate(c=>c.toDataURL());assert.notEqual(image1,image2);
  await p.waitForFunction(()=>Serotonin.getState().receiptArtwork.time>14500);s=await state(p);assert.equal(s.receiptArtwork.background,'receipts');assert.equal(s.receiptArtwork.backgroundInstances,1);assert.ok(s.receiptArtwork.backgroundBeat>initial.receiptArtwork.backgroundBeat+70);assert.equal(s.receiptArtwork.palette,'pink');assert.equal(s.receiptArtwork.paletteBase,'#ff00ba');
  assert.equal(s.receiptArtwork.seen.length,13);assert.equal(await p.evaluate(()=>foregroundCalls),0);assert.equal(s.receiptArtwork.foregroundTypography,false);
  const keys=new Set(s.purchaseHistory.map(l=>l.key));assert.ok(s.receiptArtwork.objects.every(o=>keys.has(o.key)&&(o.x<640||o.x>1280)));assert.ok(s.receiptArtwork.pointers.every(o=>o.anchor.x>650&&o.anchor.x<1250&&o.anchor.y>400&&o.anchor.y<1000));
  assert.deepEqual(s.receiptArtwork.backgroundRows,s.purchaseHistory.map(l=>`${l.quantity}x ${l.name} / ${new Intl.NumberFormat('vi-VN').format(l.lineTotal)} VND`));
  await p.screenshot({path:path.join(OUTPUT,'Receipt-pink.png')});
  samples.receipt={units:s.purchasedCount,orders:s.orders.length,lines:s.purchaseHistory.length,total:s.receiptArtwork.total,background:s.receiptArtwork.background,beat:s.receiptArtwork.backgroundBeat,instances:s.receiptArtwork.backgroundInstances,moves:s.receiptArtwork.moves,averageFps:(s.receiptArtwork.frames-initial.receiptArtwork.frames)/((s.receiptArtwork.time-initial.receiptArtwork.time)/1000)};
  checks.push('Cart adds/removal/sold-out attempts do not create purchases or reward; 3 confirmed orders preserve quantities, snapshots, voucher totals and trigger breakdown at 15 paid units');
  checks.push('Shared live preview, chat and catalogue/cart flow still work; meter spikes only on checkout, fades without another purchase and has shorter holds on repeat purchases');
  checks.push('One receipts instance/seed remains active beyond the old 6.5-second switch; internal frames animate; slow yellow-to-pink recolouring keeps its mode; no foreground headline calls');
  await p.click('#receipt-pause');await p.waitForTimeout(160);const paused=await state(p);await p.waitForTimeout(300);assert.equal((await state(p)).receiptArtwork.frames,paused.receiptArtwork.frames);
  const download=p.waitForEvent('download');await p.click('#receipt-save');await(await download).saveAs(path.join(OUTPUT,'Purchased-receipt.png'));assert.ok(fs.statSync(path.join(OUTPUT,'Purchased-receipt.png')).size>100000);
  await p.click('#receipt-pause');await p.click('#motion-toggle');await p.waitForTimeout(180);const reduced=await state(p);await p.waitForTimeout(300);assert.equal((await state(p)).receiptArtwork.frames,reduced.receiptArtwork.frames);await p.screenshot({path:path.join(OUTPUT,'Receipt-reduced.png')});await p.click('#motion-toggle');
  await p.waitForFunction(()=>Serotonin.getState().endingStage==='final',{},{timeout:15000});assert.equal(await p.locator('#ending-question').getAttribute('aria-label'),'Do you really want these things, or the version of yourself they promised?');assert.ok((await p.locator('#ending-support').innerText()).includes('Leave it in your cart overnight.'));
  assert.ok(await p.locator('#final-actions').isVisible());const final=await state(p);await p.waitForTimeout(300);assert.equal((await state(p)).receiptArtwork.frames,final.receiptArtwork.frames);assert.equal(final.endingTimerActive,false);await p.screenshot({path:path.join(OUTPUT,'Final-CTA.png')});
  await p.click('#view-receipt');await p.waitForTimeout(300);assert.equal((await state(p)).receiptArtwork.backgroundInstances,1);assert.ok((await state(p)).receiptArtwork.frames>final.receiptArtwork.frames);
  await p.click('#receipt-reflect');await p.waitForFunction(()=>Serotonin.getState().endingStage==='final');await p.evaluate(()=>history.back());await p.waitForTimeout(120);assert.equal((await state(p)).endingStage,'final');
  await p.locator('#final-actions .street-exit').click();s=await state(p);assert.equal(s.phase,'departed');assert.equal(s.receiptArtwork.cachedPrints,0);assert.equal(s.receiptArtwork.active,false);assert.equal(s.endingTimerActive,false);
  await p.click('#revisit');s=await state(p);assert.equal(s.purchaseHistory.length,0);assert.equal(s.orders.length,0);assert.equal(s.satisfaction.value,18);
  checks.push('Pause, reduced motion, full receipt PNG, automatic final CTA, view-again, held browser Back, cache cleanup and fresh-visit reset all pass offline');
  // Compare original and adapted drawing operations: colour/font/content can differ, algorithms cannot.
  await p.evaluate(src=>{(0,eval)(src.replace('root.TasteBackground = TasteBackground;', 'root.OriginalTasteBackground = TasteBackground;'));},original);
  const comparison=await p.evaluate(()=>{
    function trace(bg){const ops=[];for(const field of ['ctx','sliceContext']){const raw=bg[field];bg[field]=new Proxy(raw,{get(t,key){const value=t[key];if(typeof value!=='function')return value;return(...args)=>{ops.push([field,key,...args.map(a=>typeof a==='number'||typeof a==='string'?a:'surface')]);return value.apply(t,args)}},set(t,key,v){if(key==='globalAlpha')ops.push([field,key,v]);t[key]=v;return true}})};for(const time of [0,15,55,120,180,245,370,610,890,1150])bg.paintFrame(time);return JSON.stringify(ops)}
    return TasteBackground.MODES.map(mode=>{const a=new OriginalTasteBackground({mode,seed:12345}),b=new TasteBackground({mode,seed:12345}),old=trace(a),adapted=trace(b);return{mode,match:old===adapted,originalOperations:JSON.parse(old).length}})
  });assert.ok(comparison.every(c=>c.match));samples.algorithms=comparison;checks.push('All seven algorithms match original GitHub canvas operations across ten held frames per mode (geometry, density, alpha and displacement preserved)');
  await p.close();
  // Each colour and each mode is also rendered by the real ending, not a static mock.
  const modes=['redaction','mosaic','shards','receipts','scatter','automata','rain'],palettes=['yellow','pink','green','blue','purple'];samples.gallery=[];
  for(let i=0;i<modes.length;i++){
    const q=await newPage();await enter(q,base+`?background=${modes[i]}&seed=12345&palette=${palettes[i%5]}`);
    await q.evaluate(()=>{SEROTONIN_CONFIG.threshold=1;SEROTONIN_CONFIG.failureMs=80;SEROTONIN_CONFIG.ending.confirmationMs=80;SEROTONIN_CONFIG.ending.artworkMs=100000});
    await add(q,['fish']);await checkout(q);await q.waitForFunction(()=>Serotonin.getState().endingStage==='receipt');await q.waitForTimeout(1000);const a=await state(q);assert.equal(a.receiptArtwork.background,modes[i]);assert.equal(a.receiptArtwork.palette,palettes[i%5]);await q.waitForTimeout(500);const b=await state(q);assert.ok(b.receiptArtwork.backgroundBeat>a.receiptArtwork.backgroundBeat);assert.equal(b.receiptArtwork.backgroundInstances,1);assert.equal(b.receiptArtwork.lines.length,1);await q.screenshot({path:path.join(OUTPUT,`${modes[i]}-${palettes[i%5]}.png`)});samples.gallery.push({mode:b.receiptArtwork.background,palette:b.receiptArtwork.palette,base:b.receiptArtwork.paletteBase,seed:b.receiptArtwork.backgroundSeed});await q.close();
  }
  checks.push('All 7 modes and all 5 existing CSS palette colours render in the real offline ending; query background/seed/palette overrides work');
  // Multiple new visits reuse a bounded canvas set, but get fresh seed/mode/palette.
  const r=await newPage();await enter(r,base);await r.evaluate(()=>{SEROTONIN_CONFIG.threshold=1;SEROTONIN_CONFIG.failureMs=50;SEROTONIN_CONFIG.ending.confirmationMs=50;SEROTONIN_CONFIG.ending.artworkMs=100000});
  samples.visits=[];let lastMode,lastSeed,lastCanvasCount;
  for(let i=0;i<6;i++){
    if(i)await enter(r);
    await add(r,['fish']);await checkout(r);await r.waitForFunction(()=>Serotonin.getState().endingStage==='receipt');await r.waitForTimeout(350);const a=await state(r),canvasCount=await r.locator('canvas').count();assert.notEqual(a.seed,lastSeed);assert.notEqual(a.receiptArtwork.background,lastMode);if(i)assert.equal(canvasCount,lastCanvasCount);assert.equal(a.receiptArtwork.backgroundInstances,i+1);
    samples.visits.push({seed:a.seed,mode:a.receiptArtwork.background,palette:a.receiptArtwork.palette,canvasCount});lastSeed=a.seed;lastMode=a.receiptArtwork.background;lastCanvasCount=canvasCount;
    await r.evaluate(()=>Serotonin.exit());const stopped=await state(r);assert.equal(stopped.receiptArtwork.cachedPrints,0);assert.equal(stopped.receiptArtwork.active,false);
  }
  assert.equal(new Set(samples.visits.map(v=>v.seed)).size,6);checks.push('Six restarts choose fresh seeds and avoid immediate mode repeats; canvas count remains bounded and caches clear on exit');
  // Empty state uses no unrelated product: exercise the same renderer with an empty purchase history.
  await r.evaluate(async()=>{Serotonin.exit();document.querySelectorAll('#receipt-stage canvas').forEach(e=>e.remove());window.emptyModel={phase:'ending',seed:42,reduced:true,orders:[]};window.emptyArt=createSerotoninReceipt(emptyModel);await emptyArt.start([]);document.querySelector('#experience').hidden=true;document.querySelector('#departure').hidden=true;document.querySelector('#ending').hidden=false;document.querySelector('#signal-intro').hidden=true;document.querySelector('#receipt-page').hidden=false;document.querySelector('#ending').classList.add('receipt-visible')});await r.waitForTimeout(350);assert.deepEqual(await r.evaluate(()=>({units:emptyArt.state.units,objects:emptyArt.state.objects.length,total:emptyArt.state.total,tongue:emptyArt.state.tongue})),{units:0,objects:0,total:0,tongue:true});await r.screenshot({path:path.join(OUTPUT,'Empty-receipt.png')});await r.evaluate(()=>emptyArt.stop());await r.close();checks.push('Empty purchase history renders a coherent zero-total receipt with the tongue and no filler objects');
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  const result={checkedAt:new Date().toISOString(),checks,samples,errors,failed};fs.writeFileSync(path.join(OUTPUT,'results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
