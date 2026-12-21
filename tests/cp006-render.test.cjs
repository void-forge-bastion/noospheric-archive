/* Local browser QA; requires Playwright and Chromium. Run with CHROMIUM=/path/to/chromium node tests/cp006-render.test.cjs */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:420,height:900},deviceScaleFactor:1});
 let errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setContent('<html><body style="background:#090b0d"><main id="host"></main></body></html>');
 await page.addStyleTag({path:path.join(root,'css/orbital-forge.css')});
 await page.addScriptTag({path:path.join(root,'js/industrial-engine.js')});
 await page.addScriptTag({path:path.join(root,'js/bastion-3d.js')});
 await page.addScriptTag({path:path.join(root,'js/planet-explorer.js')});
 await page.addScriptTag({path:path.join(root,'js/veridian-survey.js')});
 await page.addScriptTag({path:path.join(root,'js/orbital-engine.js')});
 const mount=async(body,era)=>page.evaluate(({body,era})=>{window.scene?.destroy();window.scene=VFBOrbital.mount(document.querySelector('#host'),{body:{id:body,name:body==='otar'?'O-tar':'Veridian Prime'},era:{key:era,label:era}})},{body,era});
 await mount('veridian-prime','cycle-75');await page.waitForTimeout(250);
 assert.equal(await page.locator('[data-orbit="energy"]').isVisible(),true);
 await page.locator('[data-orbit="energy"]').click();assert.match(await page.locator('[data-orbit="energy"]').textContent(),/OFF/);
 await page.locator('[data-orbit="energy"]').click();
 if(process.env.QA_DIR)await page.locator('.vfb-orbit-stage').screenshot({path:path.join(process.env.QA_DIR,'orbit.png')});
 await page.locator('[data-orbit="inspect"]').click();await page.waitForFunction(()=>document.querySelector('.vfb3-status').textContent.includes('PROCEDURAL 3D'));
 await page.waitForTimeout(800);
 const high=await page.locator('.vfb3-status').textContent();console.log('HIGH:',high);
 assert.match(high,/TRIANGLES.*DRAWS/);
 assert(await page.locator('[data-vfb3="energy"]').isVisible());
 if(process.env.QA_DIR)await page.locator('.vfb3-stage').screenshot({path:path.join(process.env.QA_DIR,'3d.png')});
 await page.locator('[data-vfb3="quality"]').click();await page.waitForTimeout(250);
 const ultra=await page.locator('.vfb3-status').textContent();console.log('ULTRA:',ultra);assert.match(ultra,/TRIANGLES.*DRAWS/);
 await page.locator('[data-vfb3="quality"]').click();await page.waitForTimeout(300);assert.match(await page.locator('[data-vfb3="quality"]').textContent(),/OMNISSIAH/);
 await page.locator('[data-vfb3="cinema"]').click();await page.waitForTimeout(120);assert.match(await page.locator('.vfb3-status').textContent(),/ORBITAL ESTABLISHING/);await page.locator('[data-vfb3="cinema"]').click();
 await page.locator('[data-vfb3="clouds"]').click();
 await page.locator('[data-vfb3="traffic"]').click();await page.locator('[data-vfb3="energy"]').click();await page.waitForTimeout(100);assert.match(await page.locator('.vfb3-status').textContent(),/IDLE/);
 await page.locator('[data-vfb3="spin"]').click();await page.waitForTimeout(200);assert.match(await page.locator('[data-vfb3="spin"]').textContent(),/STOP/);
 await page.locator('[data-orbit="close"]').click();assert(!await page.locator('.vfb3-panel').isVisible());
 await page.locator('[data-orbit="survey"]').click();await page.locator('[data-site="south"]').click();assert.match(await page.locator('.vfb-survey-info h3').textContent(),/SOUTH POLAR/);await page.locator('[data-orbit="close-survey"]').click();
 await mount('otar','cycle-88');assert(!await page.locator('[data-orbit="energy"]').isVisible());
 await page.locator('[data-orbit="inspect"]').click();assert(!await page.locator('[data-vfb3="energy"]').isVisible());assert(!await page.locator('[data-vfb3="clouds"]').isVisible());await page.waitForTimeout(400);
 assert.deepEqual(errors,[]);console.log('PASS: Chromium software WebGL shader rendering, quality, traffic, geothermal gating, pause/rotation and close.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
