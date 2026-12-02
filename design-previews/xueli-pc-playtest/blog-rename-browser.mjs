import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {DOCUMENTS} from '../xueli-21-chapter-01/chapter-data.js';
import {BLOG_DOCUMENTS,BLOG_URL,BLOG_LEGACY_URL} from '../xueli-21-chapter-01/chapter-three-data.js';
import {fresh,openDocument,submitChoices} from '../xueli-21-chapter-01/chapter-model.js';
import {submitAnnie} from '../xueli-21-chapter-01/annie-model.js';
import {submitNora} from '../xueli-21-chapter-01/nora-model.js';
import {announceChapter} from '../xueli-21-chapter-01/chapter-mail.js';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import vm from 'node:vm';
const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3144';
const path='/design-previews/xueli-pc-playtest/notebook-v1.html';
const output=process.env.SNOWLEY_TEST_OUTPUT||'/tmp/snowley-blog-rename-checks';
const key='stillwater-xueli-sample:v1',chatKey='stillwater-xueli-chat:v1';
let seed=submitChoices({...openDocument(fresh(),'note'),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
for(const id of ['local-investigation-note','NEWS-007','NEWS-017','NEWS-018','NEWS-024','NEWS-034'])seed=openDocument(seed,id);
Object.assign(seed.annie.draft,{surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年',occupation:'面包店经营者'});seed=submitAnnie(seed).state;
for(const id of ['hotel-open-day','hotel-fifth-floor','hotel-cleared-room'])seed=openDocument(seed,id);
Object.assign(seed.nora.draft,{employeeSurname:'bell',employeeGiven:'nora',position:'night-receptionist',observation:'cleared-early'});seed=submitNora(seed).state;
seed=openDocument(openDocument(seed,'BLOG-04'),'NEWS-016');Object.assign(seed.nora.draft,{authorSurname:'parker',authorGiven:'noel'});seed=submitNora(seed).state;
for(const doc of DOCUMENTS)seed=openDocument(seed,doc.id);
seed=openDocument(seed,'BLOG-04');announceChapter(seed,'chapter-03-blog');seed.chapterMail['chapter-03-blog'].read=true;
Object.assign(seed,{introSeen:true,workspace:'computer',remoteConnected:true,app:'browser',folder:'outside-window',query:'Golden Apple Pie Baking Competition',clippings:[{text:'Legacy clipping retained',source:'BLOG-04'}],noteDraft:'Unfinished legacy note',noteSource:'BLOG-04'});
seed.appViews.browser.doc='BLOG-04';seed.appViews.browser.scroll['doc:BLOG-04']=215;
// Recreate the already-delivered messenger record using the pre-rename story.
// Script messages persist by their unchanged keys, so they must update in place.
const oldStory=execFileSync('git',['show','49cc274:design-previews/xueli-21-chapter-01/messenger-story.js'],{encoding:'utf8'});
const context=vm.createContext({});
for(const file of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js'])vm.runInContext(readFileSync(new URL(file,import.meta.url),'utf8'),context);
vm.runInContext(oldStory,context);
const M=context.StillwaterChatModel,chatSeed=M.fresh();chatSeed.story.request='accepted';
for(const id of ['xueli.accepted','xueli.chapter-02','xueli.nora-blog'])M.deliver(chatSeed,id);
for(let i=0;i<5000;i++)M.advance(chatSeed,100,{chatActive:true});
chatSeed.messages.push({id:'m'+(++chatSeed.counter),kind:'user',text:BLOG_LEGACY_URL,conversation:'wcr_new',at:chatSeed.messages.at(-1).at});chatSeed.ui.conversation='wcr_new';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});const reports=[];
try{
 for(const lang of ['zh','en']){
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),external=[],errors=[];
  page.on('request',request=>{if(new URL(request.url()).hostname.endsWith('.test'))external.push(request.url());});page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({key,chatKey,seed,chatSeed,lang})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,JSON.stringify({...seed,lang}));localStorage.setItem(chatKey,JSON.stringify(chatSeed));}},{key,chatKey,seed,chatSeed,lang});
  await page.clock.install();await page.goto(base+path);await expect(page.locator('.reader')).toHaveAttribute('data-document','BLOG-04');await expect(page.locator('.viety-installer')).toBeVisible();await page.locator('[data-viety-close]').click();
  await expect(page.locator('#address-form,#web-address,.browser-address')).toHaveCount(0);await expect(page.locator('.window-content input[type=search]')).toHaveCount(1);await expect.poll(()=>page.locator('.window-content').evaluate(el=>el.scrollTop)).toBe(215);
  const state=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);const before=await state();
  for(const field of ['read','choices','annie','nora','clippings','noteDraft','noteSource','query'])expect(before[field]).toEqual(seed[field]);
  await page.reload();await expect.poll(()=>page.locator('.window-content').evaluate(el=>el.scrollTop)).toBe(215);
  for(const doc of BLOG_DOCUMENTS)for(const origin of [BLOG_URL,BLOG_LEGACY_URL]){
   await page.locator('#query').fill(doc.url.replace(BLOG_URL,origin));await page.locator('#search-form button').click();await expect(page.locator('.search-result')).toHaveCount(1);await page.locator(`.search-result [data-open="${doc.id}"]`).click();
   await expect(page.locator('.reader')).toHaveAttribute('data-document',doc.id);await expect(page.locator('.blog-footer')).toHaveText(BLOG_URL);
   await expect(page.locator('.blog-banner strong')).toHaveText(lang==='zh'?'隔壁老王':'The Wang Next Door');
   expect(await page.locator('.outside-blog [data-web-url]').evaluateAll(nodes=>nodes.every(n=>n.dataset.webUrl.startsWith('http://laowang.blog.test/')))).toBe(true);
   await expect(page).toHaveTitle(new RegExp(lang==='zh'?'隔壁老王':'The Wang Next Door'));
  }
  for(const url of [BLOG_URL,BLOG_LEGACY_URL]){
   await page.locator('#query').fill(url);await page.locator('#search-form button').click();await expect(page.locator('.search-result [data-open=blog-home]')).toHaveCount(1);await page.locator('.search-result [data-open=blog-home]').click();await expect(page.locator('.blog-footer')).toHaveText(BLOG_URL);
  }
  await page.locator('#query').fill(before.query);await page.locator('#search-form button').click();
  await page.goto(base+path+'#web='+encodeURIComponent(BLOG_LEGACY_URL+'2006/07/23/lousy-contest/'));await expect(page.locator('.reader')).toHaveAttribute('data-document','BLOG-04');await expect(page.locator('.blog-footer')).toHaveText(BLOG_URL);expect(page.url()).toBe(base+path);
  await page.locator('[data-workspace=chat]').click();await page.locator('[data-chat-room=wcr_new]').first().click();await page.locator('.chat-messages').evaluate(el=>{el.scrollTop=el.scrollHeight;});
  const shared=page.locator('.chat-bubble').filter({hasText:/^http:\/\/laowang\.blog\.test\/$/}),legacy=page.locator('.chat-bubble').filter({hasText:/^http:\/\/outside-window\.blog\.test\/$/});
  await expect(shared).toHaveCount(1);await expect(legacy).toHaveCount(1);await expect(page.locator('[data-remote-url]')).toHaveCount(0);await expect(shared.locator('a')).toHaveCount(0);await expect(legacy.locator('a')).toHaveCount(0);
  await shared.click();await expect(page.locator('#wechat-host')).toBeVisible();await expect(page.locator('#root')).toBeHidden();
  const copiedUrl=await shared.innerText();await page.locator('[data-case-language]').click();await page.locator('[data-workspace=computer]').click();await page.clock.runFor(500);await page.locator('.desktop-icon[data-app=browser]').click();
  await page.locator('#query').fill(copiedUrl);await page.locator('#search-form button').click();await page.locator('.search-result [data-open=blog-home]').click();
  await expect(page.locator('.blog-banner strong')).toHaveText(lang==='zh'?'The Wang Next Door':'隔壁老王');await expect(page.locator('.blog-footer')).toHaveText(BLOG_URL);
  await page.locator('#query').fill(before.query);
  await page.screenshot({path:output+'/home-'+lang+'.png'});
  const after=await state();for(const field of ['read','choices','annie','nora','clippings','noteDraft','noteSource','query'])expect(after[field]).toEqual(before[field]);
  const savedChat=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),chatKey);expect(savedChat.messages.filter(m=>m.key==='xueli.nora-blog.2')).toHaveLength(1);expect(savedChat.messages.filter(m=>m.key?.startsWith('xueli.chapter-02.'))).toHaveLength(1);expect(context.pages()).toHaveLength(1);expect(external).toEqual([]);expect(errors).toEqual([]);
  reports.push({lang,eightPagesOnBothHosts:true,canonicalNavigation:true,singleSearchFieldWithoutAddressBar:true,fullNewAndLegacyUrlSearch:true,legacyDeepLink:true,preRenameReceivedMessageUpdatesInPlace:true,legacyChatUrlTextPreserved:true,chatUrlsAreCopyablePlainText:true,noClickToOpenChatLinks:true,languageSwitch:true,savedReadsReviewsDraftsClippingsAndScrollRetained:true,noDuplicateBlogMessage:true,legacyChapterGuideNotReplayed:true,noTestDomainRequests:true});
  console.log('PASS blog rename and old-save compatibility',lang);await context.close();
 }
 await writeFile(output+'/results.json',JSON.stringify(reports,null,2)+'\n');
}finally{await browser.close();}
