import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {fresh,openDocument,submitChoices,SAVE_KEY} from './chapter-model.js';
import {CHAT_KEY} from './desktop-shell.js';

const source=fileURLToPath(new URL('.',import.meta.url));
const directory=path.resolve(source,'../xueli-pc-playtest');
const evidence=process.env.SNOWLEY_EVIDENCE_DIR||'/tmp/snowley-remote-opening';
await mkdir(evidence,{recursive:true});
const context=vm.createContext({});
for(const file of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','chapter-eight-copy.js','messenger-story.js'])vm.runInContext(readFileSync(path.resolve(source,file),'utf8'),context);
const batch='xueli.accepted',keys=Array.from(context.StillwaterStoryData.batches[batch].keys);
function legacyChat(count=14){
  const chat=JSON.parse(JSON.stringify(context.StillwaterChatModel.fresh()));
  chat.story.request='accepted';chat.story.delivered=['xueli.remote-ready',batch];
  chat.story.opening.elapsed=86400000;chat.story.opening.queue=[];chat.ui.conversation='gg';
  for(const key of [...context.StillwaterStoryData.batches['xueli.opening'].keys,...keys.slice(0,count)])chat.messages.push({id:'m'+(++chat.counter),kind:'story',key,conversation:context.StillwaterStoryData.messages[key].room,at:Date.now()});
  chat.messages=chat.messages.filter((message,index,list)=>list.findIndex(other=>other.key===message.key)===index);
  chat.ui.unread.wcr_new=count;chat.ui.drafts.wcr_new='保留我的草稿';
  return chat;
}
const server=createServer(async(req,res)=>{
  try{const file=path.resolve(directory,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(directory+'/'))return res.writeHead(403).end();res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(await readFile(file));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url=`http://127.0.0.1:${server.address().port}/index.html`;
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const checks=[],errors=[];let current;
async function visit(seed,chat){
  const browserContext=await browser.newContext({viewport:{width:1440,height:900}}),page=await browserContext.newPage();current=page;
  page.on('pageerror',error=>errors.push(error.message));await page.clock.install();
  await page.addInitScript(({key,chatKey,seed,chat})=>{
    if(!localStorage.getItem(key)){localStorage.setItem(key,JSON.stringify(seed));if(chat)localStorage.setItem(chatKey,JSON.stringify(chat));localStorage.setItem('snowley-music:v1',JSON.stringify({schema:1,enabled:false,volume:.25}));}
  },{key:SAVE_KEY,chatKey:CHAT_KEY,seed,chat});
  await page.goto(url);await page.locator('[data-start-game]').click();await page.clock.runFor(400);return page;
}
const saved=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE_KEY);
const messages=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).messages,CHAT_KEY);
async function blocked(page){
  await expect(page.locator('[data-workspace=computer]')).toBeDisabled();
  await page.evaluate(()=>{for(const button of document.querySelectorAll('[data-workspace=computer],[data-connect-remote]'))button.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));});
  await page.clock.runFor(600);
  assert.equal((await saved(page)).workspace,'chat');assert.equal((await saved(page)).remoteOpeningRead,false);
  await expect(page.locator('#root')).toBeHidden();await expect(page.locator('.remote-connecting')).toHaveCount(0);
}
try{
  for(const lang of ['zh','en']){
    const seed=fresh();Object.assign(seed,{lang,introSeen:true,clickSound:false});const page=await visit(seed);
    await page.clock.runFor(15000);await expect(page.locator('.remote-connection-card button')).toBeDisabled();await blocked(page);
    await page.locator('[data-chat-action=people]').click();await page.locator('[data-accept-friend]').click();
    const count=()=>page.locator(`[data-story-key^="${batch}."]`).count();
    for(let i=0;i<500&&await count()<14;i++)await page.clock.runFor(100);
    assert.equal(await count(),14);await blocked(page);
    await page.locator('[data-chat-room=gg]').click();await page.clock.runFor(5000);await blocked(page);
    assert.equal((await messages(page)).filter(message=>keys.includes(message.key)).length,15);
    // Delivery in another room and a refresh still do not count as reading.
    await page.reload();await page.locator('[data-start-game]').click();await page.clock.runFor(500);await blocked(page);
    await page.locator('[data-chat-room=wcr_new]').click();
    await expect(page.locator(`[data-story-key="${keys.at(-1)}"]`)).toHaveText(new RegExp(lang==='zh'?'去查看旧电脑吧':'Go take a look at the old computer'));
    await page.clock.runFor(500);assert.equal((await saved(page)).remoteOpeningRead,true);
    await page.locator('[data-chat-room=gg]').click();await expect(page.locator('.remote-connection-card button')).toBeEnabled();
    await page.locator('.remote-connection-card button').click();await page.clock.runFor(600);await expect(page.locator('#root')).toBeVisible();assert.equal((await saved(page)).remoteConnected,true);
    await page.locator('[data-workspace=chat]').click();await page.locator('[data-workspace=computer]').click();await page.clock.runFor(600);await expect(page.locator('#root')).toBeVisible();
    await page.reload();await page.locator('[data-start-game]').click();await expect(page.locator('#root')).toBeVisible();assert.equal((await saved(page)).remoteOpeningRead,true);
    assert.equal((await messages(page)).filter(message=>keys.includes(message.key)).length,15);
    await page.screenshot({path:path.join(evidence,'opening-unlocked-'+lang+'.png')});
    checks.push(lang+': request acceptance and every opening line are required; card, toolbar and reconnect handlers cannot bypass; background delivery and refresh stay locked; reading the last line unlocks once and survives later switching/reload');
    await page.context().close();
  }
  {
    const seed=fresh();Object.assign(seed,{introSeen:true,clickSound:false});const page=await visit(seed);
    await page.clock.runFor(15000);await page.locator('[data-chat-action=people]').click();await page.locator('[data-accept-friend]').click();
    for(let i=0;i<300&&await page.locator(`[data-story-key^="${batch}."]`).count()<7;i++)await page.clock.runFor(100);
    assert.equal(await page.locator(`[data-story-key^="${batch}."]`).count(),7);
    await page.reload();await page.locator('[data-start-game]').click();await page.clock.runFor(400);
    await page.locator('.chat-messages').evaluate(element=>{element.scrollTop=0;element.dispatchEvent(new Event('scroll'));});
    await page.clock.runFor(40000);assert.equal((await messages(page)).filter(message=>keys.includes(message.key)).length,15);await blocked(page);
    await expect(page.locator('[data-chat-action=latest]')).toBeVisible();await page.locator('[data-chat-action=latest]').click();await page.clock.runFor(500);
    assert.equal((await saved(page)).remoteOpeningRead,true);for(const key of keys)assert.equal((await messages(page)).filter(message=>message.key===key).length,1);
    checks.push('refresh during the opening resumes only unsent lines; browsing earlier chat history stays locked until the final line is actually shown');await page.context().close();
  }
  {
    const seed=openDocument(fresh(),'note');Object.assign(seed,{introSeen:true,workspace:'computer',remoteConnected:true,query:'青鸟照相馆',noteDraft:'已有记录',clickSound:false});delete seed.remoteOpeningRead;
    const page=await visit(seed,legacyChat());await blocked(page);await page.clock.runFor(1500);await blocked(page);
    const retained=await saved(page);assert.equal(retained.doc,'note');assert.equal(retained.query,seed.query);assert.equal(retained.noteDraft,seed.noteDraft);assert.deepEqual(retained.read,seed.read);
    await page.locator('[data-chat-room=wcr_new]').click();await page.clock.runFor(500);await expect(page.locator(`[data-story-key="${keys.at(-1)}"]`)).toContainText('去查看旧电脑吧');assert.equal((await saved(page)).remoteOpeningRead,true);
    await page.locator('[data-workspace=computer]').click();await page.clock.runFor(600);await expect(page.locator('[data-document=note]')).toBeVisible();
    for(const key of keys)assert.equal((await messages(page)).filter(message=>message.key===key).length,1);
    assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).ui.drafts.wcr_new,CHAT_KEY),'保留我的草稿');
    checks.push('an old skipped-opening computer save returns to WeChat, adds only the missing final line, retains its article/query/notes/draft, and then resumes the same computer');await page.context().close();
  }
  {
    const seed=submitChoices({...openDocument(fresh(),'note'),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;Object.assign(seed,{introSeen:true,workspace:'computer',remoteConnected:true,clickSound:false});delete seed.remoteOpeningRead;
    const page=await visit(seed);await expect(page.locator('#root')).toBeVisible();assert.equal((await saved(page)).completed,true);
    await page.locator('[data-workspace=chat]').click();await page.locator('[data-workspace=computer]').click();await page.clock.runFor(600);await expect(page.locator('#root')).toBeVisible();
    checks.push('existing formally completed first-chapter saves retain their established access and reviews');await page.context().close();
  }
  assert.deepEqual(errors,[]);const result={passed:true,checks,browserErrors:errors};await writeFile(path.join(evidence,'results.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
}catch(error){if(current&&!current.isClosed())await current.screenshot({path:path.join(evidence,'failure.png')}).catch(()=>{});throw error;}
finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
