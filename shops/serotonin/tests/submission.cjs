// Check the website entry, street movement and fixed canvas sizes.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const root=new URL('../../',process.env.A2_URL||'http://localhost:8000/shops/serotonin/index.html');
(async()=>{const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[],failed=[];
 page.on('pageerror',error=>errors.push(error.message));page.on('response',response=>{if(response.status()>=400)failed.push(response.url())});
 await page.goto(new URL('index.html',root).href);await page.waitForFunction(()=>window.IDNALanding?.getState().ready);
 await page.keyboard.press('Escape');await page.waitForFunction(()=>!IDNALanding.getState().intro);
 assert.equal(await page.evaluate(()=>IDNALanding.getState().shops.filter(shop=>shop.connected).length),Number(process.env.EXPECTED_SHOPS || 5));
 const before=await page.evaluate(()=>IDNALanding.getState().x);await page.keyboard.down('ArrowRight');await page.waitForTimeout(700);await page.keyboard.up('ArrowRight');await page.waitForTimeout(1600);
 const moved=await page.evaluate(()=>IDNALanding.getState());assert.ok(moved.x>before);assert.ok(Math.abs(moved.velocity)<3);
 await page.goto('about:blank');await page.goto(new URL('landing/index.html#x=4010&camera=3050',root).href);await page.waitForFunction(()=>IDNALanding.getState().activeShop==='qa');await page.keyboard.press('Space');await page.waitForURL('**/shops/serotonin/index.html?*');await page.waitForSelector('#asset-loading',{state:'hidden'});
 await page.locator('#reception').click({position:{x:50,y:200}});await page.click('#watch-live');await page.waitForFunction(()=>Serotonin.getState().ready);
 const size=await page.locator('#p5-stage canvas').evaluate(canvas=>[canvas.width,canvas.height]);assert.deepEqual(size,[1920,1080]);assert.equal(await page.evaluate(()=>SEROTONIN_CONFIG.fps),30);
 await page.waitForTimeout(1500);const first=await page.evaluate(()=>({frames:Serotonin.getState().frames,at:performance.now()}));await page.waitForTimeout(4000);const last=await page.evaluate(()=>({frames:Serotonin.getState().frames,at:performance.now()}));const observed=(last.frames-first.frames)*1000/(last.at-first.at);
 await page.setViewportSize({width:1280,height:720});await page.waitForTimeout(150);const bounds=await page.locator('#composition').boundingBox();assert.ok(Math.abs(bounds.width-1280)<1&&Math.abs(bounds.height-720)<1);
 await page.screenshot({path:'/tmp/serotonin-submission-live.png'});await page.click('#home-logo');await page.waitForURL('**/landing/index.html*');assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
 console.log(JSON.stringify({result:'PASS',canvas:size,targetFPS:30,observedLiveFPS:Number(observed.toFixed(1)),checks:'root entry, connected shops, keyboard movement, friction, street entry, return, 16:9 scaling, media paths'}));
}finally{await browser.close()}})().catch(error=>{console.error(error);process.exitCode=1});
