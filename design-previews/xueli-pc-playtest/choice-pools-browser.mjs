import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {fresh,openDocument,submitChoices} from '../xueli-21-chapter-01/chapter-model.js';
import {annieAnswerOptions} from '../xueli-21-chapter-01/annie-model.js';
import {noraAnswerOptions} from '../xueli-21-chapter-01/nora-model.js';
import {readFileSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import vm from 'node:vm';

const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3144';
const paths=process.env.SNOWLEY_PATHS?.split(',')||['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/'];
const output=process.env.SNOWLEY_TEST_OUTPUT||'/tmp/snowley-choice-pool-checks';
const key='stillwater-xueli-sample:v1',chatKey='stillwater-xueli-chat:v1';
const first=submitChoices({...openDocument(openDocument(fresh(),'note'),'profile'),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
const seed=openDocument(first,'local-investigation-note');
Object.assign(seed,{introSeen:true,workspace:'computer',remoteConnected:true,app:'casebook',casebookChapter:2,clickSound:false,clippings:[{source:'note',text:'Retained local clipping'}],noteDraft:'Unfinished note',noteSource:'note'});
const vmContext=vm.createContext({});
for(const file of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','messenger-story.js'])vm.runInContext(readFileSync(new URL('../xueli-21-chapter-01/'+file,import.meta.url),'utf8'),vmContext);
const M=vmContext.StillwaterChatModel,D=vmContext.StillwaterStoryData,chatSeed=M.fresh();
chatSeed.story.request='accepted';M.deliver(chatSeed,'xueli.accepted');
for(let i=0;i<2000;i++)M.advance(chatSeed,100,{chatActive:true});
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const reports=[];
try {
 for(const path of paths)for(const lang of ['zh','en']) {
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(new URL(r.url()).hostname.endsWith('.test'))external.push(r.url());});
  await page.addInitScript(({key,chatKey,seed,chatSeed,lang})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,JSON.stringify({...seed,lang}));localStorage.setItem(chatKey,JSON.stringify(chatSeed));}},{key,chatKey,seed,chatSeed,lang});
  const snapshot=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const pool=selector=>page.locator(selector+' option').evaluateAll(nodes=>nodes.filter(n=>n.value).map(n=>({id:n.value,label:n.textContent})));
  const expectPool=async(prefix,field,options)=>expect(await pool(`#${prefix}-${field}`)).toEqual(options.map(o=>({id:o.id,label:o.label[lang]})));
  const choose=async(prefix,answers)=>{for(const [field,value] of Object.entries(answers))await page.locator(`#${prefix}-${field}`).selectOption(value);};
  const noNewsRead=async()=>expect((await snapshot()).read.filter(id=>id.startsWith('NEWS-')||id.startsWith('hotel-')||id.startsWith('BLOG-')||id.startsWith('blog-'))).toEqual([]);
  await page.clock.install();await page.goto(base+path);await expect(page.locator('#annie-form')).toBeVisible();
  await expect(page.locator('.annie-question')).toHaveCount(4);await expect(page.locator('[data-case-chapter="3"]')).toHaveCount(0);
  for(const field of ['surname','given','company','tenure','occupation'])await expectPool('annie',field,annieAnswerOptions(seed,field));
  await expect(page.locator('#annie-occupation option[value="面包店经营者"]')).toHaveText(lang==='zh'?'面包店经营者':'Bakery owner');
  await noNewsRead();
  await choose('annie',{surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年',occupation:'学校教师'});
  await page.locator('#annie-form button[type=submit]').click();await expect(page.locator('#annie-feedback')).toContainText('04');
  expect(Object.keys((await snapshot()).annie.reviews)).toEqual(['1','2','3']);await expect(page.locator('[data-case-chapter="3"]')).toHaveCount(0);
  await page.locator('#annie-occupation').selectOption('面包店经营者');await page.reload();
  await expect(page.locator('#annie-occupation')).toHaveValue('面包店经营者');await expect(page.locator('[data-case-chapter="3"]')).toHaveCount(0);
  await page.locator('#annie-form button[type=submit]').click();
  expect(Object.keys((await snapshot()).annie.reviews)).toEqual(['1','2','3','4']);await noNewsRead();
  await expect(page.locator('#annie-feedback')).toContainText(lang==='zh'?'前四题已核对':'The first four questions have been reviewed');
  await page.screenshot({path:output+'/'+(path.includes('xueli-21')?'source':'bundle')+'-bakery-'+lang+'.png'});
  await page.locator('[data-case-chapter="3"]').first().click();await expect(page.locator('.nora-question')).toHaveCount(4);
  const chapter3=await snapshot(),noraFields=['employeeSurname','employeeGiven','position','observation','authorSurname','authorGiven'];
  for(const field of noraFields)await expectPool('nora',field,noraAnswerOptions(chapter3,field));
  await choose('nora',{employeeSurname:'bell',employeeGiven:'nora',position:'night-receptionist',observation:'locked-rooms',authorSurname:'bell',authorGiven:'noel'});
  expect((await snapshot()).chapterMail['chapter-03-blog']).toBeUndefined();
  await page.locator('#nora-observation').selectOption('cleared-early');
  expect((await snapshot()).chapterMail['chapter-03-blog'].announced).toBe(true);expect((await snapshot()).nora.reviews).toEqual({});
  await page.clock.runFor(120000);await expect(page.locator('#root')).toBeVisible();
  expect((await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),chatKey)).messages.filter(m=>m.key?.startsWith('xueli.nora-blog.'))).toHaveLength(4);
  await page.locator('#nora-observation').selectOption('locked-rooms');await page.reload();
  expect((await snapshot()).chapterMail['chapter-03-blog'].announced).toBe(true);expect((await snapshot()).nora.reviews).toEqual({});
  await page.locator('#nora-observation').selectOption('cleared-early');
  await expect(page.locator('.chapter-continuation')).toHaveCount(0);await page.locator('#nora-form button[type=submit]').click();
  expect(Object.keys((await snapshot()).nora.reviews)).toEqual(['1','2','3']);await expect(page.locator('#nora-feedback')).toContainText('04');
  await expect(page.locator('.chapter-continuation')).toHaveCount(0);
  await page.locator('#nora-authorSurname').selectOption('parker');await page.reload();
  await expect(page.locator('#nora-authorSurname')).toHaveValue('parker');await expect(page.locator('.chapter-continuation')).toHaveCount(0);
  await page.locator('#nora-form button[type=submit]').click();await expect(page.locator('.chapter-continuation')).toBeVisible();await expect(page.locator('.viety-installer')).toBeVisible();await page.locator('[data-viety-close]').click();
  await noNewsRead();expect(Object.keys((await snapshot()).nora.reviews)).toEqual(['1','2','3','4']);
  await page.clock.runFor(180000);await expect(page.locator('#root')).toBeVisible();
  const assertMessages=async()=>{
   const chat=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),chatKey);
   for(const batch of ['xueli.chapter-02','xueli.nora-blog','xueli.chapter-03']){
    const messages=chat.messages.filter(m=>m.key?.startsWith(batch+'.'));
    expect(messages.map(m=>m.key)).toEqual(Array.from(D.batches[batch].keys));
   }
  };
  await assertMessages();await page.reload();await page.clock.runFor(60000);await assertMessages();
  await page.locator('[data-workspace=chat]').click();await page.locator('[data-chat-room=wcr_new]').first().click();
  const messageTexts=await page.locator('.chat-bubble').allTextContents();
  for(const batch of ['xueli.chapter-02','xueli.nora-blog','xueli.chapter-03'])for(const messageKey of D.batches[batch].keys)expect(messageTexts).toContain(D.messages[messageKey].text[lang==='en'?1:0]);
  await page.locator('.chat-heading [data-connect-remote]').click();await page.clock.runFor(500);
  await expect(page.locator('.chapter-continuation')).toBeVisible();await noNewsRead();
  const preserved=await snapshot();expect(preserved.clickSound).toBe(false);expect(preserved.clippings).toEqual(seed.clippings);expect(preserved.noteDraft).toBe(seed.noteDraft);
  await page.locator('.desktop-icon[data-app=browser]').click();
  const query=async text=>{await page.locator('#query').fill(text);await page.locator('#search-form button').click();};
  for(const q of ['王楚人','photo-notes.txt','June_Ward_reply_2023-10-15.eml','静水','旅馆','Nora','Bell','诺拉 贝尔','Nora Bell','人体资源档案']){await query(q);await expect(page.locator('.search-result')).toHaveCount(0);}
  await query(lang==='zh'?'静水旅馆':'Stillwater Hotel');await expect(page.locator('.search-result')).toHaveCount(1);
  await page.locator('.search-result [data-open=hotel-open-day]').click();
  await query(lang==='zh'?'诺拉 贝尔':'Nora Bell');await expect(page.locator('.search-result')).toHaveCount(2);
  await page.locator('.desktop-icon[data-app=casebook]').click();await page.locator('[data-case-chapter="3"]').first().click();
  for(const field of noraFields)await expectPool('nora',field,noraAnswerOptions(chapter3,field));
  await page.locator('[data-case-chapter="2"]').first().click();const afterRead=await snapshot();
  for(const field of ['surname','given','company','tenure','occupation','dormitory','controller','destination','officerSurname','officerGiven','records'])await expectPool('annie',field,annieAnswerOptions(afterRead,field));
  expect(errors).toEqual([]);expect(external).toEqual([]);
  reports.push({path,lang,fullFixedAnniePoolsAtChapterEntry:true,fullFixedNoraPoolsAtChapterEntry:true,bakeryOwnerPassesWithoutNewsReads:true,wrongAnswersRejected:true,explicitSubmissionForFormalReviews:true,blogSentWhenThreeDraftAnswersCorrectWithoutSubmission:true,wrongThirdAnswerDoesNotSendBlog:true,earnedLinkSurvivesEditedDraftAndRefresh:true,noraFourAnswersPassWithoutNewsReads:true,chapterAndSearchGatesRetained:true,poolsStableAfterReading:true,refreshAndWechatReconnect:true,savedClippingsAndMuteRetained:true,exactAuthorMessagesOnce:true,noExternalBlogRequests:true});
  console.log('PASS fixed choice pools',path,lang);await context.close();
 }
 await writeFile(output+'/results.json',JSON.stringify(reports,null,2)+'\n');
} finally {await browser.close();}
