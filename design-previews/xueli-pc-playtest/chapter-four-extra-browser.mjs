import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {fresh,openDocument,submitChoices} from '../xueli-21-chapter-01/chapter-model.js';
import {submitAnnie} from '../xueli-21-chapter-01/annie-model.js';
import {submitNora} from '../xueli-21-chapter-01/nora-model.js';
import {BY_ID} from '../xueli-21-chapter-01/chapter-data.js';
import {expectNameOnlyMiddleDots} from './playtest-helpers.mjs';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import vm from 'node:vm';

const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3144';
const paths=process.env.SNOWLEY_PATHS?.split(',')||['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/'];
const output=process.env.SNOWLEY_TEST_OUTPUT||'/tmp/snowley-chapter-four-extra-checks';
const key='stillwater-xueli-sample:v1',chatKey='stillwater-xueli-chat:v1',clean=s=>String(s).replace(/\s+/g,' ').trim();
const approved=JSON.parse(await readFile(new URL('../xueli-21-chapter-01/handoff/chapter-04/approved-extra.zh.json',import.meta.url),'utf8'));
let seed=submitChoices({...openDocument(openDocument(fresh(),'note'),'profile'),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
seed=openDocument(seed,'local-investigation-note');Object.assign(seed.annie.draft,{surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年',occupation:'面包店经营者'});seed=submitAnnie(seed).state;
Object.assign(seed.nora.draft,{employeeSurname:'bell',employeeGiven:'nora',position:'night-receptionist',observation:'cleared-early',authorSurname:'parker',authorGiven:'noel'});seed=submitNora(seed).state;
Object.assign(seed,{introSeen:true,workspace:'computer',remoteConnected:true,app:'viety',casebookChapter:4,clickSound:false,vietyInstall:{started:true,progress:100,open:false},noteDraft:'Keep this draft',clippings:[{source:'note',text:'Keep this clipping'}]});
const c=vm.createContext({});for(const file of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','../xueli-21-chapter-01/messenger-story.js'])vm.runInContext(await readFile(new URL(file,import.meta.url),'utf8'),c);
const M=c.StillwaterChatModel,D=c.StillwaterStoryData,chatSeed=M.fresh();chatSeed.story.request='accepted';
for(const id of Object.keys(D.batches).filter(id=>!['xueli.opening','xueli.remote-ready','xueli.chapter-04-company'].includes(id)))M.deliver(chatSeed,id);
for(let i=0;i<5000;i++)M.advance(chatSeed,100,{chatActive:true});
await mkdir(output,{recursive:true});const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']}),reports=[];
try{
 for(const path of paths)for(const lang of ['zh','en']){
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[],external=[];
  page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(new URL(r.url()).hostname.endsWith('.test'))external.push(r.url());});
  await page.addInitScript(({key,chatKey,seed,chatSeed,lang})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,JSON.stringify({...seed,lang}));localStorage.setItem(chatKey,JSON.stringify(chatSeed));}},{key,chatKey,seed,chatSeed,lang});
  await page.clock.install({time:new Date('2026-12-03T08:00:00Z')});await page.clock.pauseAt(new Date('2026-12-03T08:00:01Z'));
  const snapshot=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const chat=()=>page.evaluate(chatKey=>JSON.parse(localStorage.getItem(chatKey)),chatKey);
  const hintMessages=async()=>(await chat()).messages.filter(m=>m.key?.startsWith('xueli.chapter-04-company.'));
  const dismiss=async()=>{for(let i=0;i<10;i++){const button=page.locator('[data-dismiss-chapter-mail]:visible,[data-keep-investigating]:visible');if(!await button.count())break;await button.click();}};
  const browserApp=async()=>{await dismiss();await page.locator('.desktop-icon[data-app=browser]').click();await expect(page.locator('.window-content input[type=search]')).toHaveCount(1);};
  const query=async q=>{await page.locator('#query').fill(q);await page.locator('#search-form button[type=submit]').click();};
  const open=async id=>{await dismiss();await page.locator(`[data-open="${id}"]`).click();await expect(page.locator('.reader')).toHaveAttribute('data-document',id);};
  const notes=async chapter=>{if(await page.locator('.window-title [data-action=minimize]').count())await page.locator('.window-title [data-action=minimize]').click();await page.locator('.desktop-icon[data-app=casebook]').click();await page.locator(`[data-case-chapter="${chapter}"]`).click();};
  const article=async id=>{expect((await page.locator('.reader .article-body > p').allTextContents()).map(clean)).toEqual(BY_ID[id].paragraphs[lang].map(clean));await expect(page.locator('.article-heading h1')).toHaveText(BY_ID[id].title[lang]);expectNameOnlyMiddleDots(await page.locator('.window-content').innerText());};
  await page.goto(base+path);await expect(page.locator('.viety-featured .viety-source')).toHaveCount(6);await expect(page.locator('.viety-public-app input,#viety-search-form')).toHaveCount(0);
  const entry=await snapshot(),enteredAt=entry.viety.enteredAt;expect(Number.isFinite(enteredAt)).toBe(true);expect(entry.viety.guideReady).toBe(false);expect(await hintMessages()).toHaveLength(0);

  // The new reports are available immediately, without a hint or a reviewed question.
  await browserApp();
  const queries=lang==='zh'?[['湖区就业援助基金会','CH4-15'],['湖区设施管理公司','CH4-16'],['新生计划','CH4-14']]:[['Lake District Employment Assistance Foundation','CH4-15'],['Lake District Facilities Management Company','CH4-16'],['New Life Programme','CH4-14']];
  for(const [q,id]of queries){await query(q);await expect(page.locator(`[data-open="${id}"]`)).toHaveCount(1);await open(id);await article(id);}
  await expect(page.locator('.reader .article-photo img')).toBeVisible();expect(await page.locator('.reader .article-photo').evaluate(el=>el.previousElementSibling?.textContent)).toBe(BY_ID['CH4-14'].paragraphs[lang][1]);
  await page.locator('[data-photo=CH4-14]').click();await expect(page.locator('.photo-dialog')).toBeVisible();await page.locator('[data-photo-zoom=in]').click();await expect(page.locator('.photo-scale')).not.toHaveText('100%');await page.keyboard.press('Escape');
  expect(await hintMessages()).toHaveLength(0);await notes(4);await expect(page.locator('.viety-question')).toHaveCount(4);await expect(page.locator('#viety-officerSurname,.viety-question[data-question="5"]')).toHaveCount(0);

  // Five minutes continue through a refresh and a visit to WeChat, without solving question two.
  await page.clock.runFor(120000);await page.reload();expect((await snapshot()).viety.enteredAt).toBe(enteredAt);expect(await hintMessages()).toHaveLength(0);
  await page.locator('[data-workspace=chat]').click();await page.clock.runFor(179000);expect(await hintMessages()).toHaveLength(0);await page.locator('[data-workspace=computer]').click();await page.clock.runFor(10000);
  await expect.poll(async()=>(await hintMessages()).length).toBe(3);const timed=await snapshot();expect(timed.workspace).toBe('computer');expect(timed.viety.reviews['2']).toBeUndefined();expect(timed.chapterMail['chapter-04-company'].announced).toBe(true);
  await page.locator('[data-workspace=chat]').click();await page.locator('[data-chat-room=wcr_new]').first().click();const expectedMessage=lang==='zh'?approved.dialogue:D.batches['xueli.chapter-04-company'].keys.map(key=>D.messages[key].text[1]).join('\n\n');const bubble=page.locator('.chat-bubble').filter({hasText:lang==='zh'?'你还记得之前查过的那家公司吗':'Do you remember that company you looked into before'});await expect(bubble).toHaveCount(1);expect(await page.locator('[data-story-key^="xueli.chapter-04-company."] .chat-bubble').allTextContents()).toEqual(expectedMessage.split('\n\n'));expect(await bubble.evaluate(el=>getComputedStyle(el).whiteSpace)).toBe('pre-wrap');
  await page.reload();await page.clock.runFor(2000);expect(await hintMessages()).toHaveLength(3);await page.locator('[data-workspace=computer]').click();await page.clock.runFor(500);

  // Annie's two later answers can be filled now and are not chapter-four requirements.
  await notes(2);await page.locator('#annie-dormitory').selectOption('雪梨镇旧湖区松林路47号');await page.locator('#annie-controller').selectOption('位体教');await page.locator('#annie-form button[type=submit]').click();
  await expect(page.locator('.annie-question[data-question="5"] .reviewed-answer')).toBeVisible();await expect(page.locator('.annie-question[data-question="6"] .reviewed-answer')).toBeVisible();const backfilled=await snapshot();expect(Object.keys(backfilled.annie.reviews)).toEqual(['1','2','3','4','5','6']);
  await page.reload();const restoredAnnie=(await snapshot()).annie.reviews;expect(Object.keys(restoredAnnie)).toEqual(Object.keys(backfilled.annie.reviews));for(const [id,review] of Object.entries(backfilled.annie.reviews))for(const [field,value] of Object.entries(review))expect(restoredAnnie[id][field]).toBe(value);expect((await snapshot()).nora).toEqual(entry.nora);expect((await snapshot()).choices).toEqual(entry.choices);expect((await snapshot()).noteDraft).toBe(entry.noteDraft);expect((await snapshot()).clippings).toEqual(entry.clippings);

  // The original chapter-four chain still works, including the latest Daniel Mercer lookup.
  await browserApp();await query(lang==='zh'?'托马斯·哈德森':'Thomas Hudson');await open('CH4-10');await article('CH4-10');await expect(page.locator('.article-body')).not.toContainText(lang==='zh'?'新生计划':'New Life');
  await query(lang==='zh'?'丹尼尔·默瑟':'Daniel Mercer');await expect(page.locator('[data-open=CH4-10]')).toHaveCount(1);await query(lang==='zh'?'托马斯哈德森':'Thomas Hudson');await open('CH4-11');await article('CH4-11');
  await query(lang==='zh'?'新生计划':'New Life Programme');for(const id of ['CH4-11','CH4-12','CH4-14'])await expect(page.locator(`[data-open="${id}"]`)).toHaveCount(1);await open('CH4-12');
  await expect.poll(()=>page.locator('.reader .article-photo img').evaluate(img=>[img.naturalWidth,img.naturalHeight])).toEqual([3000,2048]);await page.locator('[data-photo=CH4-12]').click();await expect(page.locator('.photo-dialog')).toBeVisible();await page.keyboard.press('Escape');
  await notes(4);const opening={initiation:'初识礼',recording:'见证录音',archive:'湖区资料保存中心',programme:'新生计划'};for(const [f,value] of Object.entries(opening))await page.locator('#viety-'+f).selectOption(value);await page.locator('#viety-case-form button[type=submit]').click();await expect(page.locator('.viety-question')).toHaveCount(4);await expect(page.locator('#viety-feedback')).toHaveText(lang==='zh'?'当前题目已核对。':'The current questions have been reviewed.');expect(Object.keys((await snapshot()).viety.reviews)).toHaveLength(4);expect(await hintMessages()).toHaveLength(3);
  await browserApp();await query(lang==='zh'?'保罗·米勒':'Paul Miller');expect((await snapshot()).read).not.toContain('CH4-13');await notes(4);await expect(page.locator('.viety-question')).toHaveCount(4);
  await browserApp();await query(lang==='zh'?'保罗米勒':'Paul Miller');await open('CH4-13');await article('CH4-13');await expect.poll(()=>page.locator('.reader .article-photo img').evaluate(img=>[img.naturalWidth,img.naturalHeight])).toEqual([749,500]);expect(await page.locator('.reader .article-photo').evaluate(el=>!!el.closest('.article-header'))).toBe(true);await expect(page.locator('.article-photo figcaption')).toHaveCount(0);
  await page.locator('[data-photo=CH4-13]').click();await page.locator('[data-photo-zoom=in]').click();await expect(page.locator('.photo-scale')).not.toHaveText('100%');await page.keyboard.press('Escape');
  await notes(4);await expect(page.locator('.viety-question')).toHaveCount(5);await page.locator('#viety-officerSurname').selectOption('reed');await page.locator('#viety-officerGiven').selectOption('matthew');await page.locator('#viety-case-form button[type=submit]').click();await expect(page.locator('#viety-complete')).toBeVisible();expect(Object.keys((await snapshot()).viety.reviews)).toHaveLength(5);await expect(page.locator('.police-installer')).toBeVisible();await page.locator('[data-police-close]').click();await page.locator('#viety-case-form button[type=submit]').click();await page.clock.runFor(310000);await page.reload();expect(await hintMessages()).toHaveLength(3);await expect(page.locator('#viety-complete')).toBeVisible();
  await browserApp();for(const q of ['设施','基金会','托马斯','Thomas','王楚人','photo-notes.txt','CH4-16','人体资源档案']){await query(q);await expect(page.locator('.search-result')).toHaveCount(0);}
  const final=await snapshot();expect(final.annie.reviews['5']).toBeDefined();expect(final.annie.reviews['6']).toBeDefined();expect(final.clickSound).toBe(false);expect(errors).toEqual([]);expect(external).toEqual([]);
  await page.screenshot({path:output+'/'+(path.includes('xueli-21')?'source':'bundle')+'-'+lang+'.png'});reports.push({path,lang,threeExactFinalArticles:true,specifiedChineseEnglishQueries:true,allArticlesAvailableBeforeHintAndAnswers:true,existingDanielThomasProgrammePaulChain:true,annieFiveSixBackfillVerifiedAndSaved:true,annieBackfillNotRequiredForMainChapter:true,fourOpeningQuestionsOnly:true,searchResultAloneDoesNotShowFifth:true,readingHomicideShowsFifth:true,allFiveFormalReviewsWork:true,guideAfterFiveMinutesWithoutQuestionTwo:true,timerSurvivesRefreshAndWechat:true,exactMultilineMessageOnce:true,noForcedWorkspaceSwitch:true,threeOriginalPhotosWithZoom:true,homicidePhotoBeforeBody:true,privateAndFutureQueriesBlocked:true,oldProgressAndClippingsPreserved:true,noExternalTestRequests:true});console.log('PASS fourth-chapter additions',path,lang);await context.close();
 }
 await writeFile(output+'/results.json',JSON.stringify(reports,null,2)+'\n');
}finally{await browser.close();}
