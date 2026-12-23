// Check voice recovery and local audio without standalone beeps.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});try{for(const url of [process.env.A2_URL || 'http://localhost:8000/shops/serotonin/index.html',require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href]){
 const p=await b.newPage({viewport:{width:1920,height:1080}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.beeps=0;const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(this._name==='beep')beeps++;return play.call(this)}});
 await p.goto(url);await p.locator('#reception').click({position:{x:50,y:200}});await p.click('#watch-live');await p.waitForFunction(()=>Serotonin.getState().ready);await p.waitForFunction(()=>Serotonin.getState().audio.some(a=>a.name==='host'));
 await p.evaluate(()=>{for(let i=0;i<10;i++)document.querySelector('#live-deals [data-add]').click()});await p.waitForFunction(()=>Serotonin.getState().audio.some(a=>a.name==='noise'&&a.level>.06));
 await p.waitForFunction(()=>Serotonin.getState().audio.some(a=>a.name==='host'&&a.distortion>.3),{},{timeout:15000});
 const warped=await p.evaluate(()=>Serotonin.getState().audio.find(a=>a.name==='host'));assert.ok(Math.abs(warped.rate-1.2)>.02);
 await p.waitForFunction(()=>Serotonin.getState().audio.some(a=>a.name==='host'&&a.distortion<.01&&Math.abs(a.rate-1.2)<.01));assert.equal(await p.evaluate(()=>beeps),0);
 await p.click('[data-panel=settings]');await p.click('#menu-new');await p.waitForFunction(()=>!Serotonin.getState().audio.some(a=>a.name==='noise'));assert.deepEqual(errors,[]);console.log('PASS',url.startsWith('file')?'direct file':'localhost','noise audible gain; distorted host returns to normal; no beep; noise stops on exit');await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
