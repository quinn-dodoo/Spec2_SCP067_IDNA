// Reception text never waits for an audio permission button.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.addInitScript(()=>{
  let allowed=false;document.addEventListener('pointerdown',()=>{allowed=true;},{once:true});
  const resume=AudioContext.prototype.resume;
  AudioContext.prototype.resume=function(){return allowed?resume.call(this):Promise.resolve();};
 });
 await page.goto(process.env.A2_URL || require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href);
 await page.waitForFunction(()=>document.getElementById('dialogue-text').textContent.length>5);
 assert.equal(await page.locator('#hear-reception').count(),0);
 const before=await page.locator('#dialogue-text').innerText();await page.waitForTimeout(250);
 assert.ok((await page.locator('#dialogue-text').innerText()).length>before.length);
 await page.locator('#reception').click({position:{x:20,y:150}});
 await page.waitForFunction(()=>Serotonin.getState().playingAudio>0);
 await page.locator('#watch-live').waitFor({state:'visible'});
 assert.equal(await page.evaluate(()=>Serotonin.getState().playingAudio),0);
 console.log('PASS: text proceeds without an audio button; first interaction resumes speech; dialogue completion stops it.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
