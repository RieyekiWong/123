// Run after build-playtest.mjs. Uses a loopback-only disposable static server.
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {SAVE_KEY} from './chapter-model.js';
import {CHAT_KEY} from './desktop-shell.js';
import {CHAPTER_MAIL,chapterVerified} from './chapter-mail.js';
import {chapterEightFixture,chapterEightQueries,chapterEightLetterFixture} from './chapter-eight-fixtures.mjs';
import {chapterSevenArchiveFixture} from './chapter-seven-fixtures.mjs';
import * as Seven from './chapter-seven-model.js';
import {CHAPTER_EIGHT_DOCUMENTS as docs} from './chapter-eight-data.js';
const base=fileURLToPath(new URL('.',import.meta.url));
const directory=path.resolve(process.env.SNOWLEY_PREVIEW_DIR||path.join(base,'../xueli-pc-playtest'));
const evidence=path.resolve(process.env.SNOWLEY_EVIDENCE_DIR||'/tmp/snowley-chapter-eight-browser');
await mkdir(evidence,{recursive:true});
const server=createServer(async(req,res)=>{
 try{const file=path.resolve(directory,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(directory+path.sep)){res.writeHead(403).end();return;}
  const bytes=await readFile(file),type={'.html':'text/html; charset=utf-8','.mp3':'audio/mpeg','.wav':'audio/wav','.json':'application/json'}[path.extname(file)]||'application/octet-stream';res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'}).end(bytes);
 }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url=`http://127.0.0.1:${server.address().port}/index.html`;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const failures=[],checks=[];const originalPush=checks.push.bind(checks);checks.push=value=>{console.log(value);return originalPush(value);};let current;
const ctx=vm.createContext({});for(const name of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','chapter-eight-copy.js','messenger-story.js'])vm.runInContext(readFileSync(new URL(name,import.meta.url),'utf8'),ctx);
function chatSeed(reconnected=true){
 const record=JSON.parse(JSON.stringify(ctx.StillwaterChatModel.fresh()));record.story.request='accepted';record.ui.conversation='wcr_new';record.story.delivered=Object.keys(ctx.StillwaterStoryData.batches).filter(id=>!id.startsWith('xueli.chapter-08-')||reconnected&&id==='xueli.chapter-08-reconnect');record.story.opening.queue=[];record.story.opening.elapsed=86400000;record.elapsed=record.wallElapsed=2000000;record.messages=[];for(const id of record.story.delivered)for(const key of ctx.StillwaterStoryData.batches[id].keys)record.messages.push({id:'m'+(++record.counter),kind:'story',key,conversation:ctx.StillwaterStoryData.messages[key].room,at:Date.now()});
 return record;
}
async function pageFor(state,{reconnected=true,endingEvents=false}={}){
 if(reconnected&&state.chapterSeven.resolution==='recovered')state.chapterSeven.invitation.recoveryNotified=true;
 for(const id of Object.keys(CHAPTER_MAIL))if(chapterVerified(state,id))state.chapterMail[id]={announced:true,read:true};
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();current=page;
 page.on('pageerror',error=>failures.push(error.message));
 await page.clock.install();
 await page.addInitScript(({key,chatKey,state,chat,endingEvents})=>{
  if(!localStorage.getItem(key)){localStorage.setItem(key,JSON.stringify(state));localStorage.setItem(chatKey,JSON.stringify(chat));localStorage.setItem('snowley-music:v1',JSON.stringify({schema:1,enabled:false,volume:.25}));}
  if(endingEvents){window.__endingEvents=[];for(const name of ['snowley:true-ending','snowley:bad-ending'])window.addEventListener(name,e=>window.__endingEvents.push({name,detail:e.detail}));}
 },{key:SAVE_KEY,chatKey:CHAT_KEY,state,chat:chatSeed(reconnected),endingEvents});
 await page.goto(url);await enterGame(page);await expect(page.locator('#root')).toBeAttached();await page.evaluate(()=>{const original=StillwaterChatOpening.advance;StillwaterChatOpening.advance=(state,dt,...args)=>original(state,dt*100,...args);});return page;
}
const enterGame=page=>page.locator('[data-start-game]').click();
const saved=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE_KEY);
async function app(page,id){await page.locator(`.desktop-icons [data-app="${id}"]`).click();}
async function query(page,text,id){await page.locator('#query').fill(text);await page.locator('#query').press('Enter');if(id)await expect(page.locator(`.search-result [data-open="${id}"]`)).toBeVisible();else await expect(page.locator('.chapter-eight-results .search-result')).toHaveCount(0);}
async function language(page){await page.locator('#workspace-tabs [data-case-language]').click();}
async function openRecord(page,id,lang='zh'){
 await page.locator(`.search-result [data-open="${id}"]`).click();await expect(page.locator(`.reader[data-document="${id}"]`)).toBeVisible();
 assert.deepEqual(await page.locator('.reader .article-body').locator(':scope > p, :scope > h2').allTextContents(),docs.find(doc=>doc.id===id).paragraphs[lang]);
}
async function ending(page,choice,{waitMs=7000}={}){
 await page.evaluate(()=>{if(window.__acceleratedChapterEightChat)return;window.__acceleratedChapterEightChat=true;const original=StillwaterChatOpening.advance;StillwaterChatOpening.advance=(state,dt,...args)=>original(state,dt*100,...args);});
 for(const id of choice)await page.locator(`[data-ch8-identity="${id}"]`).check();
 await page.locator('#chapter-eight-identity-form button[type=submit]').click();
 await expect(page.locator('#wechat-host')).toBeVisible();await page.clock.runFor(waitMs);
}
try{
 let page;
 if(!process.env.SNOWLEY_CHECKPOINT_ONLY){
 const freshContext=await browser.newContext({viewport:{width:1440,height:1000}});page=await freshContext.newPage();current=page;page.on('pageerror',error=>failures.push(error.message));await page.clock.install();
 await page.addInitScript(()=>localStorage.setItem('snowley-music:v1',JSON.stringify({schema:1,enabled:false,volume:.25})));
 await page.goto(url);await enterGame(page);await expect(page.locator('.opening-intro')).toBeVisible();await page.locator('.intro-skip').click();
 await page.evaluate(()=>{const original=StillwaterChatOpening.advance;StillwaterChatOpening.advance=(state,dt,...args)=>original(state,dt*100,...args);});await page.clock.runFor(6000);
 await expect(page.locator('.remote-connection-card [data-connect-remote]')).toBeDisabled();
 await page.locator('[data-chat-action=people]').click();await page.locator('[data-accept-friend]').click();await page.clock.runFor(6000);
 await expect(page.locator('[data-story-key="xueli.accepted.14"]')).toContainText('去查看旧电脑吧');assert.equal((await saved(page)).remoteOpeningRead,true);await page.locator('[data-chat-room=gg]').click();
 await page.locator('.remote-connection-card [data-connect-remote]').click();await page.clock.runFor(500);await app(page,'files');await page.locator('button[data-folder=personal]').click();await page.locator('[data-file=note]').click();await app(page,'browser');await query(page,'青鸟照相馆','profile');await page.locator('.search-result [data-open=profile]').click();
 const photoCopy=JSON.parse(readFileSync(new URL('handoff/chapter-01/photo-print-continuity.json',import.meta.url),'utf8'));
 await expect(page.locator('.reader .article-body > p').nth(3)).toHaveText(photoCopy.after.zh);assert.equal((await saved(page)).casebookChapter,1);await expect(page.locator('[data-case-chapter="8"]')).toHaveCount(0);
 await page.locator('[data-workspace=chat]').click();await page.locator('#workspace-tabs [data-case-language]').click();await page.locator('[data-workspace=computer]').click();await page.clock.runFor(500);await expect(page.locator('.reader .article-body > p').nth(3)).toHaveText(photoCopy.after.en);
 checks.push('full game starts at Intro, requires the accepted/read mystery opening before the computer, and displays the exact revised Bluebird paragraph in Chinese and English via real WeChat language switching');await freshContext.close();
 page=await pageFor(chapterEightFixture(),{reconnected:false});
 await expect(page.locator('#wechat-host')).toBeVisible();await expect(page.locator('[data-workspace=computer]')).toBeDisabled();
 await page.clock.runFor(6000);await expect(page.locator('[data-story-key="xueli.chapter-08-reconnect.8"]')).toBeVisible();await expect(page.locator('[data-workspace=computer]')).toBeEnabled();
 const count=await page.locator('[data-story-key^="xueli.chapter-08-reconnect."]').count();assert.equal(count,9);
 await page.reload();await enterGame(page);await page.clock.runFor(5000);assert.equal(await page.locator('[data-story-key^="xueli.chapter-08-reconnect."]').count(),9);
 await page.locator('[data-workspace=computer]').click();await page.clock.runFor(500);
 await expect(page.locator('.upgraded-search-art .search-upgrade-star')).toBeVisible();await expect(page.locator('.guide-launcher')).toBeHidden();
 await app(page,'files');assert.equal(await page.locator('.folder-card').first().getAttribute('data-folder'),'important');await page.locator('button[data-folder=important]').click();assert.ok((await page.locator('.file-row').allTextContents()).some(text=>text.includes('位铁人体意识接入实验记录')));
 await app(page,'casebook');await expect(page.locator('.notebook-panel [data-ch8-question],.window-content [data-ch8-question]')).toHaveCount(0);
 checks.push('reconnect once, gold icon, important folder first, blank initial notebook');await page.context().close();

 page=await pageFor(chapterEightFixture(),{endingEvents:true});await app(page,'browser');
 await query(page,'王楚人 VT-107','CH8-VT-107');await expect(page.locator('#root')).toBeVisible();await page.clock.runFor(5000);
 let chat=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),CHAT_KEY);assert.equal(chat.messages.filter(m=>m.key?.startsWith('xueli.chapter-08-praise.')).length,8);assert.equal(chat.messages.some(m=>m.key?.startsWith('xueli.chapter-08-tutorial.')),false);
 await page.reload();await enterGame(page);await page.clock.runFor(3000);assert.equal((await saved(page)).chapterEight.guidance,'praise');
 await query(page,'位铁');await page.reload();await enterGame(page);assert.equal((await saved(page)).chapterEight.guidance,'praise');assert.equal((await saved(page)).chapterMail['chapter-08-tutorial'],undefined);
 for(const [queryText,id]of chapterEightQueries){
  await query(page,queryText,id);assert.equal(await page.locator('.chapter-eight-results .search-result').count(),1);await openRecord(page,id);
  assert.equal((await saved(page)).chapterEight.letterRead,false);
  await language(page);assert.deepEqual(await page.locator('.reader .article-body').locator(':scope > p, :scope > h2').allTextContents(),docs.find(doc=>doc.id===id).paragraphs.en);await language(page);
  await expect(page.locator('[data-ch8-question]')).toHaveCount(0);
  if(id==='CH8-VT-107'){
   await app(page,'files');assert.equal(await page.locator('.folder-card').first().getAttribute('data-folder'),'important');await page.locator('button[data-folder=internal-archive]').click();await expect(page.locator('.file-row')).toHaveCount(1);await page.locator('[data-file="CH8-VT-107"]').click();
   await page.locator('.window-content').evaluate(el=>{el.scrollTop=200;el.dispatchEvent(new Event('scroll'));});await app(page,'browser');await page.reload();await enterGame(page);await app(page,'files');await expect(page.locator('[data-document="CH8-VT-107"]')).toBeVisible();assert.ok(await page.locator('.window-content').evaluate(el=>el.scrollTop)>=190);
   await page.locator('[data-action=back-to-index]').click();await page.locator('[data-action=folder-home]').click();await expect(page.locator('button[data-folder=private-letters]')).toHaveCount(0);await app(page,'browser');
  }
 }
 checks.push('14 real searches and document opens, exact Chinese and English rendering, no premature question');
 assert.equal((await saved(page)).chapterEight.discovered.length,14);
 await page.evaluate(()=>{SnowleyMusic.setEnabled(true);SnowleyMusic.setVolume(.31);SnowleyMusic.unlock();});
 await expect.poll(()=>page.evaluate(()=>SnowleyMusic.getState().currentId)).toBe('tired');assert.equal(await page.locator('#global-music-player').count(),1);await expect.poll(()=>page.evaluate(()=>document.querySelector('#global-music-player').readyState),{timeout:10000}).toBeGreaterThanOrEqual(2);await expect.poll(()=>page.evaluate(()=>SnowleyMusic.getState().status)).toBe('playing');assert.equal(await page.evaluate(()=>SnowleyMusic.getState().mode),'specific');
 await page.clock.runFor(1000);const position=await page.evaluate(()=>SnowleyMusic.getState().position);await language(page);assert.equal(await page.evaluate(()=>SnowleyMusic.getState().mode),'specific');assert.ok(await page.evaluate(()=>SnowleyMusic.getState().position)>=position);await language(page);
 await page.evaluate(()=>{SnowleyMusic.setPaused(true);});assert.equal(await page.evaluate(()=>SnowleyMusic.getState().status),'paused');await page.evaluate(()=>{SnowleyMusic.setPaused(false);SnowleyMusic.setEnabled(false);});
 await page.locator('.reader .article-body > :last-child').scrollIntoViewIfNeeded();await page.clock.runFor(500);await expect(page.locator('.notebook-panel [data-ch8-question]')).toBeVisible();
 assert.equal((await saved(page)).chapterEight.letterRead,true);await page.screenshot({path:path.join(evidence,'letter-and-identity-zh.png')});
 await expect(page.locator('#chapter-mail-notice')).toBeHidden();
 await language(page);await expect(page.locator('[data-ch8-question]')).toContainText('Who is ??? really?');await page.screenshot({path:path.join(evidence,'letter-and-identity-en.png')});await language(page);
 await app(page,'casebook');await app(page,'files');assert.equal(await page.locator('.folder-card').first().getAttribute('data-folder'),'important');await page.locator('button[data-folder=internal-archive]').click();await expect(page.locator('.file-row')).toHaveCount(13);await page.locator('[data-action=folder-home]').click();await page.locator('button[data-folder=private-letters]').click();await expect(page.locator('.file-row')).toHaveCount(1);await page.locator('[data-file="CH8-SYS-1022"]').click();
 await expect(page.locator('[data-document="CH8-SYS-1022"]')).toBeVisible();assert.equal(await page.evaluate(()=>SnowleyMusic.getState().currentId),'tired');assert.equal(await page.evaluate(()=>SnowleyMusic.getState().mode),'specific');await page.screenshot({path:path.join(evidence,'private-letter-files.png')});await app(page,'casebook');await expect(page.locator('[data-ch8-question]')).toBeVisible();
 checks.push('opened internal records are archived, file-reader scroll survives refresh, Important files stays first, and only the finished letter enters Private letters with Tired');
 const first=page.locator('[data-ch8-identity=annie]'),second=page.locator('[data-ch8-identity=nora]');await first.check();await second.check();await expect(first).toBeChecked();await expect(second).toBeChecked();await first.uncheck();await second.uncheck();await expect(page.locator('#chapter-eight-identity-form button[type=submit]')).toBeDisabled();
 await page.reload();await enterGame(page);await expect(page.locator('[data-ch8-question]')).toBeVisible();assert.equal((await saved(page)).chapterEight.selection.length,0);
 checks.push('Tired through singleton, mute/volume/pause retained, letter end opens standard notebook, circular independent toggles, refresh');
 await ending(page,['annie']);await expect(page.locator('.chapter-ending-screen')).toBeVisible();await expect(page.locator('.chapter-ending-screen')).toContainText('BAD END 2');await expect(page.locator('.chapter-ending-screen')).toContainText('被遗忘的人');
 assert.equal(await page.locator('[data-story-key^="xueli.chapter-08-bad2."]').count(),18);assert.equal(await page.evaluate(()=>window.__endingEvents.filter(e=>e.name==='snowley:bad-ending'&&e.detail.chapter===8).length),1);await page.screenshot({path:path.join(evidence,'bad-end-2.png')});
 await page.reload();await enterGame(page);await page.clock.runFor(1000);await expect(page.locator('.chapter-ending-screen')).toBeVisible();assert.equal(await page.evaluate(()=>window.__endingEvents.length),0);assert.equal(await page.locator('[data-story-key^="xueli.chapter-08-bad2."]').count(),18);
 await page.locator('[data-return-ending]').click();await expect(page.locator('.chapter-ending-screen')).toBeHidden();await expect(page.locator('[data-ch8-identity=annie]')).toBeChecked();
 await page.clock.pauseAt(await page.evaluate(()=>new Date(Date.now()+1000).toISOString()));
 await ending(page,['nora','vera','matthew','churen'],{waitMs:1000});
 await expect(page.locator('.chapter-ending-screen')).toBeHidden();assert.equal((await saved(page)).chapterEight.endingPhase,'messages');await expect(page.locator('[data-story-key="xueli.chapter-08-true.3"]')).toContainText('接下来，就是打败他了');await expect(page.locator('[data-story-key="xueli.chapter-08-true.3"]')).toBeVisible();await page.screenshot({path:path.join(evidence,'true-ending-dialogue.png')});
 await page.clock.runFor(2500);await expect(page.locator('.true-ending-screen')).toBeVisible();await expect(page.locator('.true-ending-screen h1')).toHaveText('真结局');await expect(page.locator('.true-ending-screen h2')).toHaveText('痛苦中诞生了一丝希望。');assert.equal(await page.locator('.true-ending-screen').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)');assert.match(await page.locator('.true-ending-screen').evaluate(el=>getComputedStyle(el).fontFamily),/Fusion/);await expect(page.locator('.true-ending-screen button')).toHaveCount(0);
 assert.equal((await saved(page)).chapterEight.decision,'true');assert.equal((await saved(page)).chapterEight.endingPhase,'done');assert.equal(await page.locator('[data-story-key^="xueli.chapter-08-bad2."]').count(),0);assert.equal(await page.locator('[data-story-key^="xueli.chapter-08-true."]').count(),4);await page.screenshot({path:path.join(evidence,'true-ending-white-zh.png')});
 await page.reload();await page.locator('[data-start-language]').click();await enterGame(page);await expect(page.locator('.true-ending-screen h1')).toHaveText('True Ending');await expect(page.locator('.true-ending-screen h2')).toHaveText('A glimmer of hope is born from suffering.');assert.equal(await page.locator('[data-story-key^="xueli.chapter-08-true."]').count(),4);assert.equal(await page.evaluate(()=>window.__endingEvents.length),0);await page.screenshot({path:path.join(evidence,'true-ending-white-en.png')});
 checks.push('Bad End 2 exact 18 lines and retry; final four true-ending messages remain visible before the white Chinese/English ending, which persists without replay');await page.context().close();

 page=await pageFor(chapterEightFixture());await app(page,'browser');await query(page,'位铁');await page.clock.runFor(5000);chat=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),CHAT_KEY);assert.equal(chat.messages.filter(m=>m.key?.startsWith('xueli.chapter-08-tutorial.')).length,9);await query(page,'王楚人 VT-107','CH8-VT-107');assert.equal((await saved(page)).chapterEight.guidance,'tutorial');
 for(const text of ['黑松','2007','王楚人','VT-107','http://laowang.blog.test/'])await query(page,text);
 checks.push('broad search gets tutorial only once; old chapters, codes alone and names alone excluded');await page.context().close();

 let seven=chapterSevenArchiveFixture();seven=Seven.finishChapterSevenArchive(seven,{visible:true,atEnd:true});seven.doc=null;seven=Seven.finishChapterSevenInvitationVoice(Seven.claimChapterSevenInvitationVoice(seven));seven.chapterSeven.startedAt=Date.now();seven.chapterSeven.deadlineAt=Date.now()+Seven.CHAPTER_SEVEN_DURATION;
 page=await pageFor(seven,{endingEvents:true});await expect(page.locator('[data-accept-invitation]')).toBeVisible();await page.locator('[data-accept-invitation]').click();await page.clock.runFor(500);await expect(page.locator('.chapter-ending-screen')).toContainText('BAD END 1');await expect(page.locator('.chapter-ending-screen')).toContainText('新生计划');
 const remaining=(await saved(page)).chapterSeven.invitation.returnRemaining;await page.clock.fastForward(90000);await page.locator('[data-return-ending]').click();await expect(page.locator('[data-accept-invitation]')).toBeVisible();const resumed=await saved(page);assert.equal(resumed.chapterSeven.resolution,'controlled');assert.equal(resumed.chapterSeven.invitation.voiceFinished,true);assert.equal(resumed.chapterSeven.deadlineAt-resumed.chapterSeven.startedAt,Seven.CHAPTER_SEVEN_DURATION);const observed=await page.evaluate(({deadline})=>Math.round(deadline-Date.now()),{deadline:resumed.chapterSeven.deadlineAt});assert.ok(observed<=remaining&&observed>=remaining-1000,JSON.stringify({remaining,observed}));
 await page.clock.fastForward(remaining+1000);await expect(page.locator('[data-accept-invitation]')).toBeHidden();assert.equal((await saved(page)).chapterSeven.resolution,'recovered');
 checks.push('Bad End 1 black screen, invitation retry restores saved time; no join then recovers at deadline');await page.context().close();
 }
 const isolated=await browser.newContext({viewport:{width:1440,height:1000}});page=await isolated.newPage();current=page;page.on('pageerror',error=>failures.push(error.message));await page.clock.install();
 const productionKeys=[SAVE_KEY,CHAT_KEY,'stillwater-xueli-guide:v1','snowley-music:v1'];
 await page.addInitScript(keys=>{for(const key of keys)if(!localStorage.getItem(key))localStorage.setItem(key,'existing-production-save');},productionKeys);
 await page.goto(url.replace('/index.html','/chapter8.html'));await enterGame(page);await expect(page.locator('#wechat-host')).toBeVisible();
 await page.evaluate(()=>{const original=StillwaterChatOpening.advance;StillwaterChatOpening.advance=(state,dt,...args)=>original(state,dt*100,...args);});await page.clock.runFor(6000);
 await expect(page.locator('[data-workspace=computer]')).toBeEnabled();await page.locator('[data-workspace=computer]').click();await page.clock.runFor(500);await app(page,'files');assert.equal(await page.locator('.folder-card').first().getAttribute('data-folder'),'important');await app(page,'browser');await query(page,'王楚人 VT-107','CH8-VT-107');
 const checkpoint=await page.evaluate(()=>JSON.parse(localStorage.getItem('snowley-chapter-eight-review:game:v1')));assert.equal(checkpoint.chapterEight.discovered.length,1);assert.equal(checkpoint.read.some(id=>id.startsWith('CH8-')),false);
 await page.reload();await enterGame(page);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('snowley-chapter-eight-review:game:v1')).chapterEight.discovered.length),1);
 for(const key of productionKeys)assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),'existing-production-save');
 checks.push('shipped chapter8.html checkpoint opens, searches, refreshes and preserves all four production save keys');await isolated.close();
 const interrupted=chapterEightFixture();Object.assign(interrupted.chapterSeven.vitie,{inputStarted:true,inputIndex:4,inputComplete:false,archiveUnlocked:false,archiveRead:false,archiveFinished:false});
 page=await pageFor(interrupted);await app(page,'browser');assert.equal((await saved(page)).chapterSeven.vitie.inputComplete,false);await query(page,'王楚人 VT-107','CH8-VT-107');await openRecord(page,'CH8-VT-107');
 checks.push('timeout during Chapter Seven garbled typing does not leave Chapter Eight search locked');await page.context().close();
 assert.deepEqual(failures,[]);await writeFile(path.join(evidence,'results.json'),JSON.stringify({passed:true,checks,browserErrors:failures},null,2)+'\n');console.log(JSON.stringify({passed:true,checks,evidence},null,2));
}catch(error){if(current&&!current.isClosed())await current.screenshot({path:path.join(evidence,'failure.png')}).catch(()=>{});await writeFile(path.join(evidence,'failure.json'),JSON.stringify({checks,error:error.stack,browserErrors:failures},null,2));throw error;}
finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
