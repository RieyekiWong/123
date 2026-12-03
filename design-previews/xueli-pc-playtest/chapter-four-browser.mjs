import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {fresh,openDocument,submitChoices} from '../xueli-21-chapter-01/chapter-model.js';
import {submitAnnie} from '../xueli-21-chapter-01/annie-model.js';
import {submitNora} from '../xueli-21-chapter-01/nora-model.js';
import {CHAPTER_FOUR_DOCUMENTS} from '../xueli-21-chapter-01/chapter-four-data.js';
import {vietyAnswerOptions} from '../xueli-21-chapter-01/viety-model.js';
import {expectNameOnlyMiddleDots,filesHome} from './playtest-helpers.mjs';
import {mkdir,writeFile} from 'node:fs/promises';

const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3144';
const paths=process.env.SNOWLEY_PATHS?.split(',')||['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/'];
const output=process.env.SNOWLEY_TEST_OUTPUT||'/tmp/snowley-chapter-four-checks';
const key='stillwater-xueli-sample:v1',clean=s=>String(s).replace(/\s+/g,' ').trim();
let seed=submitChoices({...openDocument(openDocument(fresh(),'note'),'profile'),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
seed=openDocument(seed,'local-investigation-note');Object.assign(seed.annie.draft,{surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年',occupation:'面包店经营者'});seed=submitAnnie(seed).state;
Object.assign(seed.nora.draft,{employeeSurname:'bell',employeeGiven:'nora',position:'night-receptionist',observation:'cleared-early',authorSurname:'parker',authorGiven:'noel'});seed=submitNora(seed).state;
Object.assign(seed,{introSeen:true,workspace:'computer',remoteConnected:true,app:'casebook',casebookChapter:3,clickSound:false,vietyInstall:{started:true,open:true,progress:95},clippings:[{source:'note',text:'Keep this excerpt'}],noteDraft:'Keep my draft'});
await mkdir(output,{recursive:true});const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']}),reports=[];
try{
 for(const path of paths)for(const lang of ['zh','en']){
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[],external=[],downloads=[];
  page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(e.message));page.on('download',d=>downloads.push(d.suggestedFilename()));page.on('request',r=>{if(new URL(r.url()).hostname.endsWith('.test'))external.push(r.url());});
  await page.addInitScript(({key,seed,lang})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({...seed,lang}));const pending=sessionStorage.getItem('chapter4-next-save');if(pending){localStorage.setItem(key,pending);sessionStorage.removeItem('chapter4-next-save');}},{key,seed,lang});
  await page.clock.install({time:new Date('2026-12-02T18:00:00Z')});await page.clock.pauseAt(new Date('2026-12-02T18:00:01Z'));
  const snapshot=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const main=()=>page.locator('.window-content');
  const query=async text=>{await page.locator('#query').fill(text);await page.locator('#search-form button[type=submit]').click();};
  const source=async id=>{for(let i=0;i<8;i++){const dismiss=page.locator('[data-dismiss-chapter-mail]:visible,[data-keep-investigating]:visible');if(!await dismiss.count())break;await dismiss.click();}await page.locator(`[data-open="${id}"]`).click();await expect(page.locator('.reader')).toHaveAttribute('data-document',id);};
  const body=async id=>{const doc=CHAPTER_FOUR_DOCUMENTS.find(d=>d.id===id);await expect(page.locator('.article-heading h1')).toHaveText(doc.title[(await snapshot()).lang]);expect((await page.locator('.reader .article-body > p,.reader .article-body > h2,.reader .article-body > ul > li').allTextContents()).map(clean)).toEqual(doc.paragraphs[(await snapshot()).lang].map(clean));expectNameOnlyMiddleDots(await main().innerText());};
  const changeLanguage=async()=>{const before=await snapshot();await page.locator('[data-workspace=chat]').click();await page.locator('[data-case-language]').click();await page.locator('[data-workspace=computer]').click();await page.clock.runFor(500);const after=await snapshot();for(const field of ['choices','annie','nora','viety','read','clippings','noteDraft','clickSound'])expect(after[field]).toEqual(before[field]);};
  const replaceSave=async save=>{await page.evaluate(save=>sessionStorage.setItem('chapter4-next-save',JSON.stringify(save)),save);await page.reload();};

  await page.goto(base+path);await expect(page.locator('.desk-brand')).toHaveText(lang==='zh'?'远程控制':'Remote control');await expect(page.locator('.desk-sub')).toHaveCount(0);await expect(page.locator('.viety-installer')).toBeVisible();await expect(page.locator('.desktop-icon[data-app=viety]')).toHaveCount(0);await expect(page.locator('[data-case-chapter="4"]')).toHaveCount(0);
  const before=await snapshot();await page.clock.runFor(400);await expect(page.locator('.viety-installer')).toBeHidden();await expect(page.locator('.viety-public-app')).toBeVisible();await expect(page.locator('.viety-featured .viety-source')).toHaveCount(6);await expect(page.locator('.viety-public-app input,.viety-public-app form[role=search],#viety-search-form')).toHaveCount(0);
  expect((await snapshot()).vietyInstall.progress).toBe(100);const installed=await snapshot();for(const field of ['choices','annie','nora','read','clippings','noteDraft','clickSound'])expect(installed[field]).toEqual(before[field]);
  expect(await page.locator('.viety-featured [data-open]').evaluateAll(nodes=>nodes.map(n=>n.dataset.open))).toEqual(['CH4-01','CH4-02','CH4-03','CH4-04','CH4-05','CH4-06']);
  await expect(page.locator('.viety-featured')).not.toContainText(CHAPTER_FOUR_DOCUMENTS[10].title[lang]);
  const mark=page.locator('.viety-public-header img');expect(await mark.evaluate(img=>[img.naturalWidth,img.naturalHeight,getComputedStyle(img).imageRendering])).toEqual([32,32,'pixelated']);
  for(const width of [1280,1440,2048]){await page.setViewportSize({width,height:1000});expect(await page.locator('.viety-public-app').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);const files=await page.locator('.desktop-icon[data-app=files]').boundingBox(),viety=await page.locator('.desktop-icon[data-app=viety]').boundingBox();expect(viety.x).toBeGreaterThan(files.x+files.width);expect(viety.y).toBe(files.y);expect(await page.locator('.viety-source h2').first().evaluate(el=>el.getBoundingClientRect().left-el.closest('.viety-source').getBoundingClientRect().left)).toBeGreaterThanOrEqual(22);await page.screenshot({path:output+'/'+(path.includes('xueli-21')?'source':'bundle')+'-home-'+lang+'-'+width+'.png'});}
  await page.setViewportSize({width:1440,height:1000});
  await filesHome(page);await expect(page.locator('[data-folder=viety],[data-folder=ohio-life],[data-folder=snowley-evening]')).toHaveCount(0);
  await page.locator('.desktop-icon[data-app=viety]').click();
  // The first six are ordinary public introductions, not an automatic list of all thirteen.
  for(let i=1;i<=6;i++){await source('CH4-'+String(i).padStart(2,'0'));await body('CH4-'+String(i).padStart(2,'0'));await expect(page.locator('.viety-public-app')).toBeVisible();await expect(page.locator('[data-action=back-to-index]')).toHaveText(lang==='zh'?'← 公开介绍':'← Public information');await page.locator('[data-action=back-to-index]').click();await expect(page.locator('.viety-featured .viety-source')).toHaveCount(6);}
  await source('CH4-06');await expect(page.locator('.article-body .search-term').filter({hasText:lang==='zh'?'初识礼':'First Meeting Rite'}).first()).toBeVisible();await expect(page.locator('.article-body a,.article-end [data-search]')).toHaveCount(0);
  await page.locator('.desktop-icon[data-app=browser]').click();await expect(page.locator('.window-content input[type=search]')).toHaveCount(1);
  const lookups=lang==='zh'?[['初识礼','CH4-07'],['坦言礼','CH4-08'],['记忆星期日','CH4-09'],['托马斯·哈德森','CH4-10'],['托马斯 哈德森','CH4-11']]:[['First Meeting Rite','CH4-07'],['Confession Rite','CH4-08'],['Memory Sunday','CH4-09'],['Thomas Hudson','CH4-10'],['Thomas Hudson','CH4-11']];
  for(const [q,id]of lookups){await query(q);await source(id);await body(id);if(id==='CH4-10')await expect(page.locator('.article-body')).not.toContainText(lang==='zh'?'新生计划':'New Life');}
  expect((await snapshot()).app).toBe('browser');await expect(page.locator('.masthead')).toContainText(lang==='zh'?'俄亥俄生活报':'Ohio Life');
  await query(lang==='zh'?'新生计划':'New Life Programme');await source('CH4-12');await body('CH4-12');await expect(page.locator('.masthead')).toContainText(lang==='zh'?'俄亥俄生活报':'Ohio Life');
  await query(lang==='zh'?'保罗·米勒':'Paul Miller');await source('CH4-13');await body('CH4-13');await expect(page.locator('.masthead')).toContainText(lang==='zh'?'雪梨镇晚报':'Snowley Evening News');
  const readAll=await snapshot();expect(readAll.read.filter(id=>id.startsWith('CH4-'))).toHaveLength(13);
  // Every article also displays the matching translation without resetting the reader.
  await changeLanguage();
  for(const doc of CHAPTER_FOUR_DOCUMENTS){await query(doc.title[(await snapshot()).lang]);await source(doc.id);await body(doc.id);}
  await changeLanguage();
  for(const q of ['保罗','米勒','Paul','Miller','Thomas','Hudson','马修','Reed','位体','新生','王楚人','W.C.','photo-notes.txt','June_Ward_reply_2023-10-15.eml','CH4-13','人体资源档案']){await query(q);await expect(page.locator('.search-result')).toHaveCount(0);}
  await query(lang==='zh'?'保罗 米勒':'Paul Miller');await source('CH4-13');
  await main().evaluate(el=>{el.scrollTop=340;el.dispatchEvent(new Event('scroll',{bubbles:true}));});await page.clock.runFor(20);const browserScroll=(await snapshot()).appViews.browser.scroll['doc:CH4-13'];expect(browserScroll).toBeGreaterThan(100);
  await page.locator('.desktop-icon[data-app=viety]').click();await expect(page.locator('.reader')).toHaveAttribute('data-document','CH4-06');await expect(page.locator('.viety-public-app input')).toHaveCount(0);
  await main().evaluate(el=>{el.scrollTop=225;el.dispatchEvent(new Event('scroll',{bubbles:true}));});await page.clock.runFor(20);const officialScroll=(await snapshot()).appViews.viety.scroll['doc:CH4-06'];expect(officialScroll).toBeGreaterThan(100);
  await page.locator('[data-workspace=chat]').click();await page.locator('.chat-heading [data-connect-remote]').click();await page.clock.runFor(500);await expect(page.locator('.reader')).toHaveAttribute('data-document','CH4-06');expect((await snapshot()).appViews.viety.scroll['doc:CH4-06']).toBe(officialScroll);
  await page.reload();await expect(page.locator('.reader')).toHaveAttribute('data-document','CH4-06');expect((await snapshot()).appViews.viety.scroll['doc:CH4-06']).toBe(officialScroll);
  await page.locator('.desktop-icon[data-app=browser]').click();await expect(page.locator('.reader')).toHaveAttribute('data-document','CH4-13');expect((await snapshot()).appViews.browser.scroll['doc:CH4-13']).toBe(browserScroll);
  await filesHome(page);await expect(page.locator('[data-folder=viety],[data-folder=ohio-life],[data-folder=snowley-evening]')).toHaveCount(3);await page.locator('[data-folder=viety]').click();await page.locator('[data-file=CH4-07]').click();await body('CH4-07');

  // A chapter-four player gets the complete choice pools even with no chapter-four read flags.
  const unread={...installed,app:'viety',doc:null,viety:{...installed.viety,launchSeen:true,query:'旧软件查询',searchShown:true},query:'保罗米勒',searchShown:true,casebookChapter:4};await replaceSave(unread);await expect(page.locator('.viety-featured .viety-source')).toHaveCount(6);await expect(page.locator('.viety-public-app input,.viety-public-app .search-results')).toHaveCount(0);expect((await snapshot()).query).toBe('保罗米勒');await page.locator('[data-viety-casebook]').click();await expect(page.locator('#viety-case-form')).toBeVisible();
  await expect(page.locator('.viety-question')).toHaveCount(4);await expect(page.locator('.viety-question select')).toHaveCount(4);await expect(page.locator('#viety-officerGiven')).toHaveCount(0);
  await page.locator('.desktop-icon[data-app=browser]').click();await query(lang==='zh'?'保罗米勒':'Paul Miller');await expect(page.locator('.viety-question[data-question="5"]')).toHaveCount(0);await source('CH4-13');await page.locator('.window-title [data-action=minimize]').click();await page.locator('.desktop-icon[data-app=casebook]').click();await expect(page.locator('.viety-question')).toHaveCount(5);
  for(const field of ['initiation','recording','archive','programme','officerSurname','officerGiven'])expect(await page.locator('#viety-'+field+' option').count()).toBe(vietyAnswerOptions(await snapshot(),field).length+1);
  for(const field of ['officerSurname','officerGiven']){const options=await page.locator('#viety-'+field+' option:not([value=""])').allTextContents();if(lang==='en')expect(options).toEqual([...options].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})));}
  const answers={initiation:'初识礼',recording:'见证录音',archive:'湖区资料保存中心',programme:'新生计划',officerSurname:'reed',officerGiven:'matthew'};
  for(const [field,value]of Object.entries(answers))await page.locator('#viety-'+field).selectOption(value);
  expect(Object.keys((await snapshot()).viety.reviews)).toHaveLength(0);await expect(page.locator('#viety-complete')).toHaveCount(0);await page.reload();await expect(page.locator('#viety-officerGiven')).toHaveValue('matthew');
  await page.locator('#viety-initiation').selectOption('坦言礼');await page.locator('#viety-case-form button[type=submit]').click();await expect(page.locator('#viety-complete')).toHaveCount(0);await expect(page.locator('#viety-feedback')).toContainText('01');
  await page.locator('#viety-initiation').selectOption('初识礼');await page.locator('#viety-case-form button[type=submit]').click();await expect(page.locator('#viety-complete')).toBeVisible();await expect(page.locator('#viety-complete')).toContainText(lang==='zh'?'马修·里德':'Matthew Reed');await expect(page.locator('.reviewed-answer')).toHaveCount(5);
  const done=await snapshot();expect(Object.keys(done.viety.reviews)).toHaveLength(5);expect(done.read.filter(id=>id.startsWith('CH4-'))).toEqual(['CH4-13']);for(const field of ['annie','nora','choices','clippings','noteDraft'])expect(done[field]).toEqual(installed[field]);
  expectNameOnlyMiddleDots(await main().innerText());await expect(page.locator('.chapter-tabs [data-case-chapter="5"]')).toHaveCount(1);await page.reload();await expect(page.locator('#viety-complete')).toBeVisible();await page.locator('#viety-case-form button[type=submit]').click();expect((await snapshot()).viety.reviews).toEqual(done.viety.reviews);
  await page.screenshot({path:output+'/'+(path.includes('xueli-21')?'source':'bundle')+'-reviewed-'+lang+'.png'});
  // Missing prior reviews invalidate cached software and future sources on old saves.
  const premature={...fresh(),lang,introSeen:true,workspace:'computer',remoteConnected:true,app:'viety',casebookChapter:4,read:done.read.concat('CH4-13'),vietyInstall:done.vietyInstall,viety:done.viety};await replaceSave(premature);await expect(page.locator('.viety-public-app,[data-case-chapter="4"],.desktop-icon[data-app=viety]')).toHaveCount(0);expect((await snapshot()).read).not.toContain('CH4-13');
  expect(errors).toEqual([]);expect(external).toEqual([]);expect(downloads).toEqual([]);
  reports.push({path,lang,automaticOpenOnlyAfterCompletedDownload:true,noSearchInViety:true,allSearchUsesOriginalBrowser:true,legacyVietySearchStateSafelyRetired:true,vietyIconToRightOfFiles:true,firstSixOnly:true,all16ApprovedBodiesAndTranslations:true,manualCluePathThroughAll13:true,officialAndIndependentSourcesDistinct:true,noClickableKeywordShortcuts:true,privateAndPartialQueriesBlocked:true,foldersCreatedOnlyAfterReading:true,independentSoftwareAndBrowserScrollMemory:true,wechatAndReloadPreserveProgress:true,fifthQuestionWaitsForHomicide:true,visibleQuestionsHaveFullFixedPools:true,noAdditionalArticleReadConditions:true,draftsRequireFormalSubmission:true,wrongAnswersRejected:true,finalHandoffToMatthewWithoutChapterFive:true,oldAndPrematureSavesHandled:true,previousChaptersAndAudioSettingsPreserved:true,noExternalTestOrSoftwareDownload:true,layouts:[1280,1440,2048]});console.log('PASS chapter four',path,lang);await context.close();
 }
 await writeFile(output+'/results.json',JSON.stringify(reports,null,2)+'\n');
}finally{await browser.close();}
