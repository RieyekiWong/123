import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {CHAT_KEY} from './desktop-shell.js';
const ctx=vm.createContext({});for(const name of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','chapter-eight-copy.js','messenger-story.js'])vm.runInContext(readFileSync(new URL(name,import.meta.url),'utf8'),ctx);
function chatSeed(reconnected=true){
 const record=JSON.parse(JSON.stringify(ctx.StillwaterChatModel.fresh()));record.story.request='accepted';record.ui.conversation='wcr_new';record.story.delivered=Object.keys(ctx.StillwaterStoryData.batches).filter(id=>!id.startsWith('xueli.chapter-08-')||reconnected&&id==='xueli.chapter-08-reconnect');record.story.opening.queue=[];record.story.opening.elapsed=86400000;record.elapsed=record.wallElapsed=2000000;record.messages=[];for(const id of record.story.delivered)for(const key of ctx.StillwaterStoryData.batches[id].keys)record.messages.push({id:'m'+(++record.counter),kind:'story',key,conversation:ctx.StillwaterStoryData.messages[key].room,at:Date.now()});
 return record;
}
import {chromium,webkit,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {fresh,SAVE_KEY,openDocument,submitChoices} from './chapter-model.js';
import {submitAnnie} from './annie-model.js';
import {chapterFourFixture,terminalFixture} from './chapter-five-fixtures.mjs';
import {chapterSixFixture,correctHotelAnswers} from './chapter-six-fixtures.mjs';
import {zh,en} from './mr-popup-copy.js';
import {initial} from './mr-popup-rules.js';
import {chapterSevenArchiveFixture} from './chapter-seven-fixtures.mjs';
import {chapterEightFixture} from './chapter-eight-fixtures.mjs';
import {finishChapterSevenArchive,claimChapterSevenInvitationVoice,finishChapterSevenInvitationVoice} from './chapter-seven-model.js';
import {CHAPTER_MAIL,chapterVerified} from './chapter-mail.js';
const url=process.argv[2]||'http://127.0.0.1:3000/mr-popup.html';
const isolated=new URL(url).pathname.endsWith('/mr-popup.html');
const gameKey=isolated?'snowley-mr-popup:v1:game':SAVE_KEY;
const browser=process.env.WEBKIT_PATH
 ?await webkit.launch({executablePath:process.env.WEBKIT_PATH})
 :await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--mute-audio']});
const errors=[];
async function open(s,width=1366,{app='desktop',settings,chat,unread=[]}={}){
 const page=await browser.newPage({viewport:{width,height:768}});
 page.setDefaultTimeout(15000);
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 Object.assign(s,{introSeen:true,remoteConnected:true,remoteOpeningRead:true,workspace:'computer',app,doc:null});
 for(const id of Object.keys(CHAPTER_MAIL))if(chapterVerified(s,id))s.chapterMail[id]={announced:true,read:!unread.includes(id)};
 await page.clock.install();
 if(isolated)await page.addInitScript(()=>{
  window.tones=0;
  const start=OscillatorNode.prototype.start;
  OscillatorNode.prototype.start=function(...args){window.tones++;return start.apply(this,args);};
 });
 await page.addInitScript(([key,s])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(s));},[SAVE_KEY,s]);
 if(settings)await page.addInitScript(([key,v])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(v));},[gameKey+':mr-popup:1',{...initial(),...settings}]);
 if(chat||s.chapterSeven.resolution==='recovered')await page.addInitScript(([key,v])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(v));},[CHAT_KEY,chat||chatSeed()]);
 await page.goto(url);await page.locator('[data-start-game]').click();
 return page;
}
const saved=(page,key=gameKey)=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const notice='#chapter-mail-notice';
const shot=async(page,label)=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+label+'.png'});};
function drafts(){
 const answers=chapterSixFixture();
 const one=openDocument(openDocument(fresh(),'note'),'profile');one.choices=answers.choices;
 const two=openDocument(submitChoices(one).state,'local-investigation-note');two.annie.draft=answers.annie.draft;
 const three=submitAnnie(two).state;three.nora.draft=answers.nora.draft;
 const four=openDocument(chapterFourFixture(),'CH4-13');four.viety.draft=answers.viety.draft;
 const five=terminalFixture();five.matthew.draft=answers.matthew.draft;
 const six=chapterSixFixture();Object.assign(six.chapterSix.draft,correctHotelAnswers);
 return [one,two,three,four,five,six].map((s,i)=>({...s,casebookChapter:i+1}));
}
async function review(page,n){
 const form=['case','annie','nora','viety-case','matthew-case','vera-case'][n-1];
 await page.locator('#'+form+'-form button[type=submit]').click();
}
async function checkLayout(page){
 const report=page.locator(notice),bounds=await report.boundingBox();
 assert(bounds&&bounds.y>=56&&bounds.y+bounds.height<=page.viewportSize().height-60,JSON.stringify(bounds));
 const controls=page.locator('.notebook-panel:visible,.window:has(.window-title[data-app=casebook]),.viety-installer:visible,.police-installer:visible');
 for(const control of await controls.all()){
  const rect=await control.boundingBox();if(!rect)continue;
  assert(rect.x+rect.width<=bounds.x||bounds.x+bounds.width<=rect.x,JSON.stringify({bounds,rect}));
 }
 for(const target of ['[data-open-chapter-mail]','[data-dismiss-chapter-mail]'])await report.locator(target).click({trial:true});
}
async function checkReviews(){
 for(const s of drafts()){
  const n=s.casebookChapter;
  const page=await open(s,1280,{app:'casebook',chat:chatSeed(),unread:n===3?['chapter-03-blog']:[]});
  const report=page.locator(notice);
  if(n===5)await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+1000)));
  await review(page,n);
  assert(!await page.evaluate(()=>!!document.activeElement.closest('#chapter-mail-notice')));
  if(n===6){
   await expect(page.locator('#wechat-host')).toBeVisible();
   await expect(report).toBeHidden();await expect(page.locator('.mr-popup')).toBeHidden();
   await page.close();continue;
  }
  if(n===3){
   await expect(report).toContainText(CHAPTER_MAIL['chapter-03-blog'].title.zh);
   await expect(report.locator('.mr-result')).toHaveCount(0);
   await report.locator('[data-dismiss-chapter-mail]').focus();
   await page.keyboard.press('Enter');
   await expect(report.locator('[data-dismiss-chapter-mail]')).toBeFocused();
  }
  await expect(report).toBeVisible();
  const key=['chapter-01','chapter-02','chapter-03','chapter-05','chapter-06-opening'][n-1];
  assert.equal((await saved(page)).chapterMail[key].read,false);
  assert.equal(await page.locator(notice+':visible,.mr-popup:visible').count(),1);
  const popup=await saved(page,gameKey+':mr-popup:1');
  assert(!popup.finished&&!['quick','right','solved'].includes(popup.pending));
  if(n===2)await expect(page.locator('#annie-destination')).toBeAttached();
  if(n===4)await expect(report.locator('.mr-name')).toHaveText('马修·里德');
  if(n===5){
   await expect(report).toContainText('省下来吧。让他先看看微信。');
   await expect(report).not.toContainText('两份邮件');
   const read=report.locator('[data-open-chapter-mail]');await read.focus();
   await page.clock.runFor(2000);
   await expect(report).toContainText('两封信也在等。咱们让让。');
   await expect(report).toContainText(CHAPTER_MAIL[key].title.zh);
   await expect(read).toBeFocused();await page.clock.resume();
  }
  for(const c of [zh,en]){
   if(c===en)await page.locator('[data-case-language]').click();
   const script=c.results[n];
   await expect(report.locator('.mr-headline')).toContainText(script.headline);
   await expect(report.locator('.mr-status')).toContainText(n===2?c.results.firstFour:c.results.done);
   await expect(report.locator('.mr-line')).toHaveCount(script.lines.length);
   await expect(report.locator('button')).toHaveCount(2);
   await checkLayout(page);await shot(page,'review-'+n+(c===en?'-en':'-zh'));
  }
  if(n===1){
   assert.equal(await page.evaluate(()=>window.tones),2);
   await report.locator('[data-dismiss-chapter-mail]').click();
   await expect(report).toBeHidden();
   await expect(page.locator('[data-workspace=chat]')).toHaveClass(/has-chapter-mail/);
   await review(page,1);await expect(report).toBeHidden();
   assert.equal(await page.evaluate(()=>window.tones),2);
   await page.reload();await page.locator('[data-start-game]').click();
   await expect(report.locator('.mr-status')).toContainText(en.results.done);
   assert.equal(await page.evaluate(()=>window.tones),0);
  }
  if(n===2){
   await page.locator('#annie-destination').selectOption({label:'Old Lake District'});
   await review(page,2);
   assert.ok((await saved(page)).annie.reviews[7]);
   await expect(report.locator('.mr-status')).toContainText(en.results.firstFour);
  }
  await report.locator('[data-open-chapter-mail]').click();
  await expect(page.locator('#wechat-host')).toBeVisible();await expect(report).toBeHidden();
  if(n===1){
   await page.clock.runFor(5000);
   assert.equal((await saved(page)).chapterMail[key].read,true);
  }
  console.log('verified notice',key);
  await page.close();
 }
}
async function checkExceptions(){
 const incomplete=drafts()[3];
 incomplete.viety.draft.officerGiven='';
 const fourth=await open(incomplete,1366,{app:'casebook',chat:chatSeed()});
 await review(fourth,4);
 await expect(fourth.locator(notice)).toContainText(CHAPTER_MAIL['chapter-04-homicide'].title.zh);
 await expect(fourth.locator('.mr-result')).toHaveCount(0);
 assert.equal((await saved(fourth)).chapterMail['chapter-05'],undefined);
 await fourth.close();

 const panel=await open({...drafts()[3],notebookOpen:true},1280,{app:'browser',chat:chatSeed()});
 await review(panel,4);
 await expect(panel.locator('.notebook-panel')).toBeVisible();
 await checkLayout(panel);await panel.close();

 const pending=chatSeed();pending.story.request='pending';
 const fifth=await open(drafts()[4],1440,{app:'casebook',chat:pending});
 await review(fifth,5);await fifth.clock.runFor(2000);
 await expect(fifth.locator(notice)).toContainText('省下来吧');
 await expect(fifth.locator(notice)).toContainText('微信有新的动态');
 const chat=await saved(fifth,'snowley-mr-popup:v1:chat');
 assert.equal(chat.story.request,'pending');assert(!chat.story.delivered.includes('xueli.chapter-06-opening'));
 await fifth.close();

 for(const settings of [{enabled:false},{ads:false},{off:[0,1,2,3,4]},{off:[1]}]){
  const page=await open(drafts()[0],1280,{app:'casebook',chat:chatSeed(),settings});
  await review(page,1);const report=page.locator(notice);
  if(settings.off?.length===1){
   await expect(report.locator('.mr-line')).toHaveCount(1);
   await expect(report).toContainText(zh.results[1].solo);
   await expect(report.locator('[data-frame="1"]')).toHaveCount(0);
  }else{
   await expect(report).toContainText(CHAPTER_MAIL['chapter-01'].title.zh);
   await expect(report.locator('.mr-result')).toHaveCount(0);
  }
  await report.locator('[data-open-chapter-mail]').click();
  await expect(page.locator('#wechat-host')).toBeVisible();await page.close();
  const recovered=chapterEightFixture();recovered.chapterSeven.invitation.recoveryNotified=true;
  const back=await open(recovered,1366,{settings});await back.clock.runFor(1000);
  if(settings.off?.length===1){
   await expect(back.locator('.mr-return .mr-headline')).toHaveText('老客户回访');
   await expect(back.locator('.mr-return .mr-line')).toHaveCount(2);
   await expect(back.locator('.mr-return [data-frame="1"]')).toHaveCount(0);
  }else await expect(back.locator('.mr-popup')).toBeHidden();
  await back.close();
 }
 const restored=chapterEightFixture();restored.chapterSeven.invitation.recoveryNotified=true;
 const reconnect=await open(restored,1366,{chat:chatSeed(false)});
 await expect(reconnect.locator('#wechat-host')).toBeVisible();
 await expect(reconnect.locator('[data-workspace=computer]')).toBeDisabled();
 await reconnect.evaluate(()=>{const advance=StillwaterChatOpening.advance;StillwaterChatOpening.advance=(state,dt,...args)=>advance(state,dt*100,...args);});
 await reconnect.clock.runFor(6500);
 await expect(reconnect.locator('[data-workspace=computer]')).toBeEnabled();
 assert(!(await saved(reconnect,gameKey+':mr-popup:1')).seen.includes('c8'));
 await reconnect.locator('[data-workspace=computer]').click();await reconnect.clock.runFor(1200);
 await expect(reconnect.locator('.mr-return')).toBeVisible();
 await reconnect.locator('.mr-return footer button').click();
 await reconnect.reload();await reconnect.locator('[data-start-game]').click();await reconnect.clock.runFor(1200);
 await expect(reconnect.locator('.mr-popup')).toBeHidden();await reconnect.close();
 const busy=await open(restored,1440,{app:'browser'});
 await busy.locator('#query').fill('VT');await busy.clock.runFor(1500);
 await expect(busy.locator('#query')).toBeFocused();await expect(busy.locator('.mr-popup')).toBeHidden();
 assert(!(await saved(busy,gameKey+':mr-popup:1')).seen.includes('c8'));
 await busy.locator('[data-action=minimize]').click();await busy.clock.runFor(1000);
 await expect(busy.locator('.mr-return')).toBeVisible();await busy.close();
 console.log('verified settings, first four VIETY answers, pending request and reconnect');
}
try{
 if(isolated){await checkReviews();await checkExceptions();}
 for(const lang of ['zh','en']){
 const page=await open({...fresh(),lang});
 const box=page.locator('.mr-popup'),click=sel=>page.locator(sel).click();
 await page.clock.fastForward(2000);await page.clock.runFor(16000);
 console.log(lang,await box.innerText());
 if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/intro-'+lang+'.png'});
 assert(await box.isVisible());assert.equal(await box.locator('img').count(),6);
 await click('[data-case-language]');assert(await box.isVisible());
 assert.match(await box.innerText(),lang==='zh'?/Five people/:/附近有五个人/);
 await click('[data-case-language]');
 await page.locator('[data-mr=yes]').hover();await page.mouse.down();await page.clock.runFor(550);await page.mouse.up();
 assert(await box.isVisible());await click('[data-mr=next]');await click('[data-part="0"]');
 assert.equal(await box.locator('img').count(),5);
 await click('.mr-popup header button');await click('.mr-dock');
 assert((await box.innerText()).includes(lang==='zh'?'主动':'on purpose'));
 await page.keyboard.press('Escape');assert(await box.isHidden());
 await page.reload();await click('[data-start-game]');await click('.mr-dock');
 assert.equal(await box.locator('img').count(),5);
 await click('[data-mr=restore]');assert.equal(await box.locator('img').count(),6);
 for(let i=0;i<5;i++)await click('[data-part="'+i+'"]');
 assert(await box.isHidden());await click('.mr-dock');assert.equal(await box.locator('img').count(),6);
 await click('.desktop-icon[data-app=files]');assert(await box.isHidden());
 await page.close();
 }
 const rejected=await open(fresh());
 await rejected.clock.runFor(16000);await rejected.locator('[data-mr=no]').click();
 await rejected.locator('.mr-dock').click();
 assert.match(await rejected.locator('.mr-popup').innerText(),/又见面/);
 await rejected.reload();await rejected.locator('[data-start-settings]').click();
 await rejected.locator('[data-popup-option=ads]').click();
 await rejected.locator('[data-popup-option=enabled]').click();
 await rejected.locator('[data-close-settings]').click();await rejected.locator('[data-start-game]').click();
 assert(await rejected.locator('.mr-dock').isHidden());await rejected.close();
 for(const width of [1366,1280,1440]){
 let s=chapterSevenArchiveFixture(width===1280?'en':'zh',Date.now()-30000);
 s=finishChapterSevenArchive(s,{visible:true,atEnd:true});s.app='desktop';s.doc=null;
 s=finishChapterSevenInvitationVoice(claimChapterSevenInvitationVoice(s));
 const p=await open(s,width);await p.clock.runFor(1000);
 const box=p.locator('.mr-interrupt'),join=p.locator('[data-accept-invitation]');
 if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/seven-'+width+'.png'});
 console.log('invitation',width,await box.boundingBox(),await join.boundingBox());
 assert(await box.isVisible());assert(await join.isVisible());assert(await p.locator('.mr-dock').isHidden());
 if(isolated)await expect(box).toContainText(width===1280?'Special offer! Join now and—':'特别优惠！现在加入——');
 await join.click();
 assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).chapterSeven.resolution,gameKey),'bad');
 if(isolated){
  assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).chapterSeven.resolution,SAVE_KEY),'controlled');
  assert(!(await saved(p,gameKey+':mr-popup:1')).seen.includes('c8'));
 }
 await p.close();
 }
 const s=chapterEightFixture();s.chapterSeven.invitation.recoveryNotified=true;
 const p=await open(s);await p.clock.runFor(6000);
 console.log('eight',await p.locator('.mr-popup').innerText());
 if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/eight.png'});
 if(isolated){
  await expect(p.locator('.mr-return .mr-line')).toHaveCount(4);
  await expect(p.locator('.mr-return')).toContainText('您又能把我关掉了。');
  await p.locator('[data-case-language]').click();
  await expect(p.locator('.mr-return')).toContainText('You can close me again.');
  await p.locator('.desktop-icon[data-app=browser]').click();
  await expect(p.locator('#query')).toBeVisible();await expect(p.locator('.mr-popup')).toBeHidden();
  await p.locator('[data-action=minimize]').click();await p.clock.runFor(2000);
  await expect(p.locator('.mr-popup')).toBeHidden();
 }else{
  assert.match(await p.locator('.mr-popup').innerText(),/好久不见/);
  await p.clock.runFor(22500);assert.match(await p.locator('.mr-popup').innerText(),/我在这里/);
 }
 await p.close();assert.deepEqual(errors,[]);
}finally{await browser.close();}
