// Verify reception speech when the browser blocks autoplay.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:['--autoplay-policy=user-gesture-required']});try{
 const p=await b.newPage({viewport:{width:1440,height:900}});
 await p.addInitScript(()=>{window.clips=[];let blocked=true;document.addEventListener('pointerdown',()=>{blocked=false;},{once:true});const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.clips.push(this);if(blocked)return Promise.reject(new DOMException('Test autoplay block','NotAllowedError'));return play.call(this);};});
 await p.goto(process.env.A2_URL || require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href);
 await p.locator('#hear-reception').waitFor({state:'visible',timeout:20000});
 await p.waitForTimeout(1200);assert.equal(await p.locator('#reception-actions').isVisible(),false);
 await p.click('#hear-reception');
 await p.waitForFunction(()=>window.clips.some(a=>!a.paused&&a.currentTime>.2));
 assert.equal(await p.locator('#hear-reception').isVisible(),false);
 await p.locator('#reception-actions').waitFor({state:'visible'});
 assert.ok(await p.evaluate(()=>window.clips.every(a=>a.paused)));
 console.log('PASS: blocked autoplay holds reception; click plays real audio with text; speech stops at dialogue end.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
