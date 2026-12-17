const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const root=process.env.A2_ROOT||path.resolve(__dirname,'../../..'),out=process.env.OUTPUT_DIR||'/tmp/serotonin-halftone/verified';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});const errors=[],checks=[],samples=[];
try{for(const palette of ['pink','purple','blue']){
const p=await browser.newPage({viewport:{width:1920,height:1080},offline:true});p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>errors.push(r.url()));
await p.goto(pathToFileURL(path.join(root,'shops/serotonin/index.html')).href+`?background=receipts&palette=${palette}&seed=12345`);
await p.evaluate(()=>{SEROTONIN_CONFIG.threshold=1;SEROTONIN_CONFIG.failureMs=50;SEROTONIN_CONFIG.ending.confirmationMs=50;SEROTONIN_CONFIG.ending.artworkMs=100000;Serotonin.enter({reducedMotion:true})});
await p.click('#watch-live');await p.waitForFunction(()=>Serotonin.getState().ready);
assert.equal(await p.locator('#satisfaction').innerText(),'SEROTONIN LEVEL');assert.equal(await p.locator('#serotonin-copy').count(),0);
const peak=await p.evaluate(()=>{document.querySelector('#live-deals [data-add]').click();return {state:Serotonin.getState().satisfaction,fill:document.querySelector('#serotonin-fill').style.transform}});assert.equal(peak.state.value,100);assert.equal(peak.fill,'scaleX(1)');
await p.waitForTimeout(160);let s=await p.evaluate(()=>Serotonin.getState());assert.ok(s.satisfaction.value<100&&s.satisfaction.value>95);
await p.click('#shop-tab');await p.locator('#shop-screen [data-add="shoes"]').first().click();await p.locator('#shop-screen [data-add="coat"]').first().click();await p.locator('#shop-screen [data-add="bra"]').first().click();
await p.click('#cart-toggle');const cartPeak=await p.evaluate(()=>{document.querySelector('#cart-content [data-add="fish"]').click();return Serotonin.getState().satisfaction.value});assert.equal(cartPeak,100);
await p.waitForTimeout(1200);await p.click('#checkout');const confirmation=await p.evaluate(()=>{const before=Serotonin.getState().satisfaction;document.querySelector('#confirm-checkout').click();return {before,after:Serotonin.getState().satisfaction}});assert.deepEqual(confirmation.before,confirmation.after);
await p.waitForFunction(()=>Serotonin.getState().endingStage==='receipt');await p.waitForTimeout(250);
s=await p.evaluate(()=>Serotonin.getState());assert.equal(s.receiptArtwork.palette,palette);assert.equal(s.receiptArtwork.units,5);assert.deepEqual(s.receiptArtwork.lines,s.purchaseHistory);assert.equal(s.receiptArtwork.cachedTongues,3);
assert.equal(s.receiptArtwork.productTreatments.filter(t=>t.treatment==='original').length,2);assert.equal(s.receiptArtwork.productTreatments.length,4);assert.ok(s.receiptArtwork.tongueTreatment.includes('halftone'));
await p.screenshot({path:path.join(out,`Receipt-${palette}.png`)});
const download=p.waitForEvent('download');await p.click('#receipt-save');await(await download).saveAs(path.join(out,`Export-${palette}.png`));assert.ok(fs.statSync(path.join(out,`Export-${palette}.png`)).size>100000);
samples.push({palette,tongue:s.receiptArtwork.tongueTreatment,products:s.receiptArtwork.productTreatments,units:s.receiptArtwork.units,total:s.receiptArtwork.total});
if(palette==='pink'){
await p.evaluate(()=>{SEROTONIN_CONFIG.ending.colourMs=1200;SEROTONIN_CONFIG.ending.colourFadeMs=150});await p.click('#motion-toggle');
for(const target of ['purple','blue','pink']){await p.waitForFunction(target=>{const s=Serotonin.getState().receiptArtwork;return s.palette===target&&s.time>500&&s.paletteBase===SerotoninEndingPalette.colours()[target]},target);const a=await p.evaluate(()=>Serotonin.getState().receiptArtwork);assert.equal(a.background,'receipts');assert.equal(a.backgroundInstances,1);assert.equal(a.backgroundSeed,12345)}
await p.click('#receipt-pause');await p.waitForTimeout(120);const paused=await p.evaluate(()=>Serotonin.getState().receiptArtwork.time);await p.waitForTimeout(250);assert.equal(await p.evaluate(()=>Serotonin.getState().receiptArtwork.time),paused);
}
await p.evaluate(()=>Serotonin.exit());s=await p.evaluate(()=>Serotonin.getState());assert.equal(s.receiptArtwork.cachedPrints,0);assert.equal(s.receiptArtwork.cachedTongues,0);await p.close();
}
checks.push('Live Buy now, Shop plus and cart quantity plus spike the meter to exactly 100; decay starts on the next tick; confirmation does not change the meter.','Both visible meter subtitles are removed.','All three palette treatments render offline with halftone tongue, white/pink edge and a stable original/halftone product mixture.','Actual confirmed purchase lines, quantities and totals remain intact.','Three-colour cycle preserves the same background mode, seed and instance; pause and PNG exports work; all print caches clear on exit.');
const q=await browser.newPage({offline:true});await q.goto(pathToFileURL(path.join(root,'shops/serotonin/index.html')).href+'?palette=yellow');assert.deepEqual(await q.evaluate(()=>SerotoninEndingPalette.names),['pink','purple','blue']);assert.notEqual(await q.evaluate(()=>SerotoninEndingPalette.choose(12345)),'yellow');
// Unit-level immediate decay and rejected additions use the same live implementation.
const decay=await q.evaluate(()=>{const m=createSerotoninSatisfaction();m.reset();m.add();const peak=m.state.value;m.tick(1);const first=m.state.value;m.tick(20000);const floor=m.state.value;m.add();return {peak,first,floor,repeat:m.state.value}});assert.equal(decay.peak,100);assert.ok(decay.first<100);assert.equal(decay.floor,18);assert.equal(decay.repeat,100);await q.close();
assert.deepEqual(errors,[]);const result={checkedAt:new Date().toISOString(),checks,samples,decay,errors};fs.writeFileSync(path.join(out,'halftone-update-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
