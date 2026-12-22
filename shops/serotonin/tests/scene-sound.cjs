// Check scene music, entrance cues, stepped banners and silence during the CTA.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});try{
 const p=await b.newPage({viewport:{width:1920,height:1080}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{window.cues=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){cues.push(this._name);return play.call(this)}});
 await p.goto(process.env.A2_URL);await p.locator('#reception').click({position:{x:50,y:200}});
 await p.waitForFunction(()=>Serotonin.getState().audio.some(a=>a.track==='receptionMusic'));
 await p.waitForFunction(()=>cues.filter(n=>n==='pop').length===6);assert.equal(await p.evaluate(()=>cues.filter(n=>n==='swoosh').length),1);
 await p.waitForTimeout(500);assert.ok(await p.locator('.sold-one').evaluate(e=>e.getAnimations().some(a=>a.effect.getKeyframes().some(k=>k.easing==='steps(1)'))));
 await p.click('#watch-live');await p.waitForFunction(()=>Serotonin.getState().audio.some(a=>a.track==='liveMusic'));await p.click('#shop-tab');
 assert.equal(await p.evaluate(()=>Serotonin.getState().audio.filter(a=>a.name==='music').length),1);
 await p.evaluate(()=>{for(let i=0;i<10;i++)document.querySelector('#product-grid [data-add]').click()});
 await p.waitForTimeout(2000);assert.ok(await p.locator('#product-grid .product-art').first().evaluate(e=>getComputedStyle(e).filter!=='none'));
 await p.click('#cart-toggle');await p.click('#checkout');await p.click('#confirm-checkout');
 await p.waitForFunction(()=>cues.includes('lost'));assert.equal(await p.evaluate(()=>cues.filter(n=>n==='beep').length),1);
 assert.ok(await p.evaluate(()=>!Serotonin.getState().audio.some(a=>a.name==='music')));
 await p.waitForFunction(()=>Serotonin.getState().endingStage==='final');assert.ok(await p.evaluate(()=>!Serotonin.getState().audio.some(a=>a.name==='music')));
 assert.deepEqual(errors,[]);console.log('PASS: reception/live BGM, six pops, shelf swoosh, stepped poses, catalogue distortion, beep/lost, no CTA music.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
