// Slow or missing media must keep IDNA visible; checkout audio changes at ten units.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});try{
 const p=await b.newPage({viewport:{width:1920,height:1080}});let release;const held=new Promise(r=>release=r);
 await p.route('**/sounds/scenes/noise.wav',async route=>{await held;await route.continue()});
 await p.addInitScript(()=>{window.cues=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){cues.push(this._name);return play.call(this)}});
 await p.goto(process.env.A2_URL);await p.waitForTimeout(1500);assert.ok(await p.locator('#asset-loading').isVisible());assert.equal(await p.locator('#viewport').evaluate(e=>e.inert),true);assert.equal(await p.evaluate(()=>cues.length),0);
 release();await p.waitForSelector('#asset-loading',{state:'hidden'});assert.equal(await p.locator('#viewport').evaluate(e=>e.inert),false);assert.equal(await p.getByText('You’ve left the livestream.').count(),0);
 await p.locator('#reception').click({position:{x:50,y:200}});await p.click('#watch-live');await p.waitForFunction(()=>Serotonin.getState().ready);
 async function buy(n){await p.evaluate(n=>{for(let i=0;i<n;i++)document.querySelector('#live-deals [data-add]').click()},n);await p.click('#cart-toggle');await p.click('#checkout');await p.click('#confirm-checkout');}
 await buy(9);assert.equal(await p.evaluate(()=>cues.filter(n=>n==='confirm').length),1);assert.equal(await p.evaluate(()=>cues.filter(n=>n==='lost').length),0);await p.click('#close-cart');
 await buy(1);await p.waitForFunction(()=>cues.includes('lost'));assert.equal(await p.evaluate(()=>cues.filter(n=>n==='confirm').length),1);assert.ok(await p.evaluate(()=>!Serotonin.getState().audio.some(a=>a.name==='confirm')));
 const q=await b.newPage();let broken=true;await q.route('**/sounds/scenes/noise.wav',route=>broken?route.abort():route.continue());await q.goto(process.env.A2_URL);await q.waitForSelector('#load-retry',{state:'visible'});assert.ok(await q.locator('#asset-loading').isVisible());broken=false;await q.click('#load-retry');await q.waitForSelector('#asset-loading',{state:'hidden'});
 console.log('PASS: delayed media gate, failed-load retry, no departure text, confirm at 9 units only, lost at 10 without confirm.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
