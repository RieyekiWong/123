import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {CHAT_KEY} from './desktop-shell.js';
const ctx=vm.createContext({});for(const name of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','chapter-eight-copy.js','messenger-story.js'])vm.runInContext(readFileSync(new URL(name,import.meta.url),'utf8'),ctx);
function chatSeed(reconnected=true){
 const record=JSON.parse(JSON.stringify(ctx.StillwaterChatModel.fresh()));record.story.request='accepted';record.ui.conversation='wcr_new';record.story.delivered=Object.keys(ctx.StillwaterStoryData.batches).filter(id=>!id.startsWith('xueli.chapter-08-')||reconnected&&id==='xueli.chapter-08-reconnect');record.story.opening.queue=[];record.story.opening.elapsed=86400000;record.elapsed=record.wallElapsed=2000000;record.messages=[];for(const id of record.story.delivered)for(const key of ctx.StillwaterStoryData.batches[id].keys)record.messages.push({id:'m'+(++record.counter),kind:'story',key,conversation:ctx.StillwaterStoryData.messages[key].room,at:Date.now()});
 return record;
}
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {fresh,SAVE_KEY} from './chapter-model.js';
import {chapterSevenArchiveFixture} from './chapter-seven-fixtures.mjs';
import {chapterEightFixture} from './chapter-eight-fixtures.mjs';
import {finishChapterSevenArchive,claimChapterSevenInvitationVoice,finishChapterSevenInvitationVoice} from './chapter-seven-model.js';
import {CHAPTER_MAIL,chapterVerified} from './chapter-mail.js';
const url=process.argv[2]||'http://127.0.0.1:3000/notebook-v1.html';
const isolated=new URL(url).pathname.endsWith('/mr-popup.html');
const gameKey=isolated?'snowley-mr-popup:v1:game':SAVE_KEY;
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--mute-audio']});
const errors=[];
async function open(s,width=1366){
 const page=await browser.newPage({viewport:{width,height:768}});
 page.setDefaultTimeout(15000);
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 Object.assign(s,{introSeen:true,remoteConnected:true,remoteOpeningRead:true,workspace:'computer',app:'desktop',doc:null});
 for(const id of Object.keys(CHAPTER_MAIL))if(chapterVerified(s,id))s.chapterMail[id]={announced:true,read:true};
 await page.clock.install();
 await page.addInitScript(([key,s])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(s));},[SAVE_KEY,s]);
 if(s.chapterSeven.resolution==='recovered')await page.addInitScript(([key,v])=>localStorage.setItem(key,JSON.stringify(v)),[CHAT_KEY,chatSeed()]);
 await page.goto(url);await page.locator('[data-start-game]').click();
 return page;
}
try{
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
 await join.click();
 assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).chapterSeven.resolution,gameKey),'bad');
 if(isolated)assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).chapterSeven.resolution,SAVE_KEY),'controlled');
 await p.close();
 }
 const s=chapterEightFixture();s.chapterSeven.invitation.recoveryNotified=true;
 const p=await open(s);await p.clock.runFor(6000);
 console.log('eight',await p.locator('.mr-popup').innerText());
 if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/eight.png'});
 assert.match(await p.locator('.mr-popup').innerText(),/好久不见/);
 await p.clock.runFor(22500);assert.match(await p.locator('.mr-popup').innerText(),/我在这里/);
 await p.close();assert.deepEqual(errors,[]);
}finally{await browser.close();}
