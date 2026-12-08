// Additional benchmarking only. Uses saves earned by the successful fresh run;
// these checkpoints never replace english-full-run.browser.mjs acceptance.
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const source=fileURLToPath(new URL('.',import.meta.url)),directory=path.resolve(source,'../xueli-pc-playtest');
const captured=process.env.SNOWLEY_CAPTURED_SAVES||'/workspace/artifacts/snowley-bilingual-audit/full-local';
const evidence=process.env.SNOWLEY_EVIDENCE_DIR||'/tmp/snowley-bilingual-performance';await mkdir(evidence,{recursive:true});
const acceptance=JSON.parse(await readFile(path.join(captured,'results.json'),'utf8'));
assert.equal(acceptance.passed,true);assert.equal(acceptance.freshBrowser,true);assert.equal(acceptance.saveSeeding,false);
const testedHtmlSHA256=createHash('sha256').update(await readFile(path.join(directory,'notebook-v1.html'))).digest('hex');
const server=createServer(async(req,res)=>{try{const file=path.resolve(directory,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(directory+'/'))return res.writeHead(403).end();res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.mp3')?'audio/mpeg':'application/octet-stream','Cache-Control':'no-store'}).end(await readFile(file));}catch{res.writeHead(404).end();}});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--mute-audio']}),reports=[],errors=[],languageChecks=[];
let resumedMeasurements=0;
if(process.env.SNOWLEY_RESUME_PERFORMANCE==='1'){
 const prior=JSON.parse(await readFile(path.join(evidence,'partial-results.json'),'utf8'));
 assert.equal(prior.testedHtmlSHA256,testedHtmlSHA256,'resume only measurements of the exact same game HTML');
 assert.deepEqual(prior.browserErrors,[]);reports.push(...prior.reports);languageChecks.push(...prior.languageChecks);resumedMeasurements=reports.length;
}
const scenarios=[
 {chapter:1,save:'chapter-1',queries:[['青鸟照相馆','Bluebird Photo','profile'],['青鸟照相馆','Bluebird Photo','directory']]},
 {chapter:2,save:'chapter-2',queries:[['安妮沃克','Annie Walker','NEWS-004'],['沃克面包店','Walker Bakery','NEWS-034']]},
 {chapter:3,save:'chapter-3',queries:[['诺拉贝尔','Nora Bell','hotel-fifth-floor'],['金苹果派烘焙大赛','Golden Apple Pie Baking Competition','NEWS-016']]},
 {chapter:4,save:'start-chapter-4',queries:[['初识礼','The First Meeting Rite','CH4-07'],['坦言礼','The Confession Rite','CH4-08']]},
 {chapter:5,save:'start-chapter-5',queries:[['银色袖珍录音机','silver pocket recorder','CH5-02'],['橡树街旧货店','Oak Street Secondhand Shop','CH5-03']]},
 {chapter:6,save:'start-chapter-6',queries:[['维拉陈','Vera Chen','CH6-NEWS-03'],['黑松信息服务公司','Black Pine Information Services','CH6-NEWS-02']]},
 {chapter:7,save:'start-chapter-7',queries:[['雪梨镇陨石','Snowley meteorite','CH7-NEWS-METEORITE'],['黑松农场','Black Pine Farm','CH7-NEWS-FARM']]},
 {chapter:8,save:'start-chapter-8',queries:[['王楚人 VT-107','Wang Churen VT-107','CH8-VT-107'],['静水旅馆 SH-0722','Stillwater Hotel SH-0722','CH8-SH-0722']]},
];
const p95=values=>[...values].sort((a,b)=>a-b)[Math.min(values.length-1,Math.floor(values.length*.95))]||0;
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')));
function comparableSave(save){
 const result=structuredClone(save);
 // Hydration pads old review records with empty fields. Compare every earned
 // answer and all remaining save fields, rather than serialization padding.
 for(const family of ['annie','nora','viety','matthew','vera','chapterSix'])
  result[family].reviews=Object.fromEntries(Object.entries(result[family].reviews).map(([id,fields])=>[id,Object.fromEntries(Object.entries(fields).filter(([,value])=>value!==''))]));
 // Existing hydration deduplicates previously revisited document IDs.
 result.trail=[...new Set(result.trail)];
 // The active document is authoritative; hydration mirrors it into appViews.
 if(result.appViews[result.app])result.appViews[result.app].doc=result.doc;
 return result;
}
async function dismiss(page){for(let i=0;i<12;i++){const button=page.locator('[data-dismiss-chapter-mail]:visible,[data-keep-investigating]:visible');if(!await button.count())break;await button.first().click();}const guide=page.locator('[data-guide-close]');if(await guide.isVisible().catch(()=>false))await guide.click();}
try{
 for(const scenario of scenarios){
  const storage=JSON.parse(await readFile(path.join(captured,'checkpoint-'+scenario.save+'.json'),'utf8'));
  for(const rate of [1,...[5,6,8].includes(scenario.chapter)?[4]:[]])for(const lang of ['zh','en']){
   if(reports.some(r=>r.chapter===scenario.chapter&&r.cpuRate===rate&&r.lang===lang))continue;
   const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
   // Keep the replayed countdown at its earned time. Do not install a simulated
   // Playwright clock: its animation-frame shim distorts a painting benchmark.
   if(scenario.chapter===7){const state=JSON.parse(storage['stillwater-xueli-sample:v1']);await page.addInitScript(at=>{const realNow=Date.now.bind(Date),offset=at-realNow();Date.now=()=>realNow()+offset;},state.chapterSeven.lastProgressAt);}
   await page.addInitScript(storage=>{for(const[key,value]of Object.entries(storage))localStorage.setItem(key,value);window.__measuredActions=[];window.__longTasks=[];new PerformanceObserver(list=>{for(const task of list.getEntries())window.__longTasks.push({at:task.startTime,ms:task.duration});}).observe({type:'longtask',buffered:true});const measure=(kind,target)=>{const start=performance.now();requestAnimationFrame(()=>window.__measuredActions.push({kind,target,ms:performance.now()-start}));};document.addEventListener('submit',event=>{if(event.target.id==='search-form')measure('search',document.querySelector('#query').value);},true);document.addEventListener('click',event=>{const button=event.target.closest('[data-open]');if(button)measure('open',button.dataset.open);},true);document.addEventListener('input',event=>{if(event.target.id==='query')measure('input','query');},true);},storage);
   const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate});await cdp.send('Performance.enable');
   await page.goto(`http://127.0.0.1:${server.address().port}/notebook-v1.html`);
   const before=await saved(page);await page.locator('[data-start-language]').click();await page.locator('[data-start-language]').click();const roundtrip=await saved(page);assert.deepEqual(comparableSave(roundtrip),comparableSave(before),'language roundtrip in chapter '+scenario.chapter);languageChecks.push({chapter:scenario.chapter,rate,lang,preserved:true});
   if(lang==='zh')await page.locator('[data-start-language]').click();await page.locator('[data-start-game]').click();await expect(page.locator('#root')).toBeVisible();
   const toggle=page.locator('#workspace-tabs [data-music-toggle]');if(await toggle.isVisible()&&await toggle.getAttribute('aria-pressed')==='true')await toggle.click();const effects=page.locator('[data-action=click-sound]');if(await effects.isVisible()&&await effects.getAttribute('aria-pressed')==='true')await effects.click();await dismiss(page);
   await page.locator('.desktop-icons [data-app=browser]').click();await page.waitForTimeout(300);
   const metric=result=>result.metrics.find(m=>m.name==='TaskDuration')?.value||0;
   const begin=await cdp.send('Performance.getMetrics');await page.waitForTimeout(1000);const end=await cdp.send('Performance.getMetrics');
   const actions=[];
   for(let repeat=0;repeat<3;repeat++)for(const [zh,en,id]of scenario.queries){
    await dismiss(page);const query=lang==='en'?en:zh;await page.locator('#query').fill('');await page.locator('#query').pressSequentially(query,{delay:12});await expect(page.locator('#query')).toHaveValue(query);
    let at=performance.now();await page.locator('#query').press('Enter');await expect(page.locator(`[data-open="${id}"]`)).toBeVisible();const searchMs=performance.now()-at;
    at=performance.now();await page.locator(`[data-open="${id}"]`).click();await expect(page.locator(`[data-document="${id}"]`)).toBeVisible();actions.push({query,id,repeat,searchMs,openMs:performance.now()-at});
   }
   await page.waitForTimeout(100);const runtime=await page.evaluate(()=>({measured:window.__measuredActions,longTasks:window.__longTasks}));
   const opens=runtime.measured.filter(e=>e.kind==='open').map(e=>e.ms),queries=runtime.measured.filter(e=>e.kind==='search').map(e=>e.ms),inputs=runtime.measured.filter(e=>e.kind==='input').map(e=>e.ms);
   const report={chapter:scenario.chapter,lang,cpuRate:rate,idleMainThreadMs:1000*(metric(end)-metric(begin)),openPaintP95:p95(opens),searchPaintP95:p95(queries),inputPaintP95:p95(inputs),maxLongTaskMs:Math.max(0,...runtime.longTasks.map(t=>t.ms)),actions,...runtime};
   // End-to-end waits include Playwright input/painting overhead. A return of
   // the former multi-second synchronous stall must fail this benchmark.
   assert.ok(report.openPaintP95<(rate===1?400:1200),JSON.stringify(report));assert.ok(report.searchPaintP95<(rate===1?300:1000),JSON.stringify(report));assert.ok(report.inputPaintP95<(rate===1?150:500),JSON.stringify(report));assert.ok(actions.every(a=>a.openMs<2500&&a.searchMs<2500));
   reports.push(report);await writeFile(path.join(evidence,'partial-results.json'),JSON.stringify({passed:false,inProgress:true,testedHtmlSHA256,reports,languageChecks,browserErrors:errors},null,2)+'\n');console.log(JSON.stringify({chapter:scenario.chapter,lang,rate,openP95:report.openPaintP95,searchP95:report.searchPaintP95,inputP95:report.inputPaintP95}));await context.close();
  }
 }
 assert.equal(reports.length,22);assert.deepEqual(errors,[]);await writeFile(path.join(evidence,'results.json'),JSON.stringify({passed:true,testedHtmlSHA256,resumedMeasurements,checkpointProvenance:'Actual successful fresh English run; no fabricated progress',primaryAcceptance:urlFrom(acceptance),reports,languageChecks,browserErrors:errors},null,2)+'\n');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
function urlFrom(acceptance){return acceptance.url;}
