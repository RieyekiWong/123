import {storyImages} from '../xueli-21-chapter-01/chapter-images.js';
import {expectNameOnlyMiddleDots} from './playtest-helpers.mjs';
import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {DOCUMENTS,BY_ID} from '../xueli-21-chapter-01/chapter-data.js';
import {fresh,openDocument,submitChoices} from '../xueli-21-chapter-01/chapter-model.js';
import {submitAnnie} from '../xueli-21-chapter-01/annie-model.js';
import {submitNora} from '../xueli-21-chapter-01/nora-model.js';
import {mkdir,writeFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3144';
const path='/design-previews/xueli-pc-playtest/notebook-v1.html';
const output=process.env.SNOWLEY_TEST_OUTPUT||'/tmp/snowley-english-checks';
const key='stillwater-xueli-sample:v1';
const COPY_DOCUMENTS=DOCUMENTS.filter(doc=>doc.chapter<=3);
const clean=s=>String(s).replace(/\s+/g,' ').trim();
let seed=openDocument(fresh(),'note');
seed=submitChoices({...seed,choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
for(const id of ['local-investigation-note','NEWS-007','NEWS-017','NEWS-018','NEWS-024','NEWS-034'])seed=openDocument(seed,id);
Object.assign(seed.annie.draft,{surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年',occupation:'面包店经营者'});seed=submitAnnie(seed).state;
for(const id of ['hotel-open-day','hotel-fifth-floor','hotel-cleared-room'])seed=openDocument(seed,id);
Object.assign(seed.nora.draft,{employeeSurname:'bell',employeeGiven:'nora',position:'night-receptionist',observation:'cleared-early'});seed=submitNora(seed).state;
seed=openDocument(openDocument(seed,'BLOG-04'),'NEWS-016');Object.assign(seed.nora.draft,{authorSurname:'parker',authorGiven:'noel'});seed=submitNora(seed).state;
for(const doc of COPY_DOCUMENTS)seed=openDocument(seed,doc.id);
Object.assign(seed,{introSeen:true,workspace:'computer',remoteConnected:true,app:'files',doc:null,folder:'',lang:'en'});seed.appViews.files.doc=null;
const storyContext=vm.createContext({});
for(const file of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','../xueli-21-chapter-01/messenger-story.js'])vm.runInContext(readFileSync(new URL(file,import.meta.url),'utf8'),storyContext);
const M=storyContext.StillwaterChatModel,story=JSON.parse(JSON.stringify(storyContext.StillwaterStoryData));
const chatSeed=M.fresh();chatSeed.story.request='accepted';
for(const id of Object.keys(story.batches).filter(id=>!id.startsWith('xueli.chapter-05')&&!['xueli.opening','xueli.remote-ready','xueli.chapter-04-company'].includes(id)))M.deliver(chatSeed,id);
for(let i=0;i<5000;i++)M.advance(chatSeed,100,{chatActive:true});
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const report={documents:[],chatMessages:[],layouts:[],languageSwitchPreservesProgress:true,middleDotsOnlyInPersonalNames:true,blogContestListedLast:true,threeUserChapterThreePhotosAndZoom:true};
try{
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({key,seed,chatSeed})=>{localStorage.setItem(key,JSON.stringify(seed));localStorage.setItem('stillwater-xueli-chat:v1',JSON.stringify(chatSeed));},{key,seed,chatSeed});
 await page.goto(base+path);await expect(page.locator('#root')).toBeVisible();if(await page.locator('.viety-installer:not([hidden])').count())await page.locator('[data-viety-close]').click();await page.evaluate(()=>document.fonts.ready);
 const icons=await page.locator('.desktop-icon .native-desktop-art').evaluateAll(nodes=>nodes.map(el=>({app:el.closest('[data-app]').dataset.app,src:el.querySelector('img').src,width:el.querySelector('img').naturalWidth,height:el.querySelector('img').naturalHeight,displayWidth:el.querySelector('img').getBoundingClientRect().width,background:getComputedStyle(el).backgroundColor,border:getComputedStyle(el).borderWidth,shadow:getComputedStyle(el).boxShadow,labelSize:getComputedStyle(el.closest('[data-app]').querySelector('.icon-label')).fontSize})));
 expect(icons).toHaveLength(5);expect(new Set(icons.map(i=>i.src)).size).toBe(5);expect(icons.every(i=>i.width===32&&i.height===32&&i.displayWidth===72&&i.labelSize==='16px'&&i.border==='0px'&&i.shadow==='none'&&i.background==='rgba(0, 0, 0, 0)')).toBe(true);report.desktopIcons=icons.map(({src,...icon})=>icon);

 const snapshot=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 async function filesHome(){
  await page.locator('.desktop-icon[data-app=files]').click();
  if(await page.locator('.reader').count())await page.locator('.window-content [data-action=back-to-index]').first().click();
  while(await page.locator('[data-action=folder-home]').count())await page.locator('[data-action=folder-home]').click();
 }
 async function openFile(doc){
  await filesHome();
  if(doc.folderId==='unsorted'){await page.locator('[data-folder=personal]').click();await page.locator('[data-folder=unsorted]').click();}
  else await page.locator(`[data-folder="${doc.folderId}"]`).click();
  await page.locator(`[data-file="${doc.id}"]`).click();await expect(page.locator('.reader')).toHaveAttribute('data-document',doc.id);
 }
 async function language(){
  const before=await snapshot();await page.locator('[data-workspace=chat]').click();await page.locator('[data-case-language]').click();await page.locator('[data-workspace=computer]').click();await expect(page.locator('#root')).toBeVisible();
  const after=await snapshot();for(const field of ['read','choices','draft','annie','nora','clippings','query','casebookChapter','clickSound'])expect(after[field]).toEqual(before[field]);
 }
 for(const lang of ['en','zh']){
  if(lang==='zh')await language();
  for(const doc of COPY_DOCUMENTS){
   await openFile(doc);
   if(doc.kind==='blog'){
    await expect(page.locator('.blog-main h1')).toHaveText(clean(doc.title[lang]));
    await expect(page.locator('.blog-banner p')).toHaveText(BY_ID['blog-home'].paragraphs[lang][0]);
    await expect(page.locator('.blog-sidebar section').first().locator('p')).toHaveText(BY_ID['blog-about'].paragraphs[lang][0]);
    if(doc.blogPage==='post'||doc.blogPage==='about'||doc.blogPage==='links'){
     const parts=await page.locator('.blog-main .article-body > p,.blog-main .article-body > ul > li').allTextContents();expect(parts.map(clean)).toEqual(doc.paragraphs[lang].map(clean));
    }
    if(doc.blogPage==='post'){
     expect((await page.locator('.blog-comments article p').allTextContents()).map(clean)).toEqual(doc.comments.map(c=>clean(c.text[lang])));
     expect((await page.locator('.blog-comments article strong').allTextContents()).map(s=>clean(s).replace(/[:：]$/,''))).toEqual(doc.comments.map(c=>clean(c.name[lang])));
    }
    if(['home','archive'].includes(doc.blogPage)){
     const links=await page.locator('.blog-main h2 a,.blog-archive-month li a').allTextContents();expect(links.map(clean)).toEqual(['BLOG-01','BLOG-02','BLOG-03','BLOG-04'].map(id=>clean(BY_ID[id].title[lang])));
    }
   }else{
    await expect(page.locator('.article-heading h1')).toHaveText(clean((doc.heading||doc.title)[lang]));
    const parts=await page.locator('.reader .article-body > p,.reader .article-body > h2,.reader .article-body > ul > li').allTextContents();expect(parts.map(clean)).toEqual(doc.paragraphs[lang].map(clean));
   }
   if(['hotel-open-day','hotel-fifth-floor','hotel-cleared-room'].includes(doc.id)){
    const image=storyImages[doc.figure];await expect.poll(()=>page.locator('.reader .article-photo img').evaluate(img=>[img.naturalWidth,img.naturalHeight])).toEqual([image.width,image.height]);
    await expect(page.locator('.reader .article-photo figcaption')).toHaveCount(0);await page.locator(`.reader [data-photo="${doc.id}"]`).click();await expect(page.locator('.photo-dialog')).toBeVisible();await page.locator('[data-photo-zoom=in]').click();await expect(page.locator('.photo-scale')).not.toHaveText('100%');await page.keyboard.press('Escape');await expect(page.locator('.photo-dialog')).toHaveCount(0);
   }
   expectNameOnlyMiddleDots(await page.locator('#root').innerText());
   report.documents.push({id:doc.id,chapter:doc.chapter,lang,bodyMatches:true});
  }
  await page.locator('[data-workspace=chat]').click();
  for(const room of ['gg','wcr_new']){
   await page.locator(`[data-chat-room=${room}]`).first().click();
   expectNameOnlyMiddleDots(await page.locator('#wechat-host').innerText());
   const bubbles=(await page.locator('.chat-messages .chat-bubble').allTextContents()).map(clean);
   for(const [id,message] of Object.entries(story.messages).filter(([id,message])=>message.room===room&&message.kind!=='attachment'&&!id.startsWith('xueli.chapter-06')&&!id.startsWith('xueli.chapter-04-homicide.')&&!id.startsWith('xueli.chapter-04-company.')&&!id.startsWith('xueli.chapter-05'))){
    expect(bubbles).toContain(clean(message.text[lang==='en'?1:0]));report.chatMessages.push({id,room,lang,bodyMatches:true});
   }
  }
  await page.locator('[data-workspace=computer]').click();await expect(page.locator('#root')).toBeVisible();
 }
 await language();await expect(page.locator('html')).toHaveAttribute('lang','en');
 const layout=async(name,selector,min=23)=>{
  const bounds=await page.locator(selector).first().evaluate(el=>{const a=el.getBoundingClientRect(),p=el.closest('.window-content').getBoundingClientRect();return {left:a.left-p.left,right:p.right-a.right};});
  expect(bounds.left,name+' left inset').toBeGreaterThanOrEqual(min);report.layouts.push({name,...bounds});
 };
 for(const width of [1280,1440,2048]){
  await page.setViewportSize({width,height:1100});await page.locator('.desktop-icon[data-app=browser]').click();await page.locator('[data-action=browser-home]').click();
  await expect(page.locator('.window-title p')).toHaveText('Source search');await expect(page.locator('#query')).toHaveAttribute('placeholder','Enter a full name');await expect(page.locator('#root')).not.toContainText('WEB INDEX');await layout('browser-home-'+width,'.browser-home');await expect(page.locator('#address-form,#web-address,.browser-address')).toHaveCount(0);await expect(page.locator('.window-content input[type=search]')).toHaveCount(1);await layout('search-'+width,'.search-form');
  const right=await page.locator('.notebook-shortcut').evaluate(el=>el.closest('.window-content').getBoundingClientRect().right-el.getBoundingClientRect().right);expect(right).toBeGreaterThanOrEqual(23);
  await page.screenshot({path:output+'/browser-'+width+'.png'});
 }
 await page.setViewportSize({width:1440,height:1000});await filesHome();await page.locator('[data-folder=personal]').click();await layout('folder-title','.window-content > h1');
 await page.screenshot({path:output+'/files.png'});
 await page.locator('.desktop-icon[data-app=mail]').click();if(await page.locator('.reader').count())await page.locator('.browser-nav [data-action=back-to-index]').click();await layout('mail-title','.local-mail h1');await page.screenshot({path:output+'/mail.png'});
 await page.locator('.window-title [data-action=minimize]').click();await page.locator('.desktop-icon[data-app=casebook]').click();await layout('chapter-tab','.chapter-tabs button');await page.screenshot({path:output+'/notes.png'});
 await openFile(BY_ID['BLOG-04']);await layout('blog-frame','.outside-blog');await page.screenshot({path:output+'/blog.png'});
 await page.locator('.desktop-icon[data-app=casebook]').click();await expect(page.locator('.notebook-panel')).toBeVisible();await expect(page.locator('.blog-layout')).toHaveCSS('grid-template-columns',/^[\d.]+px$/);
 await expect(page.locator('.blog-sidebar')).toBeVisible();await page.screenshot({path:output+'/blog-with-notes.png'});
 expect(errors).toEqual([]);expect(report.documents).toHaveLength(COPY_DOCUMENTS.length*2);
 await writeFile(output+'/results.json',JSON.stringify(report,null,2)+'\n');console.log('PASS',report.documents.length,'document/language views and',report.chatMessages.length,'message/language views; real language switches preserve all progress; layouts checked at 1280/1440/2048.');
 await context.close();
}finally{await browser.close();}
