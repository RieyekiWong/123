import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chapterSixFixture,correctHotelAnswers} from './chapter-six-fixtures.mjs';
import {submitChapterSix} from './chapter-six-model.js';
import {CHAPTER_MAIL,chapterVerified} from './chapter-mail.js';
import {openDocument} from './chapter-model.js';
import * as Seven from './chapter-seven-model.js';
const base=fileURLToPath(new URL('.',import.meta.url));
const directory=path.resolve(base,'../xueli-pc-playtest');
const evidence=process.env.SNOWLEY_EVIDENCE_DIR||'/tmp/snowley-ch7-pace-browser';await mkdir(evidence,{recursive:true});
const prefix='snowley-chapter-seven-pace-playtest:',key=prefix+'game:v1',timingKey=key+':chapter-seven-scene-timing';
let server=null;
if(!process.env.SNOWLEY_PUBLIC_URL){server=createServer(async(req,res)=>{try{const file=path.resolve(directory,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(directory+'/'))return res.writeHead(403).end();res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.mp3')?'audio/mpeg':'application/octet-stream','Cache-Control':'no-store'}).end(await readFile(file));}catch{res.writeHead(404).end();}});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));}
const url=process.env.SNOWLEY_PUBLIC_URL||`http://127.0.0.1:${server.address().port}/chapter7.html`;
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--mute-audio']});
const checks=[],normalRuns=[],recoveryRuns=[],errors=[],resourceErrors=[];let current;
function seed(lang,at,part='idle'){
 let s=chapterSixFixture();Object.assign(s.chapterSix.draft,correctHotelAnswers);s=submitChapterSix(s).state;
 s=Seven.revealChapterSevenApps(Seven.startChapterSevenCountdown(Seven.enterChapterSeven(s,at),at),at);
 Object.assign(s,{lang,introSeen:true,workspace:'computer',remoteConnected:true,remoteOpeningRead:true,clickSound:false});
 Object.assign(s.chapterSeven,{openingPresented:true,openingNotified:true,desktopPresented:true,ggAnnounced:true,ggPresentedAt:at});
 for(const id of Object.keys(CHAPTER_MAIL))if(chapterVerified(s,id))s.chapterMail[id]={announced:true,read:true};
 for(const id of ['CH7-NEWS-METEORITE','CH7-NEWS-FARM','CH7-NEWS-NORTH-RIDGE'])s=openDocument(s,id);
 if(part==='idle')return s;
 s=Seven.beginChapterSevenEncounter(s,'Stephen Dylan',at);
 if(part==='open')return s;
 s=Seven.openChapterSevenDropdown(s,{automatic:true});if(part==='choose')return s;
 s=Seven.automaticChapterSevenChoice(s,2,{automatic:true,now:at});const text=Seven.chapterSevenSpecialText(lang);
 for(let i=0;i<(part==='prompt'?2:text.prompt.length);i++)s=Seven.advanceChapterSevenTyping(s,{automatic:true,now:at});
 if(['prompt','prompt-hold','move-focus','wait-focus'].includes(part))return s;
 s=Seven.focusChapterSevenTyping(s,{automatic:true,now:at});
 for(let i=0;i<(part==='answer'?3:text.answer.length);i++)s=Seven.advanceChapterSevenTyping(s,{automatic:true,now:at});
 return s;
}
const saved=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
const frame=page=>page.evaluate(key=>JSON.parse(sessionStorage.getItem(key)||'null'),timingKey);
async function visit(state,{clock=false}={}){
 const context=await browser.newContext({viewport:{width:1440,height:1000},ignoreHTTPSErrors:true}),page=await context.newPage();current=page;page.setDefaultTimeout(15000);page.setDefaultNavigationTimeout(60000);
 page.on('pageerror',error=>errors.push(error.message));page.on('response',r=>{if(r.status()>=400)resourceErrors.push({status:r.status(),url:r.url()});});
 if(clock){const at=Date.now();await page.clock.install({time:new Date(at)});await page.clock.pauseAt(new Date(at+50));}
 await page.addInitScript(({key,state,timingKey})=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));
  for(const name of ['stillwater-xueli-sample:v1','stillwater-xueli-chat:v1','stillwater-xueli-guide:v1','snowley-music:v1'])if(!localStorage.getItem(name))localStorage.setItem(name,'production sentinel');
  window.__paceEvents=[];window.__pacePoints=[];let lastStage=null,lastPrompt='',lastAnswer='',expanded=false,focused=false,biography=false;
  function sample(){
   const now=performance.now(),ui=JSON.parse(sessionStorage.getItem(timingKey)||'null'),scene=document.querySelector('.chapter-seven-scene'),pointer=document.querySelector('.chapter-seven-second-cursor');
   if(ui&&ui.stage!==lastStage){lastStage=ui.stage;window.__paceEvents.push({kind:'stage',stage:ui.stage,at:now});}
   if(scene&&!scene.hidden){
    const open=scene.querySelector('[data-ch7-dropdown]')?.getAttribute('aria-expanded')==='true';if(open&&!expanded){expanded=true;window.__paceEvents.push({kind:'expanded',at:now});}
    const field=scene.querySelector('[data-ch7-typed-answer]');
    if(field){const prompt=scene.querySelector('#chapter-seven-special-prompt').textContent;if(prompt!==lastPrompt){lastPrompt=prompt;window.__paceEvents.push({kind:'prompt',text:prompt,at:now});}if(field.value!==lastAnswer){lastAnswer=field.value;window.__paceEvents.push({kind:'answer',text:field.value,at:now});}if(field.parentElement.classList.contains('typing-active')&&!focused){focused=true;window.__paceEvents.push({kind:'focused',at:now});}}
    if(pointer&&!pointer.hidden){const box=pointer.getBoundingClientRect();window.__pacePoints.push({at:now,x:box.x,y:box.y,stage:ui?.stage});}
   }
   if(document.querySelector('[data-document="CH7-DYLAN-BIOGRAPHY"]')&&!biography){biography=true;window.__paceEvents.push({kind:'biography',at:now});}
   requestAnimationFrame(sample);
  }requestAnimationFrame(sample);
 },{key,state,timingKey});
 await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('[data-start-game]').click({force:clock});return page;
}
async function advanceUntil(page,predicate,limit=22000){for(let ms=0;ms<=limit;ms+=50){if(await predicate())return;await page.clock.runFor(50);}throw Error('timed scene condition was not reached');}
async function invariants(page,deadline){const s=await saved(page);assert.equal(s.chapterSeven.deadlineAt,deadline);assert.equal(s.chapterSeven.phase,'complete');assert.equal(s.chapterSeven.biographyOpened,true);assert.deepEqual(s.chapterSeven.automaticChoices,[{question:1,index:2}]);for(const name of ['stillwater-xueli-sample:v1','stillwater-xueli-chat:v1','stillwater-xueli-guide:v1','snowley-music:v1'])assert.equal(await page.evaluate(key=>localStorage.getItem(key),name),'production sentinel');}
try{
 for(const lang of ['zh','en']){
  const state=seed(lang,Date.now()),deadline=state.chapterSeven.deadlineAt,page=await visit(state);
  await page.locator('.desktop-icons [data-app=browser]').click();await page.locator('#query').fill(lang==='en'?'Stephen Dylan':'斯蒂芬·迪伦');const began=Date.now();await page.locator('#query').press('Enter');await expect(page.locator('.chapter-seven-scene')).toBeVisible();
  await expect(page.locator('.chapter-seven-scene [data-ch7-dropdown] option:not([value=""])')).toHaveCount(5);
  const blocked=await page.evaluate(key=>{const before=localStorage.getItem(key);document.querySelector('[data-ch7-dropdown]').click();document.querySelector('.chapter-seven-scene').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));return {unchanged:localStorage.getItem(key)===before,inert:document.querySelector('#root').inert};},key);assert.equal(blocked.unchanged,true);assert.equal(blocked.inert,true);
  await expect(page.locator('[data-document="CH7-DYLAN-BIOGRAPHY"]')).toBeVisible({timeout:30000});await invariants(page,deadline);
  const result=await page.evaluate(()=>({events:__paceEvents,points:__pacePoints})),text=Seven.chapterSevenSpecialText(lang);
  const event=(kind,predicate=()=>true)=>result.events.find(e=>e.kind===kind&&predicate(e));
  const start=name=>event('stage',e=>e.stage===name).at;
  for(const action of ['open','choose','focus'])assert.ok(start('wait-'+action)-start('move-'+action)>=950&&start('wait-'+action)-start('move-'+action)<1200,JSON.stringify(result.events));
  assert.ok(event('expanded').at-start('wait-open')>=480);
  assert.ok(start('prompt')-start('wait-choose')>=480);
  assert.ok(event('focused').at-start('wait-focus')>=480);
  const prompt=result.events.filter(e=>e.kind==='prompt'),answer=result.events.filter(e=>e.kind==='answer');
  assert.equal(prompt.at(-1).text,text.prompt);assert.equal(answer.at(-1).text,text.answer);
  for(const list of [prompt,answer])for(let i=0;i<list.length;i++){assert.equal(list[i].text.length,i+1);if(i)assert.ok(list[i].at-list[i-1].at>=60);}
  assert.ok(start('move-focus')-prompt.at(-1).at>=1150);assert.ok(event('biography').at-answer.at(-1).at>=2450);
  for(const action of ['open','choose','focus']){const points=result.points.filter(p=>p.stage==='move-'+action);assert.ok(points.length>=25);let max=0;for(let i=1;i<points.length;i++)max=Math.max(max,Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y));assert.ok(max<85,'cursor teleported: '+max);}
  assert.ok(Date.now()-began>10000);assert.equal(await page.locator('#root').evaluate(el=>el.inert),false);
  await page.screenshot({path:path.join(evidence,'biography-'+lang+'.png')});
  const metrics={language:lang,totalMs:event('biography').at-start('move-open'),promptHoldMs:start('move-focus')-prompt.at(-1).at,answerHoldMs:event('biography').at-answer.at(-1).at,moveDurations:['open','choose','focus'].map(action=>start('wait-'+action)-start('move-'+action)),events:result.events};normalRuns.push(metrics);console.log(JSON.stringify({normal:lang,totalMs:metrics.totalMs,promptHoldMs:metrics.promptHoldMs,answerHoldMs:metrics.answerHoldMs}));
  await page.reload();await page.locator('[data-start-game]').click();await expect(page.locator('[data-document="CH7-DYLAN-BIOGRAPHY"]')).toBeVisible();await invariants(page,deadline);await page.context().close();
 }
 checks.push('Both languages run the complete search-driven encounter in real time: three smooth 1000ms moves, 500ms click holds, individual characters, 1200ms and 2500ms sentence holds, control lock, biography, unchanged countdown and no replay');
 const cases=[['open','move-open'],['open','wait-open'],['choose','move-choose'],['prompt','prompt'],['prompt-hold','prompt-hold'],['move-focus','move-focus'],['wait-focus','wait-focus'],['answer','answer'],['answer-hold','answer-hold']];
 for(const lang of ['zh','en'])for(const [part,stage]of cases){
  console.log('Refresh case',lang,part,stage);
  const state=seed(lang,Date.now(),part),deadline=state.chapterSeven.deadlineAt,page=await visit(state,{clock:true});
  await advanceUntil(page,async()=>((await frame(page))?.stage===stage));await page.clock.runFor(stage.startsWith('move-')?400:100);
  const before=await saved(page),snapshot=await frame(page);await page.reload();await page.clock.runFor(4000);await page.locator('[data-start-game]').click({force:true});await page.clock.runFor(50);
  const restored=await saved(page),resumed=await frame(page);
  assert.equal(restored.chapterSeven.deadlineAt,deadline);assert.deepEqual(restored.chapterSeven.automaticChoices,before.chapterSeven.automaticChoices);assert.equal(resumed.stage,snapshot.stage);assert.ok(resumed.elapsed<=snapshot.elapsed+200,'reload skipped a wait');
  if(stage==='answer-hold'){await page.clock.runFor(1000);assert.equal((await saved(page)).chapterSeven.phase,'question-2');}
  await page.clock.runFor(25000);await expect(page.locator('[data-document="CH7-DYLAN-BIOGRAPHY"]')).toBeVisible();await invariants(page,deadline);
  recoveryRuns.push({language:lang,part,stage,passed:true});await page.context().close();
 }
 checks.push('18 refresh cases preserve movement, click waiting, partial prompt, prompt pause, focus, partial answer and final hold without duplicated actions or a reset deadline');
 for(const lang of ['zh','en'])for(const part of ['prompt','answer','answer-hold']){
  console.log('Language-switch case',lang,part);
  const state=seed(lang,Date.now(),part),deadline=state.chapterSeven.deadlineAt,page=await visit(state,{clock:true});await page.clock.runFor(150);
  const before=await saved(page);await page.reload();await page.locator('[data-start-language]').click({force:true});await page.locator('[data-start-game]').click({force:true});await page.clock.runFor(50);
  const switched=await saved(page);assert.notEqual(switched.lang,lang);assert.equal(switched.chapterSeven.phase,'question-2');assert.equal(switched.chapterSeven.deadlineAt,deadline);assert.deepEqual(switched.chapterSeven.automaticChoices,before.chapterSeven.automaticChoices);
  await page.clock.runFor(25000);await expect(page.locator('[data-document="CH7-DYLAN-BIOGRAPHY"]')).toBeVisible();await invariants(page,deadline);recoveryRuns.push({language:lang,part,languageSwitch:true,passed:true});await page.context().close();
 }
 checks.push('Six refresh-and-language-switch cases retain unfinished typing or the final pause without deadlock, early completion or repeated selections');
 assert.deepEqual(errors,[]);assert.deepEqual(resourceErrors,[]);await writeFile(path.join(evidence,'results.json'),JSON.stringify({passed:true,url,checks,normalRuns,recoveryRuns,browserErrors:errors,resourceErrors},null,2)+'\n');console.log(JSON.stringify({passed:true,normalRuns:normalRuns.length,recoveryRuns:recoveryRuns.length,browserErrors:errors},null,2));
}catch(error){if(current&&!current.isClosed())await current.screenshot({path:path.join(evidence,'failure.png')}).catch(()=>{});await writeFile(path.join(evidence,'failure.json'),JSON.stringify({message:error.message,checks,normalRuns,recoveryRuns,browserErrors:errors,resourceErrors},null,2)+'\n');throw error;}
finally{await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}
