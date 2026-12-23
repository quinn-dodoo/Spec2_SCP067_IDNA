// Verify gradual shopping pressure, shared UI sounds, and receipt relocation.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});
try{
const p=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[],failed=[];
p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)failed.push(r.url())});
await p.addInitScript(()=>{window.blips=[];window.uiFiles=[];window.yellowStrokes=0;const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(this._name==='blip')blips.push(this);if(this._name==='ui')uiFiles.push(this.src);return play.call(this)};const stroke=CanvasRenderingContext2D.prototype.stroke;CanvasRenderingContext2D.prototype.stroke=function(){if(this.strokeStyle==='#ffce00')yellowStrokes++;return stroke.call(this)};});
await p.goto(process.env.A2_URL || 'http://localhost:8000/shops/serotonin/index.html');
await p.locator('#reception').click({position:{x:50,y:200}});await p.click('#watch-live');await p.waitForFunction(()=>Serotonin.getState().ready);await p.click('#shop-tab');await p.waitForSelector('#product-grid [data-add]');
const state=()=>p.evaluate(()=>Serotonin.getState());
assert.equal((await state()).screenLag.strength,0);assert.ok(!(await state()).audio.some(a=>a.name==='noise'));
let levels=[];
for(let n=1;n<=15;n++){
 await p.evaluate(n=>{const buttons=[...document.querySelectorAll('#product-grid [data-add]')];buttons[(n-1)%3].click()},n);
 if([1,3,4,5,10,15].includes(n)){
  await p.waitForTimeout(2500);let s=await state();const target=n<4?0:Math.min(.55,.08+(n-4)*(.47/11));assert.ok(Math.abs(s.screenLag.strength-target)<.015);assert.equal(s.screenLag.active,n>=4);assert.equal(s.audio.filter(a=>a.name==='noise').length,n>=4?1:0);if(n>=4)levels.push(s.audio.find(a=>a.name==='noise').level);
 }
 if(n===1)await p.screenshot({path:'/tmp/serotonin-shop-first-add.png'});
}
assert.ok(levels.every((v,i)=>!i||v>levels[i-1]));let s=await state();assert.ok(s.audio.find(a=>a.name==='noise').level>s.audio.find(a=>a.name==='host').level);
assert.equal(await p.locator('#close-experience').count(),0);await p.click('[data-panel=info]');assert.match(await p.locator('[aria-label="Close information"]').evaluate(e=>getComputedStyle(e).fontFamily),/Commonsans/);await p.keyboard.press('Escape');
await p.click('#cart-toggle');await p.click('#checkout');await p.click('#confirm-checkout');await p.waitForFunction(()=>Serotonin.getState().endingStage==='final');await p.click('#view-receipt');await p.waitForFunction(()=>Serotonin.getState().endingStage==='receipt');await p.click('#receipt-pause');await p.waitForTimeout(2000);
s=await state();assert.ok(!s.audio.some(a=>['noise','host','beep'].includes(a.name)));assert.ok(s.audio.some(a=>a.name==='ambience'));assert.equal(await p.evaluate(()=>blips.length),0);
let before=s.receiptArtwork;assert.equal(before.units,15);assert.ok(before.pointers.every(p=>p.visible));assert.ok(await p.evaluate(()=>yellowStrokes>0));await p.screenshot({path:'/tmp/serotonin-receipt-lines.png'});
const item=before.objects.find(o=>o.visible),canvas=p.locator('#receipt-stage canvas');
for(let i=0;i<49;i++){await canvas.click({position:{x:item.x+((i%7+1)/8-.5)*item.w,y:item.y+((Math.floor(i/7)+1)/8-.5)*item.h}});if((await state()).receiptArtwork.dissolving)break;}
assert.equal((await state()).receiptArtwork.dissolving,1);assert.equal(await p.evaluate(()=>blips.length),1);
await p.waitForTimeout(180);await p.screenshot({path:'/tmp/serotonin-dissolve-large.png'});await p.waitForTimeout(700);await p.screenshot({path:'/tmp/serotonin-dissolve-small.png'});await p.waitForTimeout(1000);
s=await state();let after=s.receiptArtwork;assert.equal(after.dissolving,0);assert.equal(after.dissolved.length,0);let moved=after.objects.find(o=>o.key===item.key);assert.ok(moved.visible);assert.ok(Math.hypot(moved.x-item.x,moved.y-item.y)>100);assert.equal(after.units,15);
await p.locator('#receipt-stage').focus();await p.keyboard.press('Enter');assert.equal((await state()).receiptArtwork.dissolving,1);assert.equal(await p.evaluate(()=>blips.length),2);await p.waitForTimeout(1900);
await p.locator('[data-panel=settings]').click();await p.click('#settings-sound');await p.keyboard.press('Escape');await p.waitForTimeout(800);await p.locator('#receipt-stage').focus();await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>blips.length),2);await p.waitForTimeout(1900);assert.equal((await state()).receiptArtwork.dissolved.length,0);
const download=p.waitForEvent('download');await p.click('#receipt-save');assert.ok((await download).suggestedFilename().endsWith('.png'));
await p.locator('[data-panel=settings]').click();await p.click('#settings-motion');await p.keyboard.press('Escape');await p.locator('#receipt-stage').focus();await p.keyboard.press('Enter');await p.waitForTimeout(400);assert.equal((await state()).receiptArtwork.dissolved.length,0);assert.equal((await state()).receiptArtwork.units,15);
assert.ok((await p.evaluate(()=>uiFiles)).some(u=>u.includes('/serotonin/sounds/ui/ui-panel-open.wav')));assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
console.log(JSON.stringify({result:'PASS',noiseLevels:levels,uiSounds:await p.evaluate(()=>[...new Set(uiFiles)]),receiptUnits:15,checks:'progressive glitch/noise, host ducking, panel close style, pointers, pixel dissolve/respawn, keyboard, mute, reduced motion, PNG export, assets and console'}));
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
