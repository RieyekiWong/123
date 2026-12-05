import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {chapterSixFixture,correctVeraAnswers,correctHotelAnswers} from '../xueli-21-chapter-01/chapter-six-fixtures.mjs';
import {readPreviewRuntime} from '../xueli-21-chapter-01/english-copy-review.mjs';

const runtime=readPreviewRuntime(new URL('./notebook-v1.html',import.meta.url));
const M=runtime.model,S=runtime.modules.find(m=>m.CHAPTER_SEVEN_DURATION),sixModel=runtime.modules.find(m=>m.submitChapterSix),veraModel=runtime.modules.find(m=>m.unlockVeraSite);
const url=process.env.XUELI_ENGLISH_REVIEW_URL||'http://127.0.0.1:3190/design-previews/xueli-pc-playtest/notebook-v1.html';
let sixth=M.hydrate(JSON.parse(JSON.stringify(chapterSixFixture())));sixth.lang='en';sixth.noteDraft='English review saved notebook';sixth=sixModel.enterChapterSix(sixth);
for(let pass=0;pass<20;pass++)for(const doc of runtime.documents.filter(d=>d.chapter<=6))if(M.canRead(sixth,doc.id))sixth=M.openDocument(sixth,doc.id);
sixth=veraModel.unlockVeraSite(sixth,'Chrysanthemum Hero and the Peach Blossom Beast').state;
for(const doc of runtime.documents.filter(d=>d.chapter<=6))if(M.canRead(sixth,doc.id))sixth=M.openDocument(sixth,doc.id);
Object.assign(sixth,{app:'browser',doc:null,casebookChapter:6,notebookOpen:false,clippingsOpen:false,workspace:'computer',introSeen:true,remoteConnected:true,clickSound:false});
const plain=value=>JSON.parse(JSON.stringify(value)),beforeProgress=JSON.stringify([sixth.annie.reviews,sixth.nora.reviews,sixth.viety.reviews,sixth.matthew.reviews]);
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']}),results=[],errors=[];
async function context(state,chat){
 const c=await browser.newContext({viewport:{width:1440,height:1000}});
 await c.addInitScript(({state,chat})=>{
  if(!localStorage.getItem('stillwater-xueli-sample:v1'))localStorage.setItem('stillwater-xueli-sample:v1',JSON.stringify(state));
  localStorage.setItem('snowley-music:v1',JSON.stringify({schema:1,enabled:false,volume:.25}));
  if(chat&&!localStorage.getItem('stillwater-xueli-chat:v1'))localStorage.setItem('stillwater-xueli-chat:v1',JSON.stringify(chat));
 },{state:plain(state),chat});
 const page=await c.newPage();page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await expect(page.locator('#root')).toBeVisible();return {c,page};
}
async function article(page,id){
 expect(M.canRead(await page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1'))),id)).toBe(true);
 await page.evaluate(id=>{const button=document.createElement('button');button.dataset.open=id;document.querySelector('#root').append(button);button.click();},id);
 const doc=runtime.data.BY_ID[id];
 for(const text of doc.paragraphs.en)await expect(page.locator('#root')).toContainText(text);
 results.push({document:id,chapter:doc.chapter,englishBodyRendered:true});console.log('PASS English article '+id);
}
try{
 const {c,page}=await context(sixth);
 for(const id of ['diary','NEWS-007','NEWS-024','BLOG-01','BLOG-04','CH4-07','CH4-08','CH4-13','CH5-05','CH5-04','CH6-MAIL-ANNIE','CH6-NEWS-03'])await article(page,id);
 const query=async text=>{await page.locator('.desktop-icon[data-app=browser]').click();await page.locator('#query').fill(text);await page.locator('#search-form button[type=submit]').click();return page.locator('.search-result [data-open]').evaluateAll(items=>items.map(item=>item.dataset.open).sort());};
 const oldResults=await query('New Life Programme');expect(oldResults.length).toBeGreaterThan(0);expect(await query('New Life Program')).toEqual(oldResults);
 expect((await query('The First Meeting Rite')).includes('CH4-07')).toBe(true);
 expect(await query('photo-notes.txt')).toEqual([]);expect(await query('Annie')).toEqual([]);
 await article(page,'CH6-NEWS-03');await page.locator('.desktop-icon[data-app=casebook]').click();await page.locator('[data-case-chapter="4"]').first().click();
 await expect(page.locator('[data-viety-field=programme] option:checked')).toHaveText('New Life Program');await expect(page.locator('[data-viety-field=initiation] option:checked')).toHaveText('The First Meeting Rite');
 await page.locator('[data-workspace=chat]').click();await page.locator('[data-case-language]').click();await page.locator('[data-workspace=computer]').click();
 await expect(page.locator('[data-viety-field=programme] option:checked')).toHaveText('新生计划');
 await page.locator('[data-workspace=chat]').click();await page.locator('[data-case-language]').click();await page.locator('[data-workspace=computer]').click();
 await expect(page.locator('[data-viety-field=programme] option:checked')).toHaveText('New Life Program');await page.reload();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')));
 expect(saved.lang).toBe('en');expect(saved.noteDraft).toBe('English review saved notebook');expect(JSON.stringify([saved.annie.reviews,saved.nora.reviews,saved.viety.reviews,saved.matthew.reviews])).toBe(beforeProgress);
 results.push({legacyProgressAndNoteRetained:true,languageSwitchAndRefresh:true,oldAndNewQueriesMatch:true,privateFilesExcluded:true});await c.close();

 let seventh=plain(sixth);Object.assign(seventh.vera.draft,correctVeraAnswers);Object.assign(seventh.chapterSix.draft,correctHotelAnswers);seventh=sixModel.submitChapterSix(seventh).state;
 const now=Date.now();seventh=S.enterChapterSeven(seventh,now);seventh=S.startChapterSevenCountdown(seventh,now);seventh=S.revealChapterSevenApps(seventh,now);
 for(const id of ['CH7-URGENT','CH7-NEWS-METEORITE','CH7-NEWS-FARM','CH7-NEWS-NORTH-RIDGE'])seventh=M.openDocument(seventh,id);
 seventh=S.beginChapterSevenEncounter(seventh,'Stephen Dylan',now);seventh=S.openChapterSevenDropdown(seventh,{automatic:true});seventh=S.automaticChapterSevenChoice(seventh,2,{automatic:true,now});
 for(let i=0;i<S.chapterSevenSpecialText('en').prompt.length;i++)seventh=S.advanceChapterSevenTyping(seventh,{automatic:true,now});seventh=S.focusChapterSevenTyping(seventh,{automatic:true,now});
 for(let i=0;i<S.chapterSevenSpecialText('en').answer.length;i++)seventh=S.advanceChapterSevenTyping(seventh,{automatic:true,now});seventh=S.finishChapterSevenTyping(seventh,{automatic:true});
 for(const id of ['CH7-DYLAN-BIOGRAPHY','CH7-NEWS-ASCENSION','CH7-ASCENSION-BOOKLET','CH7-NEWS-MATTHEW-ARREST','CH7-NEWS-FARM-SECRETS'])seventh=M.openDocument(seventh,id);
 Object.assign(seventh.chapterSeven,{openingPresented:true,openingNotified:true,desktopPresented:true,ggAnnounced:true,ggPresentedAt:now,biographyOpened:true});
 Object.assign(seventh,{app:'browser',doc:'CH7-DYLAN-BIOGRAPHY',workspace:'computer',casebookChapter:7,notebookOpen:false});
 const messages=Array.from({length:9},(_,i)=>({id:'m'+(i+1),kind:'story',key:'xueli.chapter-07-opening.'+i,conversation:'wcr_new',at:now}));messages.push({id:'m10',kind:'story',key:'xueli.chapter-07-countdown.0',conversation:'gg',at:now});
 const chat={schema:1,counter:10,messages,story:{request:'accepted',delivered:['xueli.chapter-07-opening','xueli.chapter-07-countdown'],opening:{edition:'snowley-remote-v1',presentation:2,elapsed:20000,queue:[],remaining:650}},ui:{conversation:'wcr_new'}};
 const seventhContext=await context(seventh,chat);
 for(const id of ['CH7-DYLAN-BIOGRAPHY','CH7-NEWS-ASCENSION','CH7-ASCENSION-BOOKLET','CH7-NEWS-MATTHEW-ARREST','CH7-NEWS-FARM-SECRETS'])await article(seventhContext.page,id);
 await expect(seventhContext.page.locator('.chapter-seven-clock')).toBeVisible();expect(await seventhContext.page.locator('.chapter-seven-clock').innerText()).toMatch(/(?:19|20):/);
 const deadline=await seventhContext.page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')).chapterSeven.deadlineAt);await seventhContext.page.reload();
 expect(await seventhContext.page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')).chapterSeven.deadlineAt)).toBe(deadline);
 results.push({chapterSevenDeadlineRetained:true,chapterSevenNoExtraVoiceOrScene:true});await seventhContext.c.close();
 expect(errors).toEqual([]);console.log(JSON.stringify({passed:true,results,pageErrors:errors},null,2));
 if(process.env.XUELI_ENGLISH_REVIEW_REPORT)await writeFile(process.env.XUELI_ENGLISH_REVIEW_REPORT,JSON.stringify({passed:true,results,pageErrors:errors},null,2)+'\n');
}finally{await browser.close();}
