// Real clicks against the built game; use identical saved checkpoints before/after.
import {chromium,expect} from '@playwright/test';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {fresh,openDocument,SAVE_KEY} from './chapter-model.js';
import {CHAT_KEY} from './desktop-shell.js';
import {chapterFourFixture,terminalFixture} from './chapter-five-fixtures.mjs';
import {chapterSixFixture} from './chapter-six-fixtures.mjs';
import {CHAPTER_MAIL,chapterVerified} from './chapter-mail.js';
const base=fileURLToPath(new URL('.',import.meta.url)),directory=process.env.SNOWLEY_PREVIEW_DIR||path.resolve(base,'../xueli-pc-playtest');
const evidence=process.env.SNOWLEY_EVIDENCE_DIR||'/tmp/snowley-performance';await mkdir(evidence,{recursive:true});
const ctx=vm.createContext({});for(const file of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','chapter-eight-copy.js','messenger-story.js'])vm.runInContext(await readFile(path.resolve(base,file),'utf8'),ctx);
function chatSeed(state){
 const chat=JSON.parse(JSON.stringify(ctx.StillwaterChatModel.fresh()));chat.story.request='accepted';chat.ui.conversation='wcr_new';chat.story.opening.elapsed=86400000;chat.story.opening.queue=[];chat.elapsed=chat.wallElapsed=2000000;chat.messages=[];
 chat.story.delivered=Object.keys(CHAPTER_MAIL).filter(id=>chapterVerified(state,id)).map(id=>CHAPTER_MAIL[id].batch);
 for(const id of chat.story.delivered)for(const key of ctx.StillwaterStoryData.batches[id]?.keys||[])chat.messages.push({id:'m'+(++chat.counter),kind:'story',key,conversation:ctx.StillwaterStoryData.messages[key].room,at:Date.now()});return chat;
}
const server=createServer(async(req,res)=>{try{const file=path.resolve(directory,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(directory)){res.writeHead(403).end();return;}const bytes=await readFile(file);res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream','Cache-Control':'no-store'}).end(bytes);}catch{res.writeHead(404).end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});const reports=[],errors=[];
const scenarios=[
 {chapter:1,seed:()=>openDocument(fresh(),'note'),queries:[['青鸟照相馆','profile'],['青鸟照相馆','directory']]},
 {chapter:4,seed:chapterFourFixture,queries:[['初识礼','CH4-07'],['坦言礼','CH4-08']]},
 {chapter:5,seed:terminalFixture,queries:[['银色袖珍录音机','CH5-02'],['橡树街旧货店','CH5-03']]},
 {chapter:6,seed:chapterSixFixture,queries:[['维拉·陈','CH6-NEWS-03'],['黑松信息服务公司','CH6-NEWS-02']]},
];
const metric=(result,name)=>result.metrics.find(m=>m.name===name)?.value||0;
function hottest(profile){const nodes=new Map(profile.nodes.map(n=>[n.id,n])),times=new Map();for(let i=0;i<(profile.samples||[]).length;i++){const id=profile.samples[i];times.set(id,(times.get(id)||0)+(profile.timeDeltas?.[i]||1000));}return [...times].map(([id,us])=>({function:nodes.get(id)?.callFrame.functionName||'(anonymous)',line:(nodes.get(id)?.callFrame.lineNumber||0)+1,selfMs:Math.round(us/1000)})).sort((a,b)=>b.selfMs-a.selfMs).slice(0,12);}
try {for(const scenario of scenarios){
 const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
 const seed=scenario.seed();Object.assign(seed,{introSeen:true,workspace:'computer',remoteConnected:true,remoteOpeningRead:true,app:'desktop',doc:null,clickSound:false});
 for(const id of Object.keys(CHAPTER_MAIL))if(chapterVerified(seed,id))seed.chapterMail[id]={announced:true,read:true};
 await page.addInitScript(({key,chatKey,state,chat})=>{
  localStorage.setItem(key,JSON.stringify(state));localStorage.setItem(chatKey,JSON.stringify(chat));localStorage.setItem('snowley-music:v1',JSON.stringify({schema:1,enabled:false,volume:.25}));
  window.__clickPaint=[];window.__longTasks=[];new PerformanceObserver(list=>{for(const entry of list.getEntries())window.__longTasks.push({start:entry.startTime,duration:entry.duration});}).observe({type:'longtask',buffered:true});
  document.addEventListener('click',event=>{const button=event.target.closest('[data-open],[data-app],[data-workspace]');if(!button)return;const start=performance.now(),action=button.dataset.open||button.dataset.app||button.dataset.workspace;requestAnimationFrame(()=>window.__clickPaint.push({action,ms:performance.now()-start}));},true);
 },{key:SAVE_KEY,chatKey:CHAT_KEY,state:seed,chat:chatSeed(seed)});
 const cdp=await context.newCDPSession(page);await cdp.send('Performance.enable');await cdp.send('Profiler.enable');await cdp.send('Profiler.start');
 await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);await page.locator('[data-start-game]').click({timeout:90000});await page.locator('[data-workspace=chat]').click({timeout:90000});await page.locator('[data-workspace=computer]').click({timeout:90000});
 const before=await cdp.send('Performance.getMetrics');await page.waitForTimeout(1800);const after=await cdp.send('Performance.getMetrics');
 const idle={windowMs:Math.round((metric(after,'Timestamp')-metric(before,'Timestamp'))*1000),mainThreadMs:Math.round((metric(after,'TaskDuration')-metric(before,'TaskDuration'))*1000)};
 const actions=[];await page.locator('.desktop-icons [data-app=browser]').click({timeout:90000});
 for(const [query,id]of scenario.queries){await page.locator('#query').fill(query);const start=Date.now();await page.locator('#query').press('Enter',{timeout:90000});await expect(page.locator(`[data-open="${id}"]`)).toBeVisible({timeout:90000});const searchMs=Date.now()-start;const opened=Date.now();await page.locator(`[data-open="${id}"]`).click({timeout:90000});await expect(page.locator(`[data-document="${id}"]`)).toBeVisible({timeout:90000});actions.push({id,searchMs,openMs:Date.now()-opened});}
 await page.waitForTimeout(150);const profile=(await cdp.send('Profiler.stop')).profile;const runtime=await page.evaluate(()=>({clickToPaint:window.__clickPaint,longTasks:window.__longTasks}));
 const report={chapter:scenario.chapter,idle,actions,...runtime,hottest:hottest(profile)};reports.push(report);await writeFile(path.join(evidence,`chapter-${scenario.chapter}.cpuprofile`),JSON.stringify(profile));console.log(JSON.stringify(report));await context.close();
 }
 await writeFile(path.join(evidence,'results.json'),JSON.stringify({reports,browserErrors:errors},null,2)+'\n');if(errors.length)throw new Error(errors.join('\n'));
}finally {await browser.close();await new Promise(resolve=>server.close(resolve));}
