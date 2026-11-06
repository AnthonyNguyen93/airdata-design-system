/* Real Chromium UI interactions; transport responses are fixtures, not Figma. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
async function main(){
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 try{
  const page=await browser.newPage({viewport:{width:460,height:420}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluate(()=>{window.sent=[];window.postMessage=m=>window.sent.push(m.pluginMessage);});
  await page.setContent(fs.readFileSync(path.resolve(__dirname,'../figma/screens/plugin/ui.html'),'utf8'));
  const button=page.locator('#compose');assert.equal(await page.evaluate(()=>window.sent.length),0);
  await button.click();assert(await button.isDisabled());assert.equal(await page.evaluate(()=>window.sent[0].type),'COMPOSE_SCREENS');
  const receive=msg=>page.evaluate(r=>window.dispatchEvent(new MessageEvent('message',{data:{pluginMessage:r}})),msg);
  await receive({type:'ERROR',action:'OTHER_ACTION',message:'ignore'});assert(await button.isDisabled());
  await receive({type:'PROGRESS',action:'COMPOSE_SCREENS',phase:'read-only-preflight'});assert.match(await page.locator('#status').innerText(),/read-only-preflight/);
  await receive({type:'ERROR',action:'COMPOSE_SCREENS',message:'Missing Airdata token'});assert(await button.isEnabled());assert.match(await page.locator('#status').innerText(),/Missing Airdata token/);
  await button.click();assert.equal(await page.evaluate(()=>window.sent.length),2);
  await receive({type:'RESULT',action:'COMPOSE_SCREENS',created:4,reused:0,productionParity:false,postflight:{executed:true,passed:false,issues:[{check:'clipping',nodeId:'fixture'}],screenshots:[{nodeId:'fixture:1',name:'Fixture PNG (not Figma)',pngBase64:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6n0kAAAAASUVORK5CYII='}]}});assert(await button.isEnabled());
  assert.match(await page.locator('#status').innerText(),/Cần rà soát/);assert.match(await page.locator('#status').innerText(),/chưa nghiệm thu toàn bộ/);
  assert.equal(await page.locator('#artifacts a[download$=".png"]').count(),1);
  assert.equal(await page.locator('#artifacts a[download$=".json"]').count(),1);
  await button.click();assert.equal(await page.locator('#artifacts a').count(),0);
  await receive({type:'RESULT',action:'COMPOSE_SCREENS',created:0,reused:4,postflight:{executed:true,passed:true,issues:[],screenshots:[]}});
  assert.match(await page.locator('#status').innerText(),/Geometry\/linkage: đạt/);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
  console.log(`PASS: Chromium ${browser.version()}; screen-composer UI dispatch, pending state, ERROR recovery/retry, result limitations, no horizontal overflow, zero page errors.`);
  console.log('Figma transport is mocked; no canvas creation or native layout validation.');
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
